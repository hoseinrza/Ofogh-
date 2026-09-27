<?php
/**
 * فروشگاه مدرن افق - Navbar Component
 */
if (!isset($activeNav)) {
    $activeNav = 'home';
}
?>
<!-- Site Header (Zone 1: Wordmark, Zone 2: Navigation Links, Zone 3: Actions) -->
<header class="site-header">
  <div class="container">
    <!-- Zone 1: Wordmark -->
    <a href="/index.php" class="brand-wordmark">
      <span>افق</span><span class="brand-dot">.</span><span style="font-weight:400; font-size:16px; color:var(--color-text-muted);">استور</span>
    </a>

    <!-- Zone 2: Links -->
    <nav class="main-nav">
      <a href="/index.php" class="nav-link <?php echo $activeNav === 'home' ? 'active' : ''; ?>">صفحه اصلی</a>
      <a href="/products.php" class="nav-link <?php echo $activeNav === 'products' ? 'active' : ''; ?>">محصولات</a>
      <a href="/products.php?category=workspace" class="nav-link <?php echo $activeNav === 'workspace' ? 'active' : ''; ?>">میز کار</a>
      <a href="/products.php?category=lighting" class="nav-link <?php echo $activeNav === 'lighting' ? 'active' : ''; ?>">روشنایی</a>
      <a href="/products.php?category=audio" class="nav-link <?php echo $activeNav === 'audio' ? 'active' : ''; ?>">صوتی</a>
      <a href="/account/index.php" class="nav-link <?php echo $activeNav === 'account' ? 'active' : ''; ?>">حساب کاربری</a>
    </nav>

    <!-- Zone 3: Actions -->
    <div class="header-actions">
      <button type="button" class="icon-btn mobile-menu-btn" aria-label="منوی سایت">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
      </button>

      <a href="/search.php" class="icon-btn" aria-label="جستجو">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      </a>

      <button type="button" class="icon-btn" data-action="open-cart-drawer" aria-label="سبد خرید">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        <span class="badge-counter cart-count-badge" style="display:none;">۰</span>
      </button>

      <a href="/login.php" class="btn btn-outline btn-sm desktop-only">ورود / ثبت‌نام</a>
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
      <form action="/search.php" method="GET" style="margin-bottom:20px;">
        <input type="text" name="search" class="form-input" placeholder="جستجوی کالا...">
      </form>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <a href="/index.php" class="sidebar-link <?php echo $activeNav === 'home' ? 'active' : ''; ?>">صفحه اصلی</a>
        <a href="/products.php" class="sidebar-link <?php echo $activeNav === 'products' ? 'active' : ''; ?>">همه محصولات</a>
        <a href="/products.php?category=workspace" class="sidebar-link">ملزومات میز کار</a>
        <a href="/products.php?category=lighting" class="sidebar-link">روشنایی و آباژور</a>
        <a href="/cart.php" class="sidebar-link">سبد خرید</a>
        <a href="/account/index.php" class="sidebar-link">پنل کاربری من</a>
        <a href="/admin/index.php" class="sidebar-link">پنل ادمین</a>
      </div>
    </div>
    <div class="drawer-footer">
      <a href="/login.php" class="btn btn-primary btn-block btn-sm">حساب کاربری / ورود</a>
    </div>
  </div>
</div>
