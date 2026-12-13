const REMOTE = /^https?:\/\/[^/]+/i;

/** Remote photos go through /img so the browser gets the full-resolution file. */
export function imageSrc(src: string): string {
  if (!src) return '/images/hero.jpg';
  if (!REMOTE.test(src)) return src;
  return `/img?src=${encodeURIComponent(src)}`;
}
