import { userAgent } from 'next/server';

export const INTERNAL_COOKIE_NAME = 'ke_internal';
export const INTERNAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export const BOT_UA_RE =
  /bot|crawl|spider|slurp|bingpreview|lighthouse|headlesschrome|headless|puppeteer|playwright|selenium|phantomjs|python-requests|curl\/|wget\/|ahrefsbot|ahrefs|semrushbot|semrush|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic|facebookexternalhit|twitterbot|whatsapp|telegrambot|slackbot|discordbot|vercel-screenshot|vercel-favicon|vercelbot|pagespeed|gtmetrix|pingdom|uptimerobot|googlebot|adsbot-google|mediapartners-google|google-inspectiontool|googleother|google-read-aloud|apis-google|storebot-google|duplexweb-google|applebot|bingbot|yandex|duckduckbot|baiduspider|oai-searchbot|chatgpt-user|perplexitybot|amazonbot|meta-externalagent|pinterestbot|pinterest/i;

export function isBotRequest(request: Request): boolean {
  const ua = request.headers.get('user-agent') || '';
  if (BOT_UA_RE.test(ua)) {
    return true;
  }
  try {
    const parsed = userAgent(request);
    if (parsed.isBot) {
      return true;
    }
  } catch {
    // Ignore UA parse errors and rely on regex above
  }
  return false;
}

export function extractBrowserOsFamily(request: Request): {
  browserFamily: string | null;
  osFamily: string | null;
} {
  try {
    const parsed = userAgent(request);
    const rawBrowser = parsed.browser?.name?.trim() || '';
    const rawOs = parsed.os?.name?.trim() || '';

    let browserFamily: string | null = null;
    if (rawBrowser) {
      const b = rawBrowser.toLowerCase();
      if (b.includes('edge')) browserFamily = 'Edge';
      else if (b.includes('chrome') || b.includes('chromium')) browserFamily = 'Chrome';
      else if (b.includes('safari')) browserFamily = 'Safari';
      else if (b.includes('firefox')) browserFamily = 'Firefox';
      else if (b.includes('samsung')) browserFamily = 'Samsung';
      else if (b.includes('opera') || b.includes('opr')) browserFamily = 'Opera';
      else browserFamily = rawBrowser.slice(0, 24);
    }

    let osFamily: string | null = null;
    if (rawOs) {
      const o = rawOs.toLowerCase();
      if (o.includes('windows')) osFamily = 'Windows';
      else if (o.includes('mac')) osFamily = 'macOS';
      else if (o.includes('ios')) osFamily = 'iOS';
      else if (o.includes('android')) osFamily = 'Android';
      else if (o.includes('chromium') || o.includes('chrome os')) osFamily = 'ChromeOS';
      else if (o.includes('linux') || o.includes('ubuntu') || o.includes('debian')) osFamily = 'Linux';
      else osFamily = rawOs.slice(0, 24);
    }

    return { browserFamily, osFamily };
  } catch {
    return { browserFamily: null, osFamily: null };
  }
}

const AI_HOST_MAP: Array<[RegExp, string]> = [
  [/^(?:www\.)?chatgpt\.com$/i, 'chatgpt.com'],
  [/^chatgpt$/i, 'chatgpt.com'],
  [/^(?:www\.)?chat\.openai\.com$/i, 'chat.openai.com'],
  [/^(?:www\.)?perplexity\.ai$/i, 'perplexity.ai'],
  [/^perplexity$/i, 'perplexity.ai'],
  [/^(?:www\.)?gemini\.google\.com$/i, 'gemini.google.com'],
  [/^(?:www\.)?copilot\.microsoft\.com$/i, 'copilot.microsoft.com'],
  [/^(?:www\.)?claude\.ai$/i, 'claude.ai'],
  [/^claude$/i, 'claude.ai'],
];

export function classifyAiSource(source: string | null | undefined): string | null {
  if (!source) return null;
  const trimmed = source.trim().toLowerCase();
  for (const [re, canonical] of AI_HOST_MAP) {
    if (re.test(trimmed)) return canonical;
  }
  return null;
}
