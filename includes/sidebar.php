<?php
/**
 * فروشگاه مدرن افق - Dashboard Sidebar Component (User & Admin)
 */
$currentDashTab = isset($dashTab) ? $dashTab : 'overview';
$isAdmin = isset($isAdminDashboard) && $isAdminDashboard === true;
?>
<aside class="dashboard-sidebar" <?php echo $isAdmin ? 'style="background:#18181b; color:#d4d4d8; border-color:#27272a;"' : ''; ?>>
  <div class="sidebar-header" <?php echo $isAdmin ? 'style="border-color:#27272a;"' : ''; ?>>
    <a href="/index.php" class="brand-wordmark" <?php echo $isAdmin ? 'style="color:#fff;"' : ''; ?>>
      <span>افق</span><span class="brand-dot">.</span>
      <span style="font-weight:400; font-size:13px; color:var(--color-text-muted);">
        <?php echo $isAdmin ? 'پنل مدیریت' : 'پنل کاربری'; ?>
      </span>
    </a>
  </div>

  <?php if (!$isAdmin): ?>
  <!-- پروفایل کاربر -->
  <div style="padding:var(--space-5) var(--space-6); border-bottom:1px solid var(--color-border-subtle); display:flex; align-items:center; gap:12px;">
    <div style="width:44px; height:44px; border-radius:50%; background:var(--color-primary-light); color:var(--color-primary); display:flex; align-items:center; justify-content:center; font-weight:700;">
      م
    </div>
    <div style="flex:1; min-width:0;">
      <div style="font-weight:700; font-size:var(--text-sm);" class="truncate">مهدی عزیزی</div>
      <div style="font-size:11px; color:var(--color-text-muted);">کاربر طلایی</div>
    </div>
  </div>
  <?php endif; ?>

  <nav class="sidebar-nav">
    <?php if (!$isAdmin): ?>
      <a href="/account/index.php" class="sidebar-link <?php echo $currentDashTab === 'overview' ? 'active' : ''; ?>">
        <span>نمای کلی و خلاصه</span>
      </a>
      <a href="/account/orders.php" class="sidebar-link <?php echo $currentDashTab === 'orders' ? 'active' : ''; ?>">
        <span>سفارش‌های من</span>
      </a>
      <a href="/account/profile.php" class="sidebar-link <?php echo $currentDashTab === 'profile' ? 'active' : ''; ?>">
        <span>اطلاعات کاربری</span>
      </a>
      <a href="/account/favorites.php" class="sidebar-link <?php echo $currentDashTab === 'favorites' ? 'active' : ''; ?>">
        <span>علاقه‌مندی‌ها</span>
      </a>
      <a href="/account/security.php" class="sidebar-link <?php echo $currentDashTab === 'security' ? 'active' : ''; ?>">
        <span>امنیت و رمز</span>
      </a>
    <?php else: ?>
      <a href="/admin/index.php" class="sidebar-link active" style="color:#fff;">
        <span>داشبورد و آمار</span>
      </a>
      <a href="/admin/products.php" class="sidebar-link" style="color:#d4d4d8;">
        <span>محصولات</span>
      </a>
      <a href="/admin/orders.php" class="sidebar-link" style="color:#d4d4d8;">
        <span>سفارش‌ها</span>
      </a>
      <a href="/admin/users.php" class="sidebar-link" style="color:#d4d4d8;">
        <span>کاربران</span>
      </a>
      <a href="/admin/settings.php" class="sidebar-link" style="color:#d4d4d8;">
        <span>تنظیمات</span>
      </a>
    <?php endif; ?>
  </nav>

  <div class="sidebar-footer" <?php echo $isAdmin ? 'style="border-color:#27272a;"' : ''; ?>>
    <a href="/index.php" class="btn btn-outline btn-block btn-sm" <?php echo $isAdmin ? 'style="color:#fff; border-color:#3f3f46;"' : ''; ?>>
      مشاهده فروشگاه ↗
    </a>
  </div>
</aside>
