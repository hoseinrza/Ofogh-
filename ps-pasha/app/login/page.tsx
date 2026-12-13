'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, KeyRound, Phone, ShieldCheck } from 'lucide-react';
import { useSession } from '@/components/session';
import { api, ApiError } from '@/lib/api';

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-sm text-zinc-500">در حال بارگذاری...</div>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { loginWithOtp } = useSession();
  const router = useRouter();
  const next = useSearchParams().get('next');

  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  async function requestCode(event?: React.FormEvent) {
    event?.preventDefault();
    setError('');
    setBusy(true);

    try {
      const result = await api<{ devCode: string | null; expiresIn: number }>('/api/auth/otp/request', {
        method: 'POST',
        json: { phone },
      });
      setDevCode(result.devCode ?? '');
      setStep('code');
      setSeconds(60);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'ارسال کد انجام نشد.');
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      const user = await loginWithOtp(phone, code);
      const target = next && next.startsWith('/') ? next : user.role === 'admin' ? '/admin' : '/account';
      router.replace(target);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'کد تایید نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page flex justify-center py-14">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand-soft">
            <KeyRound className="size-6" />
          </span>

          <h1 className="mt-5 text-2xl font-black">
            {step === 'phone' ? 'ورود با شماره موبایل' : 'کد تایید را وارد کنید'}
          </h1>
          <p className="mt-2 text-sm leading-7 text-zinc-500">
            {step === 'phone'
              ? 'شماره موبایل خود را وارد کنید. کد ورود برای شما پیامک می‌شود.'
              : `کد ۶ رقمی به شماره ${phone} ارسال شد.`}
          </p>

          {step === 'phone' ? (
            <form onSubmit={requestCode} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-zinc-400">شماره موبایل</span>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="09123456789"
                    dir="ltr"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    className="w-full rounded-xl border border-line bg-night py-2.5 pr-10 pl-3 text-left text-sm outline-none transition placeholder:text-right placeholder:text-zinc-600 focus:border-brand/70"
                  />
                </div>
              </label>

              {error && (
                <p className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-6 text-red-400">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
                {busy ? 'در حال ارسال...' : 'دریافت کد ورود'}
              </button>
            </form>
          ) : (
            <form onSubmit={verify} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-zinc-400">کد ۶ رقمی</span>
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="------"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  className="w-full rounded-xl border border-line bg-night px-3 py-3 text-center text-lg font-black tracking-[0.5em] outline-none focus:border-brand/70"
                />
              </label>

              {devCode && (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-center text-xs leading-6 text-amber-600">
                  پیامک در حالت آزمایشی ارسال نشد. کد ورود: <span className="font-black" dir="ltr">{devCode}</span>
                </p>
              )}

              {error && (
                <p className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-6 text-red-400">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
                {busy ? 'در حال بررسی...' : 'ورود به حساب'}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setCode('');
                    setError('');
                  }}
                  className="flex items-center gap-1 font-bold text-zinc-400 hover:text-ink"
                >
                  <ArrowRight className="size-3.5" />
                  تغییر شماره
                </button>

                <button
                  type="button"
                  onClick={() => void requestCode()}
                  disabled={busy || seconds > 0}
                  className="font-bold text-brand-soft disabled:text-zinc-500"
                >
                  {seconds > 0 ? `ارسال دوباره تا ${seconds.toLocaleString('fa-IR')} ثانیه` : 'ارسال دوباره کد'}
                </button>
              </div>
            </form>
          )}

          <p className="mt-5 flex items-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="size-4 text-brand-soft" />
            ورود با کد پیامکی امن است. رمز عبور لازم نیست.
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-panel/60 p-4 text-xs leading-6 text-zinc-500">
          <p>
            در حالت آزمایشی (بدون پنل پیامک) کد روی همین صفحه نشان داده می‌شود. برای دیدن پنل مدیر با شماره{' '}
            <span dir="ltr" className="font-bold text-zinc-300">
              09120000000
            </span>{' '}
            وارد شوید.
          </p>
          <p className="mt-2">
            <Link href="/" className="font-bold text-brand-soft hover:text-ink">
              بازگشت به فروشگاه
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
