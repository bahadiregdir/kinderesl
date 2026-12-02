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

const OUT_DIR = path.join(process.cwd(), 'public/games/mystery-grid/assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

const TTS_MODEL = process.env.TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const VOICE_NAME = process.env.TTS_VOICE || 'Zephyr';
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'gemini-2.5-flash-image';

const ANNOUNCER_CLIPS = [
  {
    id: 'pick-box',
    text: 'Pick a mystery box!',
    style: 'Speak cheerfully and warmly like a friendly female preschool teacher hosting a classroom game',
  },
  {
    id: 'bonus-points',
    text: 'Woohoo! Bonus points!',
    style: 'Speak with joyful excitement like a delighted female preschool teacher',
  },
  {
    id: 'steal-points',
    text: 'Oh! Time to steal points!',
    style: 'Speak playfully and dramatically like a fun kindergarten game host',
  },
  {
    id: 'swap-scores',
    text: 'Switcheroo! Swap the scores!',
    style: 'Speak playfully and excitedly like a preschool game host',
  },
  {
    id: 'tpr-time',
    text: 'Everybody stand up! Action time!',
    style: 'Speak energetically and warmly like a preschool teacher leading movement time',
  },
  {
    id: 'oops-trap',
    text: 'Oops! Better luck next time!',
    style: 'Speak gently and playfully like a kind preschool teacher',
  },
  {
    id: 'winner',
    text: 'Congratulations! What an amazing class!',
    style: 'Speak joyfully and festively like a preschool teacher celebrating with her students',
  },
];

const ARENA_IMAGES = [
  {
    id: 'bg-lobby',
    aspectRatio: '16:9',
    prompt:
      'Vibrant 2D cartoon video game title background of a magical preschool treasure island classroom, sunny turquoise sky, palm trees, wooden dock, colorful bunting flags, warm storybook game art style, NO text, NO letters, NO UI boxes, NO characters.',
  },
  {
    id: 'bg-board',
    aspectRatio: '16:9',
    prompt:
      'Vibrant 2D cartoon video game board background of a cozy enchanted forest clearing with soft glowing fireflies, lush green grass, blue sky peeking through trees, clean children storybook game art style, NO text, NO letters, NO characters.',
  },
];

const SPRITE_IMAGES = [
  {
    id: 'chest-closed',
    prompt:
      'Cute chunky wooden and gold cartoon treasure chest closed with a shiny golden lock, bold dark outline, glossy 2D mobile game sprite style, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
  },
  {
    id: 'chest-open',
    prompt:
      'Cute chunky wooden and gold cartoon treasure chest wide open overflowing with sparkling gold coins and stars, bold dark outline, glossy 2D mobile game sprite style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'power-bonus',
    prompt:
      'Shiny golden cartoon star badge overflowing with sparkles and coins, bold dark outline, glossy 2D game power-up icon style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'power-steal',
    prompt:
      'Cute playful cartoon pirate parrot holding a shiny gold coin, friendly preschool style, bold dark outline, 2D mobile game sprite style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'power-swap',
    prompt:
      'Cute glossy cartoon magic swirl arrows forming a glowing rainbow circle, bold dark outline, 2D game power-up icon style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'power-tpr',
    prompt:
      'Cute cheerful cartoon lightning bolt and music notes bouncing together, bright yellow and orange, bold dark outline, 2D game icon style, centered, isolated on a pure solid #FFFFFF white background, NO text.',
  },
  {
    id: 'trophy',
    prompt:
      'Shiny golden cartoon video game trophy cup with a glowing star emblem, bold dark outline, glossy 2D game asset style, centered, isolated on a pure solid #FFFFFF white background, NO shadow on floor, NO text.',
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
  if (!part) {
    if (attempt <= 2) {
      await new Promise((r) => setTimeout(r, 2000));
      return generateTtsClip(clip, attempt + 1);
    }
    throw new Error(`No audio returned for ${clip.id}`);
  }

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

async function generateImage(item, aspectRatio = '16:9', attempt = 1) {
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
    return generateImage(item, aspectRatio, attempt + 1);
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
  console.log('Generating Mystery Grid TTS clips...');
  for (const clip of ANNOUNCER_CLIPS) {
    try {
      await generateTtsClip(clip);
    } catch (err) {
      console.warn(`⚠ Skipping ${clip.id}: ${err.message}`);
    }
  }

  console.log('Generating Mystery Grid arena backgrounds...');
  for (const img of ARENA_IMAGES) {
    await generateImage(img, '16:9');
  }

  console.log('Generating Mystery Grid sprites...');
  for (const spr of SPRITE_IMAGES) {
    await generateImage(spr, '1:1');
  }
  console.log('Done!');
}

main();
