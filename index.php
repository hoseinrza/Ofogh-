<?php
/**
 * فروشگاه مدرن افق - صفحه اصلی (Home Page)
 * این فایل نمونه کامل ترکیب تمپلیت‌های PHP با فرانت‌اند راست‌چین می‌باشد.
 */
$pageTitle = 'فروشگاه مدرن افق | دیزاین و ملزومات مدرن کار و زندگی';
$metaDescription = 'ارائه‌دهنده ملزومات ارگونومیک، تجهیزات صوتی و روشنایی مینیمال برای فضای کار و زندگی.';
$activeNav = 'home';

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>

<main class="main-content">
  <!-- هیرو و بنر اصلی -->
  <section class="hero-section">
    <div class="container">
      <div class="hero-grid">
        <div>
          <span class="hero-tagline">مجموعه دیزاین پاییز ۱۴۰۳</span>
          <h1 class="hero-title">کیفیت و آرامش،<br>در فضای زندگی و کار شما.</h1>
          <p class="hero-desc">
            مجموعه‌ای دست‌چین از ملزومات ارگونومیک، تجهیزات صوتی دقیق، و روشنایی مینیمال با اصالت متریال چوب، بتن و سرامیک برای آن‌هایی که به جزئیات اهمیت می‌دهند.
          </p>

          <!-- فرم جستجو با متد GET استاندارد PHP -->
          <form action="/search.php" method="GET" class="hero-search-box">
            <input type="text" name="search" class="hero-search-input" placeholder="جستجوی نام کالا، برند یا دسته‌بندی..." required>
            <button type="submit" class="btn btn-primary btn-sm">جستجو</button>
          </form>

          <div class="hero-trust-bar">
            <div class="hero-trust-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              <span>ارسال سریع سراسر کشور</span>
            </div>
            <div class="hero-trust-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>ضمانت اصالت و سلامت</span>
            </div>
            <div class="hero-trust-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z"/><path d="M12 7v5l3 3"/></svg>
              <span>۷ روز مهلت تعویض</span>
            </div>
          </div>
        </div>

        <div class="hero-image-frame">
          <img src="/assets/images/hero_modern_lifestyle_1790508990917.jpg" alt="طراحی داخلی و لایف‌استایل مدرن افق">
        </div>
      </div>
    </div>
  </section>

  <!-- دسته‌بندی‌های برگزیده -->
  <section style="padding: var(--space-8) 0; border-top:1px solid var(--color-border-subtle); border-bottom:1px solid var(--color-border-subtle); background:var(--color-surface);">
    <div class="container">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-6);">
        <div>
          <h2 style="font-size:var(--text-xl);">دسته‌بندی‌های برگزیده</h2>
          <p style="font-size:var(--text-xs); color:var(--color-text-muted);">محصولات را بر اساس نیاز خود کاوش کنید</p>
        </div>
        <a href="/products.php" class="nav-link" style="font-size:var(--text-sm); color:var(--color-primary);">مشاهده همه ←</a>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:var(--space-4);">
        <a href="/products.php?category=audio" class="category-card">
          <div class="category-icon-box">🎧</div>
          <h4 style="font-size:var(--text-sm); font-weight:700;">هدفون و صدا</h4>
          <span style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top:4px;">۲۴ محصول</span>
        </a>

        <a href="/products.php?category=lighting" class="category-card">
          <div class="category-icon-box">💡</div>
          <h4 style="font-size:var(--text-sm); font-weight:700;">روشنایی و آباژور</h4>
          <span style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top:4px;">۱۸ محصول</span>
        </a>

        <a href="/products.php?category=workspace" class="category-card">
          <div class="category-icon-box">⌨</div>
          <h4 style="font-size:var(--text-sm); font-weight:700;">ملزومات میز کار</h4>
          <span style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top:4px;">۳۲ محصول</span>
        </a>

        <a href="/products.php?category=stationery" class="category-card">
          <div class="category-icon-box">📖</div>
          <h4 style="font-size:var(--text-sm); font-weight:700;">نوشت‌افزار چرمی</h4>
          <span style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top:4px;">۱۵ محصول</span>
        </a>
      </div>
    </div>
  </section>

  <!-- محصولات برگزیده -->
  <section style="padding: var(--space-16) 0;">
    <div class="container">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:var(--space-8);">
        <div>
          <span style="font-size:var(--text-xs); font-weight:700; color:var(--color-primary); letter-spacing:0.05em;">برگزیده‌های استودیو</span>
          <h2 style="font-size:var(--text-2xl); margin-top:4px;">محصولات پرطرفدار</h2>
        </div>
        <a href="/products.php" class="btn btn-outline btn-sm">مشاهده کاتالوگ کامل</a>
      </div>

      <div class="grid grid-cols-4" id="home-featured-grid">
        <!-- با جاوااسکریپت و موک دیتا یا کد PHP در بک‌اند پر می‌شود -->
      </div>
    </div>
  </section>

  <!-- بنر معرفی برند -->
  <section style="padding: var(--space-12) 0;">
    <div class="container">
      <div style="background: #18181b; color:#ffffff; border-radius:var(--radius-xl); overflow:hidden; display:grid; grid-template-columns:1.2fr 0.8fr; align-items:center;">
        <div style="padding: var(--space-12);">
          <span style="color:var(--color-primary-border); font-size:var(--text-xs); font-weight:700;">داستان برند افق</span>
          <h2 style="font-size:var(--text-3xl); color:#ffffff; margin:12px 0 16px;">طراحی بدون شلوغی، متریال بدون سازش.</h2>
          <p style="color:#d4d4d8; font-size:var(--text-base); margin-bottom:24px; line-height:1.8;">
            ما باور داریم میز کار و محل زندگی شما امتداد ذهن شماست. تک‌تک محصولات ما با متریال‌های ناب نظیر چوب بلوط، برنج تراش‌خورده و سرامیک دست‌ساز تولید می‌شوند تا سال‌ها ماندگار باشند.
          </p>
          <div style="display:flex; gap:16px;">
            <a href="/products.php" class="btn btn-primary btn-sm">کالکشن جدید را ببینید</a>
          </div>
        </div>
        <div style="height:100%; min-height:320px;">
          <img src="/assets/images/banner_promotional_persian_1790509028428.jpg" alt="محصولات دست‌ساز و نوشت‌افزار برنجی" style="width:100%; height:100%; object-fit:cover;">
        </div>
      </div>
    </div>
  </section>
</main>

<script>
  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('home-featured-grid');
    if (grid && window.MOCK_DATA) {
      grid.innerHTML = window.MOCK_DATA.products.slice(0, 4).map(p => window.Products.renderCard(p)).join('');
    }
  });
</script>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
