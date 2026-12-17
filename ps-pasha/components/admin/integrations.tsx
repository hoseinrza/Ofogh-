'use client';

import { useCallback, useEffect, useState } from 'react';
import { CreditCard, Eye, EyeOff, MessageSquareText, Save } from 'lucide-react';
import { api, ApiError, type ApiIntegrations } from '@/lib/api';
import { Alert, LoadingCard, PageHeader } from '@/components/admin/ui';

const emptyForm: ApiIntegrations = {
  zarinpalMerchantId: '',
  zarinpalSandbox: false,
  kavenegarApiKey: '',
  kavenegarSender: '',
  kavenegarTemplate: '',
};

export default function AdminIntegrations() {
  const [form, setForm] = useState<ApiIntegrations>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ApiIntegrations }>('/api/settings/integrations');
      setForm({ ...emptyForm, ...res.data });
      setError('');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'دریافت تنظیمات انجام نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await api<{ data: ApiIntegrations; message?: string }>('/api/settings/integrations', {
        method: 'PATCH',
        json: {
          zarinpal_merchant_id: form.zarinpalMerchantId,
          zarinpal_sandbox: form.zarinpalSandbox,
          kavenegar_api_key: form.kavenegarApiKey,
          kavenegar_sender: form.kavenegarSender,
          kavenegar_template: form.kavenegarTemplate,
        },
      });
      setForm({ ...emptyForm, ...res.data });
      setMessage('تنظیمات درگاه و پیامک ذخیره شد.');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ذخیره تنظیمات انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <LoadingCard label="در حال بارگذاری تنظیمات..." />;
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <PageHeader
        title="درگاه پرداخت و پیامک"
        subtitle="اطلاعات زرین‌پال و کاوه‌نگار را اینجا وارد کنید؛ تغییرات بدون نیاز به ویرایش فایل تنظیمات اعمال می‌شود."
      >
        <button type="submit" disabled={busy} className="a-btn a-btn-primary w-full sm:w-auto">
          <Save className="size-4" />
          {busy ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
        </button>
      </PageHeader>

      <Alert tone="ok">{message}</Alert>
      <Alert tone="error">{error}</Alert>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="a-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                <CreditCard className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-black">درگاه پرداخت زرین‌پال</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">اطلاعات پذیرندگی برای پرداخت آنلاین</p>
              </div>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                form.zarinpalMerchantId
                  ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600'
                  : 'border-line bg-surface text-zinc-500'
              }`}
            >
              {form.zarinpalMerchantId ? 'تنظیم شده' : 'تنظیم نشده'}
            </span>
          </div>

          <div className="space-y-3.5">
            <label className="block">
              <span className="a-label">مرچنت آی‌دی (Merchant ID)</span>
              <input
                value={form.zarinpalMerchantId}
                onChange={(e) => setForm({ ...form, zarinpalMerchantId: e.target.value })}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                dir="ltr"
                className="a-input"
              />
              <span className="mt-1 block text-[10px] text-zinc-500">
                کد ۳۶ کاراکتری درگاه زرین‌پال. بدون آن دکمه پرداخت آنلاین غیرفعال می‌ماند.
              </span>
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-surface/40 px-3.5 py-3">
              <span>
                <span className="block text-xs font-bold">حالت آزمایشی (سندباکس)</span>
                <span className="block text-[10px] text-zinc-500">
                  برای تست پرداخت بدون کسر مبلغ واقعی.
                </span>
              </span>
              <input
                type="checkbox"
                checked={form.zarinpalSandbox}
                onChange={(e) => setForm({ ...form, zarinpalSandbox: e.target.checked })}
                className="size-4 accent-[var(--color-brand)]"
              />
            </label>
          </div>
        </section>

        <section className="a-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                <MessageSquareText className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-black">پیامک کاوه‌نگار</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">ارسال کد ورود و پیامک سفارش</p>
              </div>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                form.kavenegarApiKey
                  ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600'
                  : 'border-line bg-surface text-zinc-500'
              }`}
            >
              {form.kavenegarApiKey ? 'تنظیم شده' : 'تنظیم نشده'}
            </span>
          </div>

          <div className="space-y-3.5">
            <label className="block">
              <span className="a-label">کلید API کاوه‌نگار</span>
              <div className="relative">
                <input
                  value={form.kavenegarApiKey}
                  onChange={(e) => setForm({ ...form, kavenegarApiKey: e.target.value })}
                  type={showKey ? 'text' : 'password'}
                  placeholder="API Key"
                  dir="ltr"
                  className="a-input pe-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((value) => !value)}
                  className="absolute end-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition hover:text-brand"
                  aria-label={showKey ? 'پنهان کردن کلید' : 'نمایش کلید'}
                  title={showKey ? 'پنهان کردن کلید' : 'نمایش کلید'}
                >
                  {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <span className="mt-1 block text-[10px] text-zinc-500">
                اگر خالی باشد، کد ورود فقط در گزارش سرور ثبت می‌شود.
              </span>
            </label>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block">
                <span className="a-label">شماره خط فرستنده</span>
                <input
                  value={form.kavenegarSender}
                  onChange={(e) => setForm({ ...form, kavenegarSender: e.target.value })}
                  placeholder="10004346"
                  dir="ltr"
                  className="a-input"
                />
              </label>
              <label className="block">
                <span className="a-label">قالب پیام (اختیاری)</span>
                <input
                  value={form.kavenegarTemplate}
                  onChange={(e) => setForm({ ...form, kavenegarTemplate: e.target.value })}
                  placeholder="verifylookup"
                  dir="ltr"
                  className="a-input"
                />
              </label>
            </div>
            <span className="block text-[10px] text-zinc-500">
              اگر قالب خالی باشد، پیامک به صورت متنی و با شماره خط فرستنده ارسال می‌شود.
            </span>
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="a-btn a-btn-primary w-full sm:w-auto">
          <Save className="size-4" />
          {busy ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
        </button>
      </div>
    </form>
  );
}
