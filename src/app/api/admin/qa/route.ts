import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { topics } from '@/data/topics';
import { months } from '@/data/months';
import { listClipart } from '@/lib/clipart';
import audioManifestJson from '@/data/audio-manifest.json';

export interface QaIssue {
  severity: 'critical' | 'warning' | 'info';
  category: 'asset' | 'metadata' | 'color' | 'taxonomy' | 'audio';
  slug: string;
  title: string;
  message: string;
}

async function checkRemoteUrlOk(url: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, { method: 'HEAD', signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function checkAssetExists(rawPath: string | undefined): Promise<boolean> {
  if (!rawPath || !rawPath.trim()) return false;
  const val = rawPath.trim();
  if (/^https?:\/\//i.test(val)) {
    return checkRemoteUrlOk(val);
  }
  const rel = val.replace(/^\/+/, '');
  return fs.existsSync(path.join(process.cwd(), 'public', rel));
}

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  try {
    const worksheets = await fetchAllWorksheets();
    const issues: QaIssue[] = [];

    // 1. Worksheet asset & content checks (batched concurrently)
    await Promise.all(
      worksheets.map(async (ws) => {
        const pdfOk = await checkAssetExists(ws.pdfPath);
        if (!pdfOk) {
          issues.push({
            severity: 'critical',
            category: 'asset',
            slug: ws.slug,
            title: ws.title,
            message: `Ana PDF bulunamadı veya 404 dönüyor: ${ws.pdfPath || '(boş)'}`,
          });
        }

        if (!ws.previewImages || ws.previewImages.length === 0) {
          issues.push({
            severity: 'critical',
            category: 'asset',
            slug: ws.slug,
            title: ws.title,
            message: 'Önizleme görseli (previewImages) tanımlı değil.',
          });
        } else {
          const previewOk = await checkAssetExists(ws.previewImages[0]);
          if (!previewOk) {
            issues.push({
              severity: 'critical',
              category: 'asset',
              slug: ws.slug,
              title: ws.title,
              message: `İlk önizleme görseli erişilemiyor: ${ws.previewImages[0]}`,
            });
          }
        }

        if (ws.colorPdfPath) {
          const colorOk = await checkAssetExists(ws.colorPdfPath);
          if (!colorOk) {
            issues.push({
              severity: 'critical',
              category: 'color',
              slug: ws.slug,
              title: ws.title,
              message: `Renkli PDF erişilemiyor: ${ws.colorPdfPath}`,
            });
          }
        } else if (
          !(ws.activityTypes ?? []).some(
            (a) => a === 'coloring' || a === 'tracing' || a === 'cut-and-paste'
          )
        ) {
          issues.push({
            severity: 'info',
            category: 'color',
            slug: ws.slug,
            title: ws.title,
            message: 'Renkli PDF varyantı (colorPdfPath) henüz eklenmemiş.',
          });
        }

        if (!ws.teacherNote?.steps || ws.teacherNote.steps.length < 2) {
          issues.push({
            severity: 'warning',
            category: 'metadata',
            slug: ws.slug,
            title: ws.title,
            message: 'teacherNote.steps eksik veya 2 adımdan az (SEO & kullanım notu zayıf).',
          });
        }

        if (!ws.vocabulary || ws.vocabulary.length === 0) {
          issues.push({
            severity: 'warning',
            category: 'metadata',
            slug: ws.slug,
            title: ws.title,
            message: 'vocabulary listesi boş (arama & QR ses eşleşmesi yapılamaz).',
          });
        }

        if (!ws.description || ws.description.trim().length < 70) {
          issues.push({
            severity: 'warning',
            category: 'metadata',
            slug: ws.slug,
            title: ws.title,
            message: `description çok kısa (${ws.description?.trim().length ?? 0} karakter, min 70 önerilir).`,
          });
        }

        if (!ws.pinterestPinImage?.trim()) {
          issues.push({
            severity: 'info',
            category: 'metadata',
            slug: ws.slug,
            title: ws.title,
            message: 'Özel dikey Pinterest pin görseli (pinterestPinImage) yok.',
          });
        }
      })
    );

    // 2. Empty Topics & Months
    for (const t of topics) {
      const count = worksheets.filter((w) => w.topics?.includes(t.slug)).length;
      if (count === 0) {
        issues.push({
          severity: 'warning',
          category: 'taxonomy',
          slug: `topics/${t.slug}`,
          title: t.title,
          message: `Konu sayfasında 0 worksheet var (şu an noindex durumunda).`,
        });
      }
    }

    for (const m of months) {
      const count = worksheets.filter((w) => w.months?.includes(m.monthNumber)).length;
      if (count === 0) {
        issues.push({
          severity: 'info',
          category: 'taxonomy',
          slug: `preschool-themes/${m.slug}`,
          title: `${m.name} Teması`,
          message: `${m.name} ayı için henüz worksheet atanmamış.`,
        });
      }
    }

    // 3. Audio Coverage
    const allClipart = listClipart({ includeVariants: false });
    const audioIds = new Set(
      (audioManifestJson as Array<{ id: string }>).map((a) => a.id)
    );
    const missingAudioIds = allClipart
      .filter((c) => !audioIds.has(c.id))
      .map((c) => c.id);

    if (missingAudioIds.length > 0) {
      issues.push({
        severity: 'info',
        category: 'audio',
        slug: 'audio-manifest',
        title: 'QR Ses Kütüphanesi Eksikleri',
        message: `${missingAudioIds.length} / ${allClipart.length} kelimenin ses dosyası henüz üretilmedi: ${missingAudioIds.slice(0, 12).join(', ')}${missingAudioIds.length > 12 ? '...' : ''}`,
      });
    }

    const criticalCount = issues.filter((i) => i.severity === 'critical').length;
    const warningCount = issues.filter((i) => i.severity === 'warning').length;
    const infoCount = issues.filter((i) => i.severity === 'info').length;
    const healthScore = Math.max(
      0,
      Math.min(100, 100 - criticalCount * 12 - warningCount * 2)
    );

    const markdownLines = [
      `# KinderESL Site QA Raporu (${new Date().toISOString().slice(0, 10)})`,
      `- Taranan Worksheet: ${worksheets.length}`,
      `- Sağlık Skoru: %${healthScore} (Kritik: ${criticalCount}, Uyarı: ${warningCount}, Bilgi: ${infoCount})`,
      '',
      '## Düzeltilecek Maddeler',
      ...issues
        .filter((i) => i.severity !== 'info' || i.category === 'audio')
        .map((i) => `- [${i.severity.toUpperCase()}] (${i.slug}) ${i.title}: ${i.message}`),
    ];

    return NextResponse.json(
      {
        checkedAt: new Date().toISOString(),
        summary: {
          totalWorksheets: worksheets.length,
          healthScore,
          criticalCount,
          warningCount,
          infoCount,
          audioReady: allClipart.length - missingAudioIds.length,
          audioTotal: allClipart.length,
        },
        issues,
        markdownReport: markdownLines.join('\n'),
      },
      {
        status: 200,
        headers: { ...access.headers, 'Cache-Control': 'no-store' },
      }
    );
  } catch (err) {
    console.error('[admin/qa GET]', err);
    return NextResponse.json(
      { error: 'Site denetimi çalıştırılamadı.' },
      { status: 500, headers: access.headers }
    );
  }
}
