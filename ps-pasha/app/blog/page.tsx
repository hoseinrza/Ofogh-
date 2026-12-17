import Link from 'next/link';
import type { Metadata } from 'next';
import { ChevronLeft, Newspaper } from 'lucide-react';
import { formatDate, getPosts } from '@/lib/blog';
import BlogCover from '@/components/blog-cover';

export const metadata: Metadata = {
  title: 'وبلاگ | پی‌اس پاشا',
  description: 'نوشته‌ها و راهنماهای دنیای بازی، کنسول و لوازم جانبی.',
};

export const revalidate = 0;

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-2xl font-black sm:text-3xl">وبلاگ پی‌اس پاشا</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-500">
        نوشته‌های فروشگاه درباره کنسول‌ها، بازی‌ها و تجربه بازی.
      </p>

      {posts.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-panel px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
            <Newspaper className="size-6" />
          </span>
          <p className="text-sm font-bold">هنوز نوشته‌ای منتشر نشده است.</p>
          <p className="max-w-sm text-xs leading-6 text-zinc-500">
            به‌زودی مقاله‌های تازه‌ای درباره کنسول‌ها و بازی‌ها اینجا منتشر می‌شود.
          </p>
          <Link href="/products" className="btn btn-primary mt-2">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition hover:-translate-y-0.5 hover:border-brand/40"
            >
              <BlogCover src={post.cover} alt={post.title} className="aspect-[16/9]" />
              <div className="flex flex-1 flex-col p-4">
                <span className="text-[11px] text-zinc-500">{formatDate(post.date)}</span>
                <h2 className="mt-1.5 line-clamp-2 text-sm font-bold leading-6 group-hover:text-brand">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-xs leading-6 text-zinc-500">{post.excerpt}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand">
                  ادامه مطلب
                  <ChevronLeft className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
