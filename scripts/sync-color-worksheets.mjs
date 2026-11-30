import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const WORKSHEETS_DIR = path.join(ROOT, 'public', 'worksheets');
const WORKSHEETS_JSON_PATH = path.join(ROOT, 'src', 'data', 'worksheets.json');

function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = Math.round(bytes / 1024);
  if (kb < 1024) return `${kb} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function collectColorAssets() {
  const map = new Map();
  if (!fs.existsSync(WORKSHEETS_DIR)) return map;

  for (const entry of fs.readdirSync(WORKSHEETS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    const dirPath = path.join(WORKSHEETS_DIR, slug);
    const pdfPath = path.join(dirPath, 'color.pdf');
    if (!fs.existsSync(pdfPath)) continue;

    const stat = fs.statSync(pdfPath);
    const previews = fs
      .readdirSync(dirPath)
      .filter((f) => /^color-preview-page-(\d+)\.png$/i.test(f))
      .sort((a, b) => {
        const na = Number(a.match(/(\d+)\.png$/i)?.[1] ?? 0);
        const nb = Number(b.match(/(\d+)\.png$/i)?.[1] ?? 0);
        return na - nb;
      })
      .map((f) => `/worksheets/${slug}/${f}`);

    map.set(slug, {
      colorPdfPath: `/worksheets/${slug}/color.pdf`,
      colorPdfFileSize: formatFileSize(stat.size),
      colorPreviewImages: previews,
    });
  }
  return map;
}

async function main() {
  loadEnvLocal();
  const assetMap = collectColorAssets();
  console.log(`Found color PDF assets on disk for ${assetMap.size} worksheets.`);

  let jsonUpdated = 0;
  if (fs.existsSync(WORKSHEETS_JSON_PATH)) {
    const items = JSON.parse(fs.readFileSync(WORKSHEETS_JSON_PATH, 'utf8'));
    const nextItems = items.map((item) => {
      const assets = assetMap.get(item.slug);
      if (!assets) return item;
      jsonUpdated += 1;
      return {
        ...item,
        colorPdfPath: assets.colorPdfPath,
        colorPdfFileSize: assets.colorPdfFileSize,
        colorPreviewImages:
          assets.colorPreviewImages.length > 0 ? assets.colorPreviewImages : undefined,
      };
    });
    fs.writeFileSync(WORKSHEETS_JSON_PATH, `${JSON.stringify(nextItems, null, 2)}\n`, 'utf8');
  }
  console.log(`Updated src/data/worksheets.json entries: ${jsonUpdated}`);

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (!dbUrl) {
    console.log('DATABASE_URL not configured; skipping Neon update.');
    return;
  }

  const sql = neon(dbUrl);
  let dbUpdated = 0;
  for (const [slug, assets] of assetMap.entries()) {
    const patchJson = JSON.stringify({
      colorPdfPath: assets.colorPdfPath,
      colorPdfFileSize: assets.colorPdfFileSize,
      ...(assets.colorPreviewImages.length > 0
        ? { colorPreviewImages: assets.colorPreviewImages }
        : {}),
    });
    const res = await sql`
      UPDATE worksheets
      SET
        data = data || ${patchJson}::jsonb,
        updated_at = NOW()
      WHERE slug = ${slug}
      RETURNING slug
    `;
    if (res.length > 0) dbUpdated += 1;
  }
  console.log(`Updated Neon DB worksheet rows: ${dbUpdated}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
