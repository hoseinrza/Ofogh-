<?php
/**
 * فروشگاه مدرن افق - Navbar Component
 */
if (!isset($activeNav)) {
    $activeNav = 'home';
}
?>
<!-- Site Header (Zone 1: Wordmark, Zone 2: Navigation Links, Zone 3: Actions & Panels) -->
<header class="site-header">
  <div class="container">
    <!-- Zone 1: Wordmark -->
    <a href="/index.php" class="brand-wordmark" aria-label="فروشگاه مدرن افق">
      <span>افق</span><span class="brand-dot">.</span><span style="font-weight:400; font-size:16px; color:var(--color-text-muted);">استور</span>
    </a>

    <!-- Zone 2: Links -->
    <nav class="main-nav" aria-label="منوی اصلی فروشگاه">
      <a href="/index.php" class="nav-link <?php echo $activeNav === 'home' ? 'active' : ''; ?>">صفحه اصلی</a>
      <a href="/products.php" class="nav-link <?php echo $activeNav === 'products' ? 'active' : ''; ?>">همه محصولات</a>
      <a href="/products.php?category=workspace" class="nav-link <?php echo $activeNav === 'workspace' ? 'active' : ''; ?>">میز کار</a>
      <a href="/products.php?category=lighting" class="nav-link <?php echo $activeNav === 'lighting' ? 'active' : ''; ?>">روشنایی</a>
      <a href="/products.php?category=audio" class="nav-link <?php echo $activeNav === 'audio' ? 'active' : ''; ?>">صوتی و هدفون</a>
    </nav>

    <!-- Zone 3: Actions -->
    <div class="header-actions">
      <button type="button" class="icon-btn mobile-menu-btn" aria-label="منوی سایت">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
      </button>

      <a href="/search.php" class="icon-btn" aria-label="جستجوی محصولات" title="جستجو">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      </a>

      <button type="button" class="icon-btn" data-action="open-cart-drawer" aria-label="سبد خرید" title="سبد خرید">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        <span class="badge-counter cart-count-badge" style="display:none;">۰</span>
      </button>

      <!-- منوی دسترسی به پنل‌ها و حساب کاربری -->
      <div class="header-panels-dropdown">
        <button type="button" class="btn-panels-trigger" id="panels-dropdown-trigger" aria-expanded="false" aria-haspopup="true" aria-label="منوی پنل‌ها و حساب">
          <div class="panels-user-avatar">
            <span>م</span>
          </div>
          <div class="panels-trigger-info desktop-only">
            <span class="panels-trigger-title">پنل‌ها و حساب</span>
            <span class="panels-trigger-role">مهدی عزیزی</span>
          </div>
          <svg class="panels-chevron-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </button>

        <div class="panels-dropdown-menu" role="menu" aria-orientation="vertical">
          <div class="panels-menu-header">
            <div class="panels-profile-row">
              <div class="panels-avatar-lg">م</div>
              <div class="panels-user-meta">
                <div class="panels-user-name">مهدی عزیزی</div>
                <div class="panels-user-sub">۰۹۱۲۳۴۵۶۷۸۹ · دسترسی جامع</div>
              </div>
              <span class="status-indicator-online" title="آنلاین"></span>
            </div>
            <div class="panels-wallet-pill">
              <span>موجودی کیف پول:</span>
              <strong class="font-tabular">۸۵۰,۰۰۰ تومان</strong>
            </div>
          </div>

          <div class="panels-menu-body">
            <!-- ۱. پنل کاربری مشتری -->
            <div class="panels-group">
              <div class="panels-group-label">
                <div style="display:flex; align-items:center; gap:6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <span>پنل کاربری من (مشتری)</span>
                </div>
              </div>

              <a href="/account/index.php" class="panels-item">
                <div class="panels-item-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                </div>
                <div class="panels-item-content">
                  <span class="panels-item-title">داشبورد و پیشخوان کاربری</span>
                  <span class="panels-item-desc">نمای کلی، کیف پول و خلاصه فعالیت</span>
                </div>
                <svg class="panels-item-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
              </a>

              <a href="/account/index.php#orders" class="panels-item">
                <div class="panels-item-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
                </div>
                <div class="panels-item-content">
                  <span class="panels-item-title">سفارش‌های من</span>
                  <span class="panels-item-desc">رهگیری مرسوله و فاکتورها</span>
                </div>
                <span class="panels-item-badge">۱ جاری</span>
              </a>

              <a href="/account/index.php#favorites" class="panels-item">
                <div class="panels-item-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                </div>
                <div class="panels-item-content">
                  <span class="panels-item-title">کالاهای نشان‌شده</span>
                  <span class="panels-item-desc">لیست علاقه‌مندی‌ها</span>
                </div>
                <span class="panels-item-count">۳ کالا</span>
              </a>
            </div>

            <div class="panels-divider"></div>

            <!-- ۲. پنل مدیریت فروشگاه (ادمین) -->
            <div class="panels-group">
              <div class="panels-group-label admin-label">
                <div style="display:flex; align-items:center; gap:6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                  <span>پنل مدیریت فروشگاه (ادمین)</span>
                </div>
                <span class="admin-tag">مدیر کل</span>
              </div>

              <a href="/admin/index.php" class="panels-item">
                <div class="panels-item-icon admin-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" x2="12" y1="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                </div>
                <div class="panels-item-content">
                  <span class="panels-item-title">داشبورد و آمار فروشگاه</span>
                  <span class="panels-item-desc">فروش ۸۴.۲ م.ت مهرماه</span>
                </div>
                <svg class="panels-item-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
              </a>

              <div class="panels-admin-quick-links">
                <a href="/admin/index.php#admin-products" class="admin-quick-btn">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                  <span>مدیریت کالاها</span>
                </a>
                <a href="/admin/index.php#admin-orders" class="admin-quick-btn">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                  <span>سفارش‌ها (۲۴)</span>
                </a>
              </div>
            </div>
          </div>

          <div class="panels-menu-footer">
            <a href="/login.php" class="panels-footer-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>
              <span>ورود با حساب دیگر</span>
            </a>
            <button type="button" class="panels-footer-link text-danger" id="panels-logout-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              <span>خروج</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</header>

<!-- کشوی منوی موبایل -->
<div class="drawer-backdrop" id="mobile-drawer">
  <div class="drawer-panel drawer-rtl" style="max-width:320px;">
    <div class="drawer-header">
      <span class="brand-wordmark">افق<span class="brand-dot">.</span></span>
      <button type="button" class="icon-btn" id="close-mobile-drawer">✕</button>
    </div>
    <div class="drawer-body">
      <form action="/search.php" method="GET" style="margin-bottom:16px;">
        <input type="text" name="search" class="form-input" placeholder="جستجوی کالا...">
      </form>

      <div class="drawer-section-heading">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m10 15 5-3-5-3v6z"/></svg>
        <span>منوی فروشگاه</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        <a href="/index.php" class="sidebar-link <?php echo $activeNav === 'home' ? 'active' : ''; ?>">صفحه اصلی</a>
        <a href="/products.php" class="sidebar-link <?php echo $activeNav === 'products' ? 'active' : ''; ?>">همه محصولات</a>
        <a href="/products.php?category=workspace" class="sidebar-link">ملزومات میز کار</a>
        <a href="/products.php?category=lighting" class="sidebar-link">روشنایی و آباژور</a>
        <a href="/cart.php" class="sidebar-link">سبد خرید</a>
      </div>

      <div class="drawer-section-heading" style="margin-top:20px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
        <span>پنل‌های سامانه</span>
      </div>
      <a href="/account/index.php" class="drawer-panel-card">
        <div class="panels-item-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <div style="flex:1;">
          <div style="font-size:13px; font-weight:700;">پنل کاربری من (مشتری)</div>
          <div style="font-size:11px; color:var(--color-text-muted);">سفارش‌ها، نشان‌شده‌ها، پیشخوان</div>
        </div>
      </a>

      <a href="/admin/index.php" class="drawer-panel-card admin-card">
        <div class="panels-item-icon" style="background:#27272a; color:#fff;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" x2="12" y1="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <div style="flex:1;">
          <div style="font-size:13px; font-weight:700;">پنل مدیریت فروشگاه (ادمین)</div>
          <div style="font-size:11px; color:#a1a1aa;">آمار فروش، محصولات، سفارش‌ها</div>
        </div>
      </a>
    </div>
    <div class="drawer-footer">
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <div style="font-size:12px; color:var(--color-text-secondary);">
          کاربر: <strong>مهدی عزیزی</strong>
        </div>
        <a href="/login.php" class="btn btn-outline btn-sm">تغییر حساب / ورود</a>
      </div>
    </div>
  </div>
</div>
