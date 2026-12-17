'use client';

import { useEffect } from 'react';
import { Search, X } from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-lg font-black sm:text-xl">{title}</h1>
        {subtitle && <p className="mt-1 text-xs leading-5 text-zinc-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Alert({ tone, children }: { tone: 'ok' | 'error'; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p
      className={`a-alert ${tone === 'ok' ? 'a-alert-ok' : 'a-alert-error'}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </p>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  className = '',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="a-input a-input-search"
      />
    </div>
  );
}

export function LoadingCard({ label = 'در حال بارگذاری...' }: { label?: string }) {
  return (
    <div className="a-card flex items-center justify-center gap-2 p-10 text-xs text-zinc-500">
      <span className="size-4 animate-spin rounded-full border-2 border-line border-t-brand" />
      {label}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="a-card flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Icon className="size-6" />
      </span>
      <p className="mt-2 text-sm font-bold">{title}</p>
      {hint && <p className="max-w-sm text-xs leading-5 text-zinc-500">{hint}</p>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function Avatar({ name, className = '' }: { name: string; className?: string }) {
  const initial = name.trim().charAt(0) || '؟';
  return (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-sm font-black text-brand ${className}`}
    >
      {initial}
    </span>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  size = 'md',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: 'md' | 'lg';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`admin-pop max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-panel shadow-2xl sm:rounded-2xl ${
          size === 'lg' ? 'max-w-2xl' : 'max-w-lg'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-panel px-5 py-4">
          <div>
            <h2 className="text-sm font-black">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[11px] text-zinc-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="a-icon-btn" aria-label="بستن">
            <X className="size-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
