import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2-storage';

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
    const rawSlug = String(formData.get('slug') || 'weekly-pack')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100);
    const kind = String(formData.get('kind') || 'pdf').trim().toLowerCase();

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

    const ext = kind === 'cover'
      ? file.name.toLowerCase().endsWith('.png')
        ? 'png'
        : file.name.toLowerCase().endsWith('.webp')
          ? 'webp'
          : 'jpg'
      : 'pdf';
    const contentType =
      ext === 'pdf'
        ? 'application/pdf'
        : ext === 'png'
          ? 'image/png'
          : ext === 'webp'
            ? 'image/webp'
            : 'image/jpeg';

    const objectKey =
      kind === 'cover'
        ? `sunday-packs/${rawSlug}/cover.${ext}`
        : `sunday-packs/${rawSlug}/${rawSlug}.pdf`;

    const publicUrl = await uploadBufferToR2(objectKey, buffer, contentType);
    return NextResponse.json(
      { ok: true, url: publicUrl, objectKey, size: buffer.length },
      { headers: access.headers }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'CDN yüklemesi başarısız.' },
      { status: 500, headers: access.headers }
    );
  }
}
