import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const distDir = path.resolve(__dirname, 'dist');
const hasDistIndex = fs.existsSync(path.join(distDir, 'index.html'));
const isProduction =
  process.env.NODE_ENV !== 'development' &&
  hasDistIndex &&
  (process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    !process.env.NODE_ENV);

const ALLOWED_AVATAR_HOST_SUFFIXES = [
  '.tiktokcdn.com',
  '.tiktokcdn-us.com',
  '.tiktokcdn-eu.com',
  '.ibyteimg.com',
  '.byteimg.com',
  '.muscdn.com',
  '.tiktok.com',
  '.tiktokv.com',
  '.tikwm.com',
];

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

function sanitizeUsername(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^@+/, '');
  if (!/^[a-zA-Z0-9._]{1,32}$/.test(cleaned)) return null;
  return cleaned;
}

function isAllowedAvatarUrl(rawUrl: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.port && parsed.port !== '443') return null;

  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || /^[\d.]+$/.test(host) || host.includes(':')) {
    return null;
  }

  const allowed = ALLOWED_AVATAR_HOST_SUFFIXES.some(
    (suffix) => host === suffix.slice(1) || host.endsWith(suffix)
  );
  return allowed ? parsed : null;
}

function unescapeJsonUrl(raw: string): string {
  return raw
    .replace(/\\u002F/gi, '/')
    .replace(/\\u0026/gi, '&')
    .replace(/\\\//g, '/')
    .trim();
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function proxyAvatarPath(rawUrl: string): string | null {
  const safe = isAllowedAvatarUrl(rawUrl);
  if (!safe) return null;
  return `/api/avatar-proxy?url=${encodeURIComponent(safe.toString())}`;
}

interface ParsedProfile {
  username: string;
  nickname: string;
  avatarUrl: string | null;
}

function extractFromUniversalData(html: string, fallbackUsername: string): ParsedProfile | null {
  const scriptMatch = html.match(
    /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/i
  );
  if (!scriptMatch?.[1]) return null;

  try {
    const data = JSON.parse(scriptMatch[1]);
    const userInfo =
      data?.['__DEFAULT_SCOPE__']?.['webapp.user-detail']?.userInfo ??
      data?.['__DEFAULT_SCOPE__']?.['webapp.user-profile']?.userInfo;
    const user = userInfo?.user;
    if (!user) return null;

    const rawAvatar = user.avatarMedium || user.avatarLarger || user.avatarThumb || '';
    const uniqueId = typeof user.uniqueId === 'string' ? user.uniqueId : fallbackUsername;
    const nickname = typeof user.nickname === 'string' && user.nickname.trim()
      ? user.nickname.trim()
      : uniqueId;

    return {
      username: uniqueId,
      nickname,
      avatarUrl: rawAvatar ? proxyAvatarPath(unescapeJsonUrl(rawAvatar)) : null,
    };
  } catch {
    return null;
  }
}

function extractFromMetaTags(html: string, fallbackUsername: string): ParsedProfile | null {
  const ogImage =
    html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1] ??
    html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:image"/i)?.[1];
  const ogTitle =
    html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] ??
    html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:title"/i)?.[1];

  const regexAvatar = html.match(/"avatarMedium"\s*:\s*"([^"]+)"/i)?.[1];
  const regexNickname = html.match(/"nickname"\s*:\s*"([^"]+)"/i)?.[1];

  const rawAvatar = regexAvatar
    ? unescapeJsonUrl(regexAvatar)
    : ogImage
      ? decodeHtmlEntities(ogImage)
      : '';

  let nickname = fallbackUsername;
  if (regexNickname) {
    nickname = decodeHtmlEntities(regexNickname.replace(/\\u0026/gi, '&'));
  } else if (ogTitle) {
    const cleanedTitle = decodeHtmlEntities(ogTitle)
      .replace(/\s*\(@[^)]+\)\s*\|?\s*TikTok.*$/i, '')
      .replace(/\s+on TikTok.*$/i, '')
      .trim();
    if (cleanedTitle && cleanedTitle.toLowerCase() !== 'tiktok') {
      nickname = cleanedTitle;
    }
  }

  const avatarUrl = rawAvatar ? proxyAvatarPath(rawAvatar) : null;
  if (!avatarUrl && nickname === fallbackUsername) return null;

  return {
    username: fallbackUsername,
    nickname,
    avatarUrl,
  };
}

async function fetchTikTokProfile(username: string): Promise<ParsedProfile | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);

  try {
    const profileUrl = `https://www.tiktok.com/@${encodeURIComponent(username)}`;
    const response = await fetch(profileUrl, {
      headers: BROWSER_HEADERS,
      signal: controller.signal,
    });

    if (response.ok) {
      const html = await response.text();
      const parsed =
        extractFromUniversalData(html, username) ?? extractFromMetaTags(html, username);
      if (parsed && (parsed.avatarUrl || parsed.nickname !== username)) {
        return parsed;
      }
    }
  } catch {
    // Fall through to public oEmbed/tikwm fallback
  } finally {
    clearTimeout(timeout);
  }

  // Secondary fallback: TikTok public oEmbed for display name
  const oembedController = new AbortController();
  const oembedTimeout = setTimeout(() => oembedController.abort(), 5000);
  try {
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(
      `https://www.tiktok.com/@${username}`
    )}`;
    const resp = await fetch(oembedUrl, {
      headers: { 'User-Agent': BROWSER_HEADERS['User-Agent'] },
      signal: oembedController.signal,
    });
    if (resp.ok) {
      const json = (await resp.json()) as { title?: string; author_name?: string; thumbnail_url?: string };
      const nickname =
        (typeof json.author_name === 'string' && json.author_name.trim()) ||
        (typeof json.title === 'string' && json.title.trim()) ||
        username;
      const avatarUrl =
        typeof json.thumbnail_url === 'string' ? proxyAvatarPath(json.thumbnail_url) : null;
      if (avatarUrl || nickname !== username) {
        return { username, nickname, avatarUrl };
      }
    }
  } catch {
    // Ignore
  } finally {
    clearTimeout(oembedTimeout);
  }

  // Tertiary fallback: public profile metadata API
  const altController = new AbortController();
  const altTimeout = setTimeout(() => altController.abort(), 6000);
  try {
    const altUrl = `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(username)}`;
    const resp = await fetch(altUrl, {
      headers: { 'User-Agent': BROWSER_HEADERS['User-Agent'], Accept: 'application/json' },
      signal: altController.signal,
    });
    if (resp.ok) {
      const json = (await resp.json()) as {
        code?: number;
        data?: { user?: { uniqueId?: string; nickname?: string; avatarMedium?: string; avatarThumb?: string; avatarLarger?: string } };
      };
      const user = json?.data?.user;
      if (json?.code === 0 && user) {
        const rawAvatar = user.avatarMedium || user.avatarLarger || user.avatarThumb || '';
        return {
          username: typeof user.uniqueId === 'string' ? user.uniqueId : username,
          nickname:
            typeof user.nickname === 'string' && user.nickname.trim()
              ? user.nickname.trim()
              : username,
          avatarUrl: rawAvatar ? proxyAvatarPath(rawAvatar) : null,
        };
      }
    }
  } catch {
    // Ignore
  } finally {
    clearTimeout(altTimeout);
  }

  return null;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/tiktok-profile', async (req, res) => {
    const username = sanitizeUsername(req.query.username);
    if (!username) {
      res.status(400).json({ ok: false, error: 'Enter a valid TikTok username.' });
      return;
    }

    const profile = await fetchTikTokProfile(username);
    if (!profile) {
      res.status(404).json({ ok: false, error: 'Profile not found.' });
      return;
    }

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({ ok: true, profile });
  });

  app.get('/api/avatar-proxy', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const safeUrl = isAllowedAvatarUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).send('Invalid avatar URL');
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const upstream = await fetch(safeUrl.toString(), {
        headers: {
          'User-Agent': BROWSER_HEADERS['User-Agent'],
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          Referer: 'https://www.tiktok.com/',
        },
        redirect: 'manual',
        signal: controller.signal,
      });

      if (!upstream.ok) {
        res.status(404).send('Avatar unavailable');
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        res.status(415).send('Unsupported content type');
        return;
      }

      const contentLength = Number(upstream.headers.get('content-length') || 0);
      if (contentLength > 4 * 1024 * 1024) {
        res.status(413).send('Image too large');
        return;
      }

      const arrayBuffer = await upstream.arrayBuffer();
      if (arrayBuffer.byteLength > 4 * 1024 * 1024) {
        res.status(413).send('Image too large');
        return;
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(Buffer.from(arrayBuffer));
    } catch {
      res.status(502).send('Failed to load avatar');
    } finally {
      clearTimeout(timeout);
    }
  });

  if (isProduction) {
    app.use(express.static(distDir));
    app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
    app.use('/api', (_req, res) => {
      res.status(404).json({ ok: false, error: 'Not found' });
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
