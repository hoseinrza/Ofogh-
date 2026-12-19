'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, LayoutDashboard, LogIn, LogOut, UserRound } from 'lucide-react';
import { useSession } from './session';

export default function UserMenu() {
  const { user, ready, logout } = useSession();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, []);

  if (!ready) {
    return <span className="size-11 animate-pulse rounded-xl border border-line bg-panel" aria-hidden />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex h-10 items-center gap-2 rounded-xl border border-line bg-panel px-2.5 text-[13px] font-bold text-zinc-300 transition hover:border-brand/50 hover:text-brand sm:h-11 sm:px-3"
      >
        <LogIn className="size-4" />
        <span className="hidden sm:inline">ورود</span>
      </Link>
    );
  }

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-xl border border-line bg-panel px-2 text-[13px] font-bold text-zinc-200 transition hover:border-brand/50 hover:text-brand sm:h-11 sm:px-3"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="grid size-7 place-items-center rounded-lg bg-brand/15 text-brand-soft">
          <UserRound className="size-4" />
        </span>
        <span className="hidden max-w-24 truncate sm:inline">{user.name}</span>
        <ChevronDown className="hidden size-3.5 text-zinc-500 sm:block" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-panel p-2 shadow-2xl shadow-black/30"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="mt-0.5 truncate text-[11px] text-zinc-500" dir="ltr">
              {user.email && !/@phone\.(ofogh|pspasha)\.ir$/i.test(user.email) ? user.email : user.phone}
            </p>
          </div>

          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-zinc-300 hover:bg-surface hover:text-ink"
          >
            <UserRound className="size-4" />
            حساب من
          </Link>

          {user.role === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-zinc-300 hover:bg-surface hover:text-ink"
            >
              <LayoutDashboard className="size-4" />
              پنل مدیریت
            </Link>
          )}

          <button
            type="button"
            onClick={async () => {
              setOpen(false);
              await logout();
              router.push('/');
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="size-4" />
            خروج از حساب
          </button>
        </div>
      )}
    </div>
  );
}
