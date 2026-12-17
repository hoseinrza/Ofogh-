import Image from 'next/image';
import { imageSrc } from '@/lib/image';

/** Cover image of a blog post; falls back to the brand gradient with PlayStation shapes. */
export default function BlogCover({
  src,
  alt,
  className = '',
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
}: {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-surface ${className}`}>
        <Image
          src={imageSrc(src)}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[linear-gradient(135deg,#c5161c,#7a0d11)] ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center gap-3 text-3xl text-white/25">
        <span>✕</span>
        <span>○</span>
        <span>□</span>
        <span>△</span>
      </div>
    </div>
  );
}
