import { getSiteUrl } from '@/config/site';

const DEFAULT_INDEXNOW_KEY = 'dec2a0d551a2116dc79fde63c018802c';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

export function getIndexNowKey(): string {
  return process.env.INDEXNOW_KEY?.trim() || DEFAULT_INDEXNOW_KEY;
}

export async function submitIndexNowUrls(urls: string[]): Promise<{
  ok: boolean;
  status?: number;
  submitted: number;
  error?: string;
}> {
  const siteUrl = getSiteUrl().replace(/\/+$/, '');
  if (!siteUrl.startsWith('https://kinderesl.com')) {
    return { ok: false, submitted: 0, error: 'Non-production host' };
  }

  const key = getIndexNowKey();
  const cleanUrls = Array.from(
    new Set(
      urls
        .map((u) => u.trim())
        .filter((u) => u.startsWith('https://kinderesl.com'))
    )
  ).slice(0, 10000);

  if (cleanUrls.length === 0) {
    return { ok: true, submitted: 0 };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'kinderesl.com',
        key,
        keyLocation: `${siteUrl}/${key}.txt`,
        urlList: cleanUrls,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    return {
      ok: res.ok || res.status === 202,
      status: res.status,
      submitted: cleanUrls.length,
    };
  } catch (err) {
    return {
      ok: false,
      submitted: 0,
      error: err instanceof Error ? err.message : 'IndexNow request failed',
    };
  }
}
