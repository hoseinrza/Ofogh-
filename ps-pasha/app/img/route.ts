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

  const upstream = await fetch(url, {
    headers: { Accept: 'image/*' },
    cache: 'force-cache',
  });

  if (!upstream.ok || !upstream.body) {
    return new Response('upstream error', { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') ?? 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
