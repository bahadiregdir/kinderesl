import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2-storage';

function sanitizeSegment(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return cleaned || fallback;
}

export async function POST(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: 'Cloudflare R2 yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const rawSlug = sanitizeSegment(String(formData.get('slug') || 'weekly-pack'), 'weekly-pack');
    const rawKind = String(formData.get('kind') || 'pdf').trim().toLowerCase();
    const kind: 'pdf' | 'cover' | 'thumb' =
      rawKind === 'cover' ? 'cover' : rawKind === 'thumb' ? 'thumb' : 'pdf';
    const rawName = String(formData.get('name') || '');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Dosya (file) alanı zorunludur.' },
        { status: 400, headers: access.headers }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    if (buffer.length === 0 || buffer.length > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Dosya boyutu 0 ile 50 MB arasında olmalıdır.' },
        { status: 400, headers: access.headers }
      );
    }

    const lowerFileName = file.name.toLowerCase();
    const ext =
      kind === 'pdf'
        ? 'pdf'
        : lowerFileName.endsWith('.png')
          ? 'png'
          : lowerFileName.endsWith('.webp')
            ? 'webp'
            : 'jpg';
    const contentType =
      ext === 'pdf'
        ? 'application/pdf'
        : ext === 'png'
          ? 'image/png'
          : ext === 'webp'
            ? 'image/webp'
            : 'image/jpeg';

    const defaultName =
      kind === 'cover' ? 'cover' : kind === 'thumb' ? sanitizeSegment(file.name, 'thumb') : rawSlug;
    const fileBaseName = sanitizeSegment(rawName, defaultName);
    const objectKey = `sunday-packs/${rawSlug}/${fileBaseName}.${ext}`;

    const publicUrl = await uploadBufferToR2(objectKey, buffer, contentType);
    return NextResponse.json(
      { ok: true, url: publicUrl, objectKey, kind, size: buffer.length },
      { headers: access.headers }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'CDN yüklemesi başarısız.' },
      { status: 500, headers: access.headers }
    );
  }
}
