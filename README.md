# پی‌اس پاشا

فروشگاه پلی‌استیشن با دو بخش:

- `ps-pasha/` — فروشگاه Next.js (فارسی، راست‌چین، تم تاریک و روشن)
- `backend/` — API با Laravel for Rust و دیتابیس SQLite

## راه‌اندازی بک‌اند

فایل اجرایی آماده در `backend/target/release/backend.exe` است. تنظیم PATH لازم نیست.

```sh
cd backend
./target/release/backend.exe
```

سرور روی `http://127.0.0.1:8000` بالا می‌آید. فایل `.env` باید در همین پوشه باشد.

ساخت دوباره فایل اجرایی (فقط بار اول به MinGW در PATH نیاز دارد):

```sh
cd backend
rustup run stable-x86_64-pc-windows-gnu cargo build --release
```

ساخت دیتابیس و داده‌های نمونه:

```sh
cd backend
./target/release/backend.exe migrate --seed
```

## راه‌اندازی فروشگاه

```sh
cd ps-pasha
npm install
npm run build
npm run start -- -p 3200
```

فروشگاه روی `http://127.0.0.1:3200` بالا می‌آید. برای حالت توسعه: `npm run dev` (پورت ۳۱۰۰).

آدرس API با متغیر `NEXT_PUBLIC_API_URL` عوض می‌شود. مقدار پیش‌فرض `http://127.0.0.1:8000` است.

## ورود

ورود فقط با کد پیامکی است. بدون کلید پیامک، کد روی همان صفحه ورود نشان داده می‌شود.

- مدیر: شماره `09120000000`
- مشتری نمونه: شماره `09123456789`

برای ارسال پیامک واقعی، `KAVENEGAR_API_KEY` را در `backend/.env` پر کنید.
