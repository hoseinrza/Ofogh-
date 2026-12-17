import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CalendarDays, ChevronLeft } from 'lucide-react';
import { formatDate, getPostBySlug } from '@/lib/blog';
import BlogCover from '@/components/blog-cover';

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 0;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  return post ? { title: `${post.title} | پی‌اس پاشا`, description: post.excerpt } : {};
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="container-page max-w-3xl py-8 sm:py-12">
      <nav className="text-xs text-zinc-500" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span className="mx-2">/</span>
        <Link href="/blog" className="hover:text-ink">وبلاگ</Link>
      </nav>

      <h1 className="mt-4 text-2xl font-black leading-9 sm:text-3xl sm:leading-[3rem]">{post.title}</h1>
      {post.date && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-500">
          <CalendarDays className="size-3.5" />
          {formatDate(post.date)}
        </p>
      )}

      {post.cover && (
        <BlogCover
          src={post.cover}
          alt={post.title}
          priority
          sizes="(min-width: 768px) 720px, 100vw"
          className="mt-6 aspect-[16/9] rounded-2xl border border-line"
        />
      )}

      <div className="mt-6 space-y-4">
        {post.paragraphs.map((paragraph, index) => (
          <p key={index} className="text-sm leading-8 text-zinc-300 sm:text-[15px]">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/products" className="btn btn-primary">مشاهده محصولات</Link>
        <Link href="/blog" className="btn btn-ghost">
          <ChevronLeft className="size-4" />
          همه نوشته‌ها
        </Link>
      </div>
    </article>
  );
}
