export const STATUS_LABELS: Record<string, string> = {
  pending: 'در انتظار بررسی',
  processing: 'در حال پردازش',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده',
};

export const STATUS_STYLES: Record<string, string> = {
  pending: 'border-amber-500/30 bg-amber-500/10 text-amber-600',
  processing: 'border-sky-500/30 bg-sky-500/10 text-sky-600',
  shipped: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-600',
  delivered: 'border-emerald-500/30 bg-emerald-500/10 text-ok',
  cancelled: 'border-red-500/30 bg-red-500/10 text-red-500',
};

export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status;
export const statusStyle = (status: string) =>
  STATUS_STYLES[status] ?? 'border-line bg-panel text-zinc-500';

export function faDate(value: string): string {
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });
}
