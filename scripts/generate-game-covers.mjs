import fs from 'node:fs';
import path from 'node:path';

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

const IMAGE_MODEL = process.env.IMAGE_MODEL || 'gemini-2.5-flash-image';

const COVERS = [
  {
    outPath: 'public/games/split-screen-race/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of a cute red fox on the left and a cute blue bear cub on the right pulling a tug-of-war rope together in a sunny green meadow, with a small red rocket and blue race car speeding in the sky behind them. Rich saturated colors, dynamic action pose, glossy children game key art style, NO text, NO letters, NO numbers.',
  },
  {
    outPath: 'public/games/mystery-grid/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of three chunky wooden and gold treasure chests on a sunny island, the middle chest bursting open with sparkling gold coins, stars, and a cute friendly pirate parrot peeking out. Rich saturated colors, glossy children game key art style, NO text, NO letters, NO numbers.',
  },
  {
    outPath: 'public/games/magic-spotlight/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of a cozy dark blue theater stage with velvet curtains where a glowing golden flashlight beam shines onto a cute cartoon cow peeking out from behind floating golden puzzle tiles. Rich magical lighting, glossy children game key art style, NO text, NO letters, NO numbers.',
  },
  {
    outPath: 'public/games/circle-time-wheel/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of a giant colorful rainbow spinning game wheel in a sunny preschool classroom, surrounded by a smiling golden sun, puffy cloud, and cheerful jumping stars. Rich saturated colors, glossy children game key art style, NO text, NO letters, NO numbers.',
  },
];

async function generateCover(item, attempt = 1) {
  const fullPath = path.join(process.cwd(), item.outPath);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: item.prompt }] }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio: '16:9' },
      },
    }),
  });

  if (res.status === 429 && attempt <= 3) {
    console.log(`Rate limited on ${item.outPath}, waiting 20s...`);
    await new Promise((r) => setTimeout(r, 20000));
    return generateCover(item, attempt + 1);
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) throw new Error(`No image returned for ${item.outPath}`);

  fs.writeFileSync(fullPath, Buffer.from(part.inlineData.data, 'base64'));
  console.log(`✓ Generated cover: ${item.outPath}`);
}

async function main() {
  for (const c of COVERS) {
    await generateCover(c);
  }
  console.log('All 4 game covers generated!');
}

main();
