'use client';

import Image from 'next/image';
import { useState } from 'react';
import { imageSrc } from '@/lib/image';

export default function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const list = images.length ? images : ['/images/hero.jpg'];
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-line bg-surface">
        <Image
          src={imageSrc(list[active])}
          alt={alt}
          fill
          priority
          unoptimized
          sizes="(min-width: 1024px) 600px, 100vw"
          className="object-contain p-4"
        />
      </div>

      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {list.slice(0, 5).map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`تصویر ${index + 1}`}
              aria-current={index === active}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-surface transition ${
                index === active ? 'border-brand' : 'border-line hover:border-brand/50'
              }`}
            >
              <Image
                src={imageSrc(src)}
                alt={`${alt} ${index + 1}`}
                fill
                unoptimized
                sizes="120px"
                className="object-contain p-1.5"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
