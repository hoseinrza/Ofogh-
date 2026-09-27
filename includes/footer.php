<?php
/**
 * فروشگاه مدرن افق - Footer Template
 */
?>
<!-- Site Footer -->
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <span class="footer-brand">افق<span style="color:var(--color-primary);">.</span>استور</span>
        <p class="footer-desc">
          پلتفرم تخصصی محصولات مینیمال و ارگونومیک، نورپردازی دست‌ساز و ملزومات کار در ایران. کدنویسی شده بر پایه استانداردهای مدرن فرانت‌اند و آماده اتصال به PHP خام.
        </p>
        <div style="font-size:var(--text-xs); color:#71717a;">
          تلفن پشتیبانی: ۰۲۱-۸۸۸۸۴۳۲۱ | پشتیبانی همه‌روزه ۹ الی ۲۱
        </div>
      </div>

      <div>
        <h4 class="footer-heading">دسترسی سریع</h4>
        <div class="footer-links">
          <a href="/products.php" class="footer-link">همه کالاها</a>
          <a href="/cart.php" class="footer-link">سبد خرید</a>
          <a href="/checkout.php" class="footer-link">تسویه‌حساب</a>
          <a href="/account/orders.php" class="footer-link">پیگیری سفارش</a>
        </div>
      </div>

      <div>
        <h4 class="footer-heading">حساب و پنل‌ها</h4>
        <div class="footer-links">
          <a href="/login.php" class="footer-link">ورود به حساب</a>
          <a href="/login.php?tab=register" class="footer-link">ثبت‌نام جدید</a>
          <a href="/account/index.php" class="footer-link">داشبورد کاربری</a>
          <a href="/admin/index.php" class="footer-link">پنل مدیریت (ادمین)</a>
        </div>
      </div>

      <div>
        <h4 class="footer-heading">مجوزها و اصالت</h4>
        <div style="display:flex; gap:12px; margin-top:8px;">
          <div style="background:#27272a; padding:12px; border-radius:var(--radius-md); text-align:center; font-size:11px; flex:1;">
            نماد اعتماد الکترونیکی (اینماد)
          </div>
          <div style="background:#27272a; padding:12px; border-radius:var(--radius-md); text-align:center; font-size:11px; flex:1;">
            ضمانت اصالت افق
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div>© کلیه حقوق این وب‌سایت محفوظ است.</div>
      <div style="color:var(--color-primary-border); font-size:11px;">توسعه‌یافته برای PHP خام (RAW PHP)</div>
    </div>
  </div>
</footer>

<!-- منوی پایین موبایل -->
<nav class="mobile-bottom-nav">
  <a href="/index.php" class="mobile-nav-item">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
    <span>خانه</span>
  </a>
  <a href="/products.php" class="mobile-nav-item">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
    <span>محصولات</span>
  </a>
  <button type="button" class="mobile-nav-item" data-action="open-cart-drawer">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
    <span>سبد خرید</span>
    <span class="badge-counter cart-count-badge" style="display:none; position:absolute; top:2px; left:12px;">۰</span>
  </button>
  <a href="/account/index.php" class="mobile-nav-item">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    <span>حساب من</span>
  </a>
</nav>

<!-- Scripts -->
<script src="/data/mock-data.js"></script>
<script src="/assets/js/api.js"></script>
<script src="/assets/js/toast.js"></script>
<script src="/assets/js/modal.js"></script>
<script src="/assets/js/navigation.js"></script>
<script src="/assets/js/cart.js"></script>
<script src="/assets/js/forms.js"></script>
<script src="/assets/js/products.js"></script>
<script src="/assets/js/search.js"></script>
<script src="/assets/js/app.js"></script>
</body>
</html>
