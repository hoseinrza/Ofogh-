'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type ApiCategory } from '@/lib/api';
import { ChevronDown, FolderTree } from 'lucide-react';

export default function SidebarCategories() {
  const [items, setItems] = useState<ApiCategory[]>([]);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    api<{ data: ApiCategory[] }>('/api/categories')
      .then((r) => setItems(r.data))
      .catch(() => {});
  }, []);

  const topLevel = items.filter((c) => !c.parentId);
  const childrenOf = (id: number) => items.filter((c) => c.parentId === id);

  return (
    <div className="px-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-2 py-1.5 text-xs font-bold text-white/80 hover:text-white"
      >
        <span className="flex items-center gap-2"><FolderTree className="size-3.5" />مجموعه‌ها</span>
        <ChevronDown className={`size-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="ms-2 space-y-0.5 border-s border-white/20 ps-2">
          {topLevel.map((c) => (
            <div key={c.id}>
              <Link href={`/admin/categories`} className="block rounded px-2 py-1 text-xs text-white/90 hover:bg-white/15">
                {c.name}
              </Link>
              {childrenOf(c.id).map((ch) => (
                <Link key={ch.id} href="/admin/categories" className="block rounded px-2 py-1 text-[11px] text-white/70 hover:bg-white/15" style={{ marginInlineStart: 12 }}>
                  ↳ {ch.name}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
