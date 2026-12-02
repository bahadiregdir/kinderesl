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

const TTS_MODEL = process.env.TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const VOICE_NAME = process.env.TTS_VOICE || 'Zephyr';
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'gemini-2.5-flash-image';

const G3_DIR = path.join(process.cwd(), 'public/games/magic-spotlight/assets');
const G4_DIR = path.join(process.cwd(), 'public/games/circle-time-wheel/assets');
fs.mkdirSync(G3_DIR, { recursive: true });
fs.mkdirSync(G4_DIR, { recursive: true });

const TTS_JOBS = [
  {
    dir: G3_DIR,
    id: 'guess-what',
    text: 'Look closely! What is hiding?',
    style: 'Speak mysteriously and playfully like a friendly female preschool teacher playing peek-a-boo',
  },
  {
    dir: G3_DIR,
    id: 'reveal-it',
    text: 'Ta-da! Look what it is!',
    style: 'Speak cheerfully and excitedly like a delighted preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'spin-wheel',
    text: "Let's spin the Circle Time wheel!",
    style: 'Speak warmly and energetically like a cheerful preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'everybody-do',
    text: 'Everybody do it together!',
    style: 'Speak enthusiastically like a kindergarten teacher leading class movement',
  },
  {
    dir: G4_DIR,
    id: 'tpr-stand',
    text: 'Everybody stand up!',
    style: 'Speak cheerfully and energetically like a warm female preschool teacher leading class movement',
  },
  {
    dir: G4_DIR,
    id: 'tpr-clap',
    text: 'Everybody clap your hands!',
    style: 'Speak cheerfully and rhythmically like a warm female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'tpr-jump',
    text: 'Everybody jump, jump, jump!',
    style: 'Speak playfully and energetically like a joyful female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'tpr-listen',
    text: 'Everybody listen carefully!',
    style: 'Speak gently, warmly, and clearly like a friendly female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'tpr-raise-hand',
    text: 'Everybody raise your hand!',
    style: 'Speak warmly and encouragingly like a friendly female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'tpr-sit',
    text: 'Everybody sit down nicely!',
    style: 'Speak calmly, warmly, and cheerfully like a friendly female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'farm-cow',
    text: "It's a cow! Everybody say moo!",
    style: 'Speak playfully and cheerfully like a female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'farm-pig',
    text: "It's a pig! Everybody say oink, oink!",
    style: 'Speak playfully and cheerfully like a female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'farm-sheep',
    text: "It's a sheep! Everybody say baa!",
    style: 'Speak playfully and cheerfully like a female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'farm-duck',
    text: "It's a duck! Everybody say quack, quack!",
    style: 'Speak playfully and cheerfully like a female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'farm-horse',
    text: "It's a horse! Everybody say neigh!",
    style: 'Speak playfully and cheerfully like a female preschool teacher',
  },
  {
    dir: G4_DIR,
    id: 'farm-chicken',
    text: "It's a chicken! Everybody say cluck, cluck!",
    style: 'Speak playfully and cheerfully like a female preschool teacher',
  },
];

const IMAGE_JOBS = [
  {
    dir: G3_DIR,
    id: 'bg-stage',
    aspectRatio: '16:9',
    prompt:
      'Vibrant 2D cartoon video game theater stage background for a preschool game. Deep royal blue velvet curtains on left and right sides, warm glowing fairy lights along the top, polished wooden stage floor, clean storybook game art style, NO text, NO characters.',
  },
  {
    dir: G3_DIR,
    id: 'flashlight',
    aspectRatio: '1:1',
    prompt:
      'Cute chunky golden cartoon flashlight glowing with little stars, bold dark outline, 2D mobile game icon style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    dir: G4_DIR,
    id: 'bg-classroom',
    aspectRatio: '16:9',
    prompt:
      'Vibrant 2D cartoon preschool classroom circle-time background with sunny window, colorful rainbow bunting flags, warm wooden floor, soft pastel walls, clean storybook game art style, NO text, NO letters, NO characters.',
  },
  {
    dir: G4_DIR,
    id: 'wheel-pointer',
    aspectRatio: '1:1',
    prompt:
      'Cute glossy golden and red cartoon game show arrow pointer pointing straight down, bold dark outline, 2D game UI sprite style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    dir: G4_DIR,
    id: 'spinner-hub',
    aspectRatio: '1:1',
    prompt:
      'Shiny golden cartoon star medallion button for the center of a game wheel, bold dark outline, glossy 2D game sprite style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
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
    if (Math.abs(v) > peak) peak = Math.abs(v);
  }
  let start = 0;
  while (start < sampleCount && Math.abs(samples[start]) < 300) start++;
  let end = sampleCount - 1;
  while (end > start && Math.abs(samples[end]) < 300) end--;
  const pad = Math.round(sampleRate * 0.04);
  start = Math.max(0, start - pad);
  end = Math.min(sampleCount - 1, end + pad);
  const len = Math.max(1, end - start + 1);
  const gain = peak > 0 ? Math.min(3.5, 29000 / peak) : 1;
  const out = Buffer.alloc(len * 2);
  for (let i = 0; i < len; i++) {
    const s = Math.max(-32768, Math.min(32767, Math.round(samples[start + i] * gain)));
    out.writeInt16LE(s, i * 2);
  }
  return out;
}

function buildWavBuffer(pcmBuffer, sampleRate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcmBuffer.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([h, pcmBuffer]);
}

async function generateTts(job, attempt = 1) {
  const outPath = path.join(job.dir, `${job.id}.m4a`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
    console.log(`✓ Audio exists: ${job.id}.m4a`);
    return;
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${job.style}: "${job.text}"` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } } },
      },
    }),
  });
  if (res.status === 429 && attempt <= 4) {
    await new Promise((r) => setTimeout(r, 35000));
    return generateTts(job, attempt + 1);
  }
  if (!res.ok) throw new Error(`TTS ${job.id} HTTP ${res.status}`);
  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) {
    if (attempt <= 2) return generateTts(job, attempt + 1);
    throw new Error(`No audio for ${job.id}`);
  }
  const norm = trimAndNormalizePcm16(Buffer.from(part.inlineData.data, 'base64'), 24000);
  const tmpWav = path.join(job.dir, `${job.id}.wav`);
  fs.writeFileSync(tmpWav, buildWavBuffer(norm, 24000));
  try {
    execFileSync('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmpWav, outPath], { stdio: 'pipe' });
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  console.log(`✓ Generated audio: ${job.id}.m4a`);
}

async function generateImg(job, attempt = 1) {
  const outPath = path.join(job.dir, `${job.id}.png`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
    console.log(`✓ Image exists: ${job.id}.png`);
    return;
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: job.prompt }] }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio: job.aspectRatio },
      },
    }),
  });
  if (res.status === 429 && attempt <= 3) {
    await new Promise((r) => setTimeout(r, 20000));
    return generateImg(job, attempt + 1);
  }
  if (!res.ok) {
    console.warn(`⚠ Image ${job.id} failed (${res.status})`);
    return;
  }
  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) return;
  fs.writeFileSync(outPath, Buffer.from(part.inlineData.data, 'base64'));
  console.log(`✓ Generated image: ${job.id}.png`);
}

async function main() {
  for (const t of TTS_JOBS) {
    try { await generateTts(t); } catch (e) { console.warn(`⚠ ${t.id}: ${e.message}`); }
  }
  for (const img of IMAGE_JOBS) {
    await generateImg(img);
  }
  console.log('Done generating Game 3 & Game 4 assets!');
}

main();
