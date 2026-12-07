import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
if (!GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY in .env.local');
  process.exit(1);
}

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID?.trim() || '';
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID?.trim() || '';
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY?.trim() || '';
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME?.trim() || 'kinderesl-assets';
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL?.trim() || '').replace(/\/+$/, '');

const hasR2 = Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_PUBLIC_URL);
const r2Client = hasR2
  ? new S3Client({
      region: 'auto',
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    })
  : null;

const VOICE_NAME = process.env.TTS_VOICE || 'Zephyr';
const TTS_MODEL = process.env.TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const SAMPLE_IDS = ['cat', 'cow', 'sun', 'snowman', 'fish'];

function parseArgs() {
  const args = process.argv.slice(2);
  const idsArg = args.find((a) => a.startsWith('--ids='));
  return {
    all: args.includes('--all'),
    missing: args.includes('--missing'),
    ids: idsArg ? idsArg.slice('--ids='.length).split(',').map((s) => s.trim()).filter(Boolean) : null,
    skipUpload: args.includes('--no-upload'),
    force: args.includes('--force'),
  };
}

async function synthesizeWord(word, attempt = 1) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const prompt =
    attempt === 1
      ? `Say cheerfully and clearly like a warm, friendly female preschool English teacher speaking to young children, with gentle natural intonation: "${word}"`
      : `Read this English vocabulary word aloud clearly for preschool children: ${word}.`;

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

  if (res.status === 429 && attempt <= 5) {
    const errText = await res.text();
    const retryMatch = errText.match(/"retryDelay"\s*:\s*"(\d+)s"/);
    const waitSec = retryMatch ? Number(retryMatch[1]) + 2 : 62;
    if (waitSec > 180) {
      throw new Error(`Daily quota reached on ${TTS_MODEL} (${waitSec}s wait). Stop cleanly so progress is preserved.`);
    }
    console.log(`Rate limited (429) on "${word}", waiting ${waitSec}s (attempt ${attempt}/5)...`);
    await new Promise((r) => setTimeout(r, waitSec * 1000));
    return synthesizeWord(word, attempt + 1);
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini TTS HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) {
    if (attempt <= 4) {
      console.log(`Empty audio response for "${word}", retrying (${attempt}/4)...`);
      await new Promise((r) => setTimeout(r, 3000));
      return synthesizeWord(word, attempt + 1);
    }
    throw new Error(`No audio inlineData returned for "${word}"`);
  }
  return {
    mimeType: part.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000',
    buffer: Buffer.from(part.inlineData.data, 'base64'),
  };
}

function trimAndNormalizePcm16(rawBuffer, sampleRate = 24000) {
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

  // Trim leading/trailing silence (< ~1% of max int16) with 40ms padding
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
  return { pcm: out, durationMs: Math.round((trimmedLen / sampleRate) * 1000) };
}

function buildWavBuffer(pcmBuffer, sampleRate = 24000) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  header.writeUInt16LE(2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function convertToCleanM4a(rawBuffer, mimeType, outM4aPath) {
  const tmpDir = path.dirname(outM4aPath);
  const baseName = path.basename(outM4aPath, '.m4a');
  let rate = 24000;
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  if (rateMatch) rate = Number(rateMatch[1]) || 24000;

  const { pcm, durationMs } = trimAndNormalizePcm16(rawBuffer, rate);
  const wavBuf = buildWavBuffer(pcm, rate);

  const tmpWav = path.join(tmpDir, `${baseName}.wav`);
  fs.writeFileSync(tmpWav, wavBuf);

  try {
    execFileSync(
      '/usr/bin/afconvert',
      ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmpWav, outM4aPath],
      { stdio: 'pipe' }
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }

  return durationMs;
}

async function uploadToR2(objectKey, filePath) {
  if (!r2Client) return null;
  const body = fs.readFileSync(filePath);
  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: objectKey,
      Body: body,
      ContentType: 'audio/mp4',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
  return `${R2_PUBLIC_URL}/${objectKey}`;
}

async function main() {
  const { all, missing, ids, skipUpload, force } = parseArgs();
  const manifestPath = path.join(process.cwd(), 'src/data/clipart-manifest.json');
  const clipart = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  const audioManifestPath = path.join(process.cwd(), 'src/data/audio-manifest.json');
  let existingMap = new Map();
  if (fs.existsSync(audioManifestPath)) {
    const prev = JSON.parse(fs.readFileSync(audioManifestPath, 'utf8'));
    for (const entry of prev) existingMap.set(entry.id, entry);
  }

  let targets;
  if (ids && ids.length > 0) {
    targets = ids.map((id) => clipart.find((item) => item.id === id)).filter(Boolean);
  } else if (missing) {
    targets = clipart.filter((item) => !item.variantOf && !existingMap.has(item.id));
  } else if (all) {
    targets = clipart.filter((item) => !item.variantOf);
  } else {
    targets = SAMPLE_IDS.map((id) => clipart.find((item) => item.id === id)).filter(Boolean);
  }

  const outDir = !skipUpload && hasR2
    ? path.join(process.cwd(), '.tmp-word-audio')
    : path.join(process.cwd(), 'public/audio/words');
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`Generating ${targets.length} word audio files using voice "${VOICE_NAME}" (R2 upload: ${!skipUpload && hasR2})...`);

  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    const m4aPath = path.join(outDir, `${item.id}.m4a`);
    const objectKey = `audio/words/${item.id}.m4a`;

    if (!force && existingMap.has(item.id) && (fs.existsSync(m4aPath) || (!skipUpload && hasR2))) {
      console.log(`[${i + 1}/${targets.length}] Skip existing: ${item.id}`);
      continue;
    }

    const { mimeType, buffer } = await synthesizeWord(item.name);
    const durationMs = convertToCleanM4a(buffer, mimeType, m4aPath);
    const sizeBytes = fs.statSync(m4aPath).size;

    let cdnUrl = `/audio/words/${item.id}.m4a`;
    if (!skipUpload && hasR2) {
      cdnUrl = await uploadToR2(objectKey, m4aPath);
      fs.unlinkSync(m4aPath);
    }

    const entry = {
      id: item.id,
      word: item.name,
      theme: item.theme,
      tags: item.tags || [],
      cvc: item.cvc || false,
      voice: VOICE_NAME,
      durationMs,
      sizeBytes,
      localPath: `/audio/words/${item.id}.m4a`,
      url: cdnUrl,
    };
    existingMap.set(item.id, entry);
    const sortedNow = Array.from(existingMap.values()).sort((a, b) => a.id.localeCompare(b.id));
    fs.writeFileSync(audioManifestPath, JSON.stringify(sortedNow, null, 2) + '\n');
    console.log(`[${i + 1}/${targets.length}] OK ${item.id} ("${item.name}") -> ${durationMs}ms, ${sizeBytes}B -> ${cdnUrl}`);

    // Respect Gemini TTS RPM limits smoothly
    if (i < targets.length - 1) {
      await new Promise((r) => setTimeout(r, 4200));
    }
  }

  if (!skipUpload && hasR2 && fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }

  const sorted = Array.from(existingMap.values()).sort((a, b) => a.id.localeCompare(b.id));
  fs.writeFileSync(audioManifestPath, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Saved ${sorted.length} entries to src/data/audio-manifest.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
