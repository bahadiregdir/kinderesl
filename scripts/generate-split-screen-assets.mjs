import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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

const OUT_DIR = path.join(process.cwd(), 'public/games/split-screen-race/assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

const TTS_MODEL = process.env.TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const VOICE_NAME = process.env.TTS_VOICE || 'Zephyr';
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'gemini-2.5-flash-image';

const ANNOUNCER_CLIPS = [
  {
    id: 'welcome',
    text: "Welcome to Smartboard Team Race! Choose your topic and let's play!",
    style: 'Speak cheerfully, warmly, and enthusiastically like a friendly female preschool English teacher welcoming her class to a fun game',
  },
  {
    id: 'countdown',
    text: 'Three! Two! One! Go!',
    style: 'Read these four words energetically like a friendly female preschool game host',
  },
  {
    id: 'great-job',
    text: 'Great job!',
    style: 'Speak with warm, upbeat praise like a delighted female preschool teacher',
  },
  {
    id: 'super-fast',
    text: 'Super fast!',
    style: 'Speak with bright, cheerful excitement like a preschool teacher cheering a student',
  },
  {
    id: 'way-to-go',
    text: 'Way to go!',
    style: 'Speak warmly and encouragingly like a happy kindergarten teacher',
  },
  {
    id: 'team-left-wins',
    text: 'Hooray! Red Team wins the race!',
    style: 'Speak joyfully and festively like a preschool teacher celebrating the winning team',
  },
  {
    id: 'team-right-wins',
    text: 'Awesome job! Blue Team wins the race!',
    style: 'Speak joyfully and festively like a preschool teacher celebrating the winning team',
  },
  {
    id: 'tie-game',
    text: "What a close race! It's a tie!",
    style: 'Speak playfully and warmly like a kindergarten teacher',
  },
];

const ARENA_IMAGES = [
  {
    id: 'bg-menu',
    prompt:
      'Vibrant 2D cartoon video game title screen background for a preschool classroom game. Sunny sky with puffy clouds, lush green rolling hills, colorful festive bunting flags in the upper corners, cozy storybook meadow aesthetic, rich colors, clean vector game art style, NO text, NO letters, NO UI boxes, NO characters.',
  },
  {
    id: 'bg-meadow',
    prompt:
      'Cute preschool storybook 2D vector illustration of a sunny green meadow with soft rolling hills, bright blue sky, fluffy white clouds, wildflowers, and a gentle horizontal grass clearing in the foreground. Clean children book art style, vibrant warm colors, high contrast, NO text, NO letters, NO characters.',
  },
  {
    id: 'bg-space',
    prompt:
      'Cute preschool storybook 2D vector illustration of friendly outer space with deep indigo-blue sky, twinkling yellow stars, colorful pastel planets, and a smiling crescent moon on the far side. Clean children book art style, vibrant colors, NO text, NO letters, NO rockets.',
  },
  {
    id: 'bg-track',
    prompt:
      'Cute preschool storybook 2D vector illustration of a sunny countryside farm racecourse with lush green hills, a small red barn in the distance, wooden fence posts, and bright blue sky with clouds. Clean children book art style, vibrant colors, NO text, NO letters, NO animals.',
  },
];

const SPRITE_IMAGES = [
  {
    id: 'trophy',
    prompt:
      'Shiny golden cartoon video game trophy cup with a glowing star emblem, bold dark outline, glossy 2D game asset style, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
  },
  {
    id: 'mascot-red',
    prompt:
      'Cute cheerful red fox cartoon mascot character wearing a red headband, smiling, 2D mobile game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
  },
  {
    id: 'mascot-blue',
    prompt:
      'Cute cheerful blue bear cub cartoon mascot character wearing a blue headband, smiling, 2D mobile game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
  },
  {
    id: 'rocket-red',
    prompt:
      'Cute glossy red cartoon space rocket flying horizontally to the right with bright orange flame exhaust, 2D game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'rocket-blue',
    prompt:
      'Cute glossy blue cartoon space rocket flying horizontally to the right with bright yellow flame exhaust, 2D game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'car-red',
    prompt:
      'Cute glossy red cartoon race car facing right with big chunky wheels, 2D mobile game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
  },
  {
    id: 'car-blue',
    prompt:
      'Cute glossy blue cartoon race car facing right with big chunky wheels, 2D mobile game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
  },
  {
    id: 'finish-flag',
    prompt:
      'Cute cartoon black-and-white checkered racing finish flag waving on a golden pole, 2D game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'moon',
    prompt:
      'Cute friendly cartoon yellow full moon with craters and a soft warm glow, 2D game sprite art style, bold dark outline, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
];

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

  const threshold = 300;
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

function buildWavBuffer(pcmBuffer, sampleRate = 24000) {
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

async function generateTtsClip(clip, attempt = 1) {
  const outPath = path.join(OUT_DIR, `${clip.id}.m4a`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
    console.log(`✓ Audio exists: ${clip.id}.m4a`);
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const prompt = `${clip.style}: "${clip.text}"`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: VOICE_NAME },
          },
        },
      },
    }),
  });

  if (res.status === 429 && attempt <= 4) {
    const errText = await res.text();
    const retryMatch = errText.match(/"retryDelay"\s*:\s*"(\d+)s"/);
    const waitSec = retryMatch ? Math.min(Number(retryMatch[1]) + 2, 65) : 30;
    console.log(`Rate limited on audio ${clip.id}, waiting ${waitSec}s...`);
    await new Promise((r) => setTimeout(r, waitSec * 1000));
    return generateTtsClip(clip, attempt + 1);
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`TTS ${clip.id} HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) throw new Error(`No audio returned for ${clip.id}`);

  const rawBuf = Buffer.from(part.inlineData.data, 'base64');
  const normPcm = trimAndNormalizePcm16(rawBuf, 24000);
  const wavBuf = buildWavBuffer(normPcm, 24000);
  const tmpWav = path.join(OUT_DIR, `${clip.id}.wav`);
  fs.writeFileSync(tmpWav, wavBuf);

  try {
    execFileSync(
      '/usr/bin/afconvert',
      ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmpWav, outPath],
      { stdio: 'pipe' }
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  console.log(`✓ Generated audio: ${clip.id}.m4a`);
}

async function generateArenaImage(item, aspectRatio = '16:9', attempt = 1) {
  const outPath = path.join(OUT_DIR, `${item.id}.png`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
    console.log(`✓ Image exists: ${item.id}.png`);
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: item.prompt }] }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio },
      },
    }),
  });

  if (res.status === 429 && attempt <= 3) {
    console.log(`Rate limited on image ${item.id}, waiting 20s...`);
    await new Promise((r) => setTimeout(r, 20000));
    return generateArenaImage(item, aspectRatio, attempt + 1);
  }

  if (!res.ok) {
    const errText = await res.text();
    console.warn(`⚠ Image ${item.id} failed (${res.status}): ${errText.slice(0, 220)}`);
    return;
  }

  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) {
    console.warn(`⚠ No image inlineData for ${item.id}`);
    return;
  }

  fs.writeFileSync(outPath, Buffer.from(part.inlineData.data, 'base64'));
  console.log(`✓ Generated image: ${item.id}.png`);
}

async function main() {
  console.log('Generating Gemini TTS announcer clips (Zephyr)...');
  for (const clip of ANNOUNCER_CLIPS) {
    try {
      await generateTtsClip(clip);
    } catch (err) {
      console.warn(`⚠ Skipping ${clip.id}: ${err.message}`);
    }
  }

  console.log('Generating Gemini arena background images...');
  for (const img of ARENA_IMAGES) {
    await generateArenaImage(img, '16:9');
  }
  console.log('Generating Gemini game sprite images...');
  for (const spr of SPRITE_IMAGES) {
    await generateArenaImage(spr, '1:1');
  }
  console.log('Done!');
}

main();
