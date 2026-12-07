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

const ASSETS = [
  // Game 5: Odd One Out
  {
    outPath: 'public/games/odd-one-out/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration showing three cute winter snowmen and mittens lined up next to one bright red watermelon slice with a magnifying glass hovering over it. Sunny playful preschool game art style, rich colors, NO text, NO letters, NO numbers.',
  },
  {
    outPath: 'public/games/odd-one-out/assets/bg.png',
    prompt:
      'Cute preschool storybook 2D vector illustration of a cozy sky-blue and mint green classroom game backdrop with soft rolling hills, fluffy clouds, and gentle stars. Clean children game background, NO text, NO characters.',
  },
  // Game 6: CVC Sound Boxes
  {
    outPath: 'public/games/cvc-sound-boxes/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of a cute smiling cat sitting above three glowing golden wooden letter blocks in a sunny classroom meadow, with colorful musical notes floating around. Rich saturated colors, NO text, NO letters, NO numbers.',
  },
  {
    outPath: 'public/games/cvc-sound-boxes/assets/bg.png',
    prompt:
      'Cute preschool storybook 2D vector illustration of a warm sunny pastel workshop meadow with soft wooden desk edge at the bottom, blue sky, and rainbow bunting flags. Clean children game background, NO text, NO characters.',
  },
  // Game 7: Classroom Memory Match
  {
    outPath: 'public/games/memory-match/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of colorful glossy playing cards floating in mid-air, two matching cards flipping open to reveal cute cartoon farm animals with golden sparkles bursting between them. Rich saturated colors, NO text, NO letters.',
  },
  {
    outPath: 'public/games/memory-match/assets/bg.png',
    prompt:
      'Cute preschool storybook 2D vector illustration of a magical deep teal and turquoise starry meadow backdrop with soft glowing sparkles and gentle hills. Clean children game background, NO text, NO characters.',
  },
  // Game 8: Smartboard I Spy Hunt
  {
    outPath: 'public/games/i-spy-hunt/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of a big golden magnifying glass zooming in on a colorful meadow full of cute hidden toys, apples, stars, and animals peeking out from bushes. Rich saturated colors, NO text, NO letters.',
  },
  {
    outPath: 'public/games/i-spy-hunt/assets/bg.png',
    prompt:
      'Cute preschool storybook 2D vector illustration of a bright sunny park clearing with soft green grass, pastel bushes around the edges, and clear blue sky. Clean children game background, NO text, NO characters.',
  },
  // Game 9: Smartboard Bingo Caller
  {
    outPath: 'public/games/bingo-caller/assets/cover.png',
    prompt:
      'Vibrant 2D cartoon mobile game cover art illustration of a shiny golden spinning bingo cage drum surrounded by colorful bouncing star balls and cute happy confetti in a festive classroom. Rich saturated colors, NO text, NO letters, NO numbers.',
  },
  {
    outPath: 'public/games/bingo-caller/assets/bg.png',
    prompt:
      'Cute preschool storybook 2D vector illustration of a festive royal purple and indigo game show stage with warm spotlights and subtle stars. Clean children game background, NO text, NO characters.',
  },
];

async function generateOne(item, attempt = 1) {
  const fullPath = path.join(process.cwd(), item.outPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).size > 10000) {
    console.log(`✓ Exists: ${item.outPath}`);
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
        imageConfig: { aspectRatio: '16:9' },
      },
    }),
  });

  if (res.status === 429 && attempt <= 4) {
    console.log(`Rate limited on ${item.outPath}, waiting 20s...`);
    await new Promise((r) => setTimeout(r, 20000));
    return generateOne(item, attempt + 1);
  }

  if (!res.ok) {
    const errText = await res.text();
    console.warn(`⚠ Failed ${item.outPath}: HTTP ${res.status} ${errText.slice(0, 150)}`);
    return;
  }

  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
  if (!part) {
    console.warn(`⚠ No image data for ${item.outPath}`);
    return;
  }

  fs.writeFileSync(fullPath, Buffer.from(part.inlineData.data, 'base64'));
  console.log(`✓ Generated: ${item.outPath}`);
}

async function main() {
  for (const item of ASSETS) {
    await generateOne(item);
  }
  console.log('Done generating 5-games art!');
}

main();
