import type { NextRequest } from 'next/server';

const ALLOWED_HOSTS = new Set(['shop.pspasha.ir', 'pspasha.ir', 'www.pspasha.ir', 'pspro.ir', 'www.pspro.ir']);

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get('src');
  if (!source) return new Response('missing src', { status: 400 });

  let url: URL;
  try {
    url = new URL(source);
  } catch {
    return new Response('bad src', { status: 400 });
  }

  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
    return new Response('host not allowed', { status: 403 });
  }

  // Never follow redirects: an allowed host must not be able to bounce the proxy elsewhere.
  const upstream = await fetch(url, {
    headers: { Accept: 'image/*' },
    cache: 'force-cache',
    redirect: 'manual',
  });

  if (!upstream.ok || !upstream.body) {
    return new Response('upstream error', { status: 502 });
  }

  // Only image responses are proxied so the route can never serve HTML from this origin.
  const contentType = (upstream.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!contentType.startsWith('image/') || contentType === 'image/svg+xml') {
    return new Response('upstream is not an image', { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
