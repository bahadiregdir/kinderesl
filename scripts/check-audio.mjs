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
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const verifyHttp = process.argv.includes('--http');
const root = process.cwd();

const clipart = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/clipart-manifest.json'), 'utf8')
);
const audioManifest = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/audio-manifest.json'), 'utf8')
);
const worksheets = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/worksheets.json'), 'utf8')
);

const audioById = new Map(audioManifest.map((entry) => [entry.id, entry]));
const nonVariantClipart = clipart.filter((c) => !c.variantOf);
const clipartById = new Map(clipart.map((c) => [c.id, c]));
const clipartByWordLower = new Map();
for (const c of nonVariantClipart) {
  const key = String(c.name || '').trim().toLowerCase();
  if (key && !clipartByWordLower.has(key)) clipartByWordLower.set(key, c);
}

const missingFromClipart = [];
for (const item of nonVariantClipart) {
  const entry = audioById.get(item.id);
  if (!entry || !entry.url) {
    missingFromClipart.push(item.id);
  }
}

const missingFromWorksheets = [];
for (const ws of worksheets) {
  const vocab = Array.isArray(ws.vocabulary) ? ws.vocabulary : [];
  for (const rawWord of vocab) {
    const clean = String(rawWord || '').trim().toLowerCase();
    if (!clean) continue;
    const clip = clipartById.get(clean) || clipartByWordLower.get(clean);
    if (!clip) continue;
    const baseId = clip.variantOf || clip.id;
    const entry = audioById.get(baseId);
    if (!entry || !entry.url) {
      missingFromWorksheets.push({ slug: ws.slug, word: rawWord, baseId });
    }
  }
}

let httpFailures = [];
if (verifyHttp) {
  const urls = audioManifest.map((e) => e.url).filter(Boolean);
  for (let i = 0; i < urls.length; i += 20) {
    const batch = urls.slice(i, i + 20);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          if (res.status !== 200 || !ct.startsWith('audio/')) {
            httpFailures.push({ url, status: res.status, contentType: ct });
          }
        } catch (err) {
          httpFailures.push({ url, error: err instanceof Error ? err.message : String(err) });
        }
      })
    );
  }
}

console.log(
  `Audio check: ${nonVariantClipart.length} clipart words, ${audioManifest.length} audio manifest entries.`
);

if (missingFromClipart.length > 0) {
  console.error('ERROR: Missing audio manifest entries for clipart IDs:', missingFromClipart);
}
if (missingFromWorksheets.length > 0) {
  console.error('ERROR: Worksheets reference QR audio words without audio:', missingFromWorksheets);
}
if (httpFailures.length > 0) {
  console.error('ERROR: CDN audio HTTP/content-type failures:', httpFailures);
}

if (
  missingFromClipart.length > 0 ||
  missingFromWorksheets.length > 0 ||
  httpFailures.length > 0
) {
  process.exit(1);
}

console.log('OK: All QR audio words have valid audio manifest entries.');
