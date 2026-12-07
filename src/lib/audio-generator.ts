import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { getAudioEntry } from '@/lib/audio';
import { getClipart } from '@/lib/clipart';
import { getR2Info, isR2Configured, uploadBufferToR2 } from '@/lib/r2-storage';

const VOICE_NAME = process.env.TTS_VOICE?.trim() || 'Zephyr';
const TTS_MODEL = process.env.TTS_MODEL?.trim() || 'gemini-2.5-flash-preview-tts';

function toWordId(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function trimAndNormalizePcm16(rawBuffer: Buffer, sampleRate = 24000): Buffer {
  const sampleCount = Math.floor(rawBuffer.length / 2);
  if (sampleCount === 0) return rawBuffer;

  const samples = new Int16Array(sampleCount);
  let peak = 0;
  for (let i = 0; i < sampleCount; i++) {
    const v = rawBuffer.readInt16LE(i * 2);
    samples[i] = v;
    const abs = Math.abs(v);
    if (abs > peak) peak = abs;
  }

  const threshold = 320;
  let start = 0;
  while (start < sampleCount && Math.abs(samples[start]) < threshold) start++;
  let end = sampleCount - 1;
  while (end > start && Math.abs(samples[end]) < threshold) end--;

  const padSamples = Math.round(sampleRate * 0.04);
  start = Math.max(0, start - padSamples);
  end = Math.min(sampleCount - 1, end + padSamples);

  const trimmedLen = Math.max(1, end - start + 1);
  const gain = peak > 0 ? Math.min(3.5, 29000 / peak) : 1;

  const out = Buffer.alloc(trimmedLen * 2);
  for (let i = 0; i < trimmedLen; i++) {
    const scaled = Math.max(-32768, Math.min(32767, Math.round(samples[start + i] * gain)));
    out.writeInt16LE(scaled, i * 2);
  }
  return out;
}

function buildWavBuffer(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

async function synthesizeWordAudio(word: string): Promise<{
  buffer: Buffer;
  contentType: string;
  ext: 'm4a' | 'wav';
} | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Say cheerfully and clearly like a warm, friendly female preschool English teacher speaking to young children, with gentle natural intonation: "${word}"`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: VOICE_NAME,
            },
          },
        },
      },
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> };
    }>;
  };
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part?.inlineData?.data) return null;

  const mimeType = part.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000';
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
  const rawPcm = Buffer.from(part.inlineData.data, 'base64');
  const trimmedPcm = trimAndNormalizePcm16(rawPcm, sampleRate);
  const wavBuffer = buildWavBuffer(trimmedPcm, sampleRate);

  // Use macOS afconvert for AAC .m4a when available locally; fall back to WAV in serverless Linux
  if (fs.existsSync('/usr/bin/afconvert')) {
    const tmpDir = '/tmp';
    const base = `kesl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const tmpWav = path.join(tmpDir, `${base}.wav`);
    const tmpM4a = path.join(tmpDir, `${base}.m4a`);
    try {
      fs.writeFileSync(tmpWav, wavBuffer);
      execFileSync('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmpWav, tmpM4a], {
        stdio: 'pipe',
      });
      const m4aBuffer = fs.readFileSync(tmpM4a);
      return { buffer: m4aBuffer, contentType: 'audio/mp4', ext: 'm4a' };
    } catch {
      // Fallback to WAV
    } finally {
      if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
      if (fs.existsSync(tmpM4a)) fs.unlinkSync(tmpM4a);
    }
  }

  return { buffer: wavBuffer, contentType: 'audio/wav', ext: 'wav' };
}

/**
 * Ensures every vocabulary word on a newly uploaded/updated worksheet has an audio file on R2.
 * Never throws so worksheet uploads succeed even if TTS quota is temporarily exhausted.
 */
export async function ensureAudioForWorksheetVocabulary(vocabulary: string[]): Promise<{
  generated: string[];
  missing: string[];
}> {
  const generated: string[] = [];
  const missing: string[] = [];
  if (!Array.isArray(vocabulary) || vocabulary.length === 0) {
    return { generated, missing };
  }

  const r2 = getR2Info();
  const canGenerate = Boolean(process.env.GEMINI_API_KEY?.trim() && isR2Configured());

  for (const raw of vocabulary.slice(0, 12)) {
    const word = String(raw || '').trim();
    if (!word) continue;

    const id = toWordId(word);
    if (!id) continue;

    const clip = getClipart(id);
    const baseId = clip?.variantOf || clip?.id || id;
    if (getAudioEntry(baseId)) {
      continue;
    }

    // Check if already uploaded to R2 dynamically
    if (r2.publicUrl) {
      try {
        const head = await fetch(`${r2.publicUrl}/audio/words/${baseId}.m4a`, { method: 'HEAD' });
        if (head.ok) continue;
      } catch {
        // Proceed to generation check
      }
    }

    if (!canGenerate) {
      missing.push(baseId);
      continue;
    }

    try {
      const spokenText = clip?.name || word.replace(/-/g, ' ');
      const audio = await synthesizeWordAudio(spokenText);
      if (!audio) {
        missing.push(baseId);
        continue;
      }
      await uploadBufferToR2(`audio/words/${baseId}.${audio.ext}`, audio.buffer, audio.contentType);
      generated.push(baseId);
    } catch {
      missing.push(baseId);
    }
  }

  return { generated, missing };
}
