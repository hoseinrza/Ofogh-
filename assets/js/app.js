/**
 * فروشگاه مدرن افق - App Orchestrator & PHP Integration Helper
 */

window.App = {
  init() {
    this.injectCartDrawer();
    this.injectPhpHelper();
    this.setupAccordions();
  },

  // تزریق کشوی سبد خرید به صورت خودکار در تمام صفحات
  injectCartDrawer() {
    if (document.getElementById('cart-drawer')) return;

    const drawer = document.createElement('div');
    drawer.id = 'cart-drawer';
    drawer.className = 'drawer-backdrop';
    drawer.innerHTML = `
      <div class="drawer-panel drawer-rtl">
        <div class="drawer-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            <h3 style="font-size:var(--text-base); font-weight:700;">سبد خرید شما</h3>
          </div>
          <button type="button" class="icon-btn" data-action="close-cart-drawer" aria-label="بستن سبد">✕</button>
        </div>
        <div class="drawer-body" id="cart-drawer-items">
          <!-- با جاوااسکریپت پر می‌شود -->
        </div>
        <div class="drawer-footer" id="cart-drawer-footer">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <span style="font-size:var(--text-sm); color:var(--color-text-secondary);">مجموع اقلام:</span>
            <span style="font-size:var(--text-lg); font-weight:700;" id="drawer-subtotal">۰ تومان</span>
          </div>
          <div style="display:flex; gap:10px;">
            <a href="/cart.html" class="btn btn-outline btn-block btn-sm" onclick="window.Cart.closeDrawer()">مشاهده سبد</a>
            <a href="/checkout.html" class="btn btn-primary btn-block btn-sm" onclick="window.Cart.closeDrawer()">تسویه‌حساب</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(drawer);
  },

  // آکاردئون‌ها (مثل سوالات متداول FAQ)
  setupAccordions() {
    document.addEventListener('click', (e) => {
      const header = e.target.closest('.accordion-header');
      if (!header) return;

      const item = header.closest('.accordion-item');
      if (!item) return;

      const isOpen = item.classList.contains('active');
      const parent = item.closest('.accordion');

      if (parent) {
        parent.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));
      }

      if (!isOpen) {
        item.classList.add('active');
      }
    });
  },

  // ابزار شناور راهنمای اتصال فرانت‌اند به PHP خام برای دانشجو
  injectPhpHelper() {
    if (document.getElementById('php-helper-dock')) return;

    const dock = document.createElement('div');
    dock.id = 'php-helper-dock';
    dock.className = 'php-helper-dock';
    dock.innerHTML = `
      <div class="php-helper-badge" id="open-php-guide-btn" title="راهنمای ساختار و نحوه اتصال به PHP خام">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        <span>نقشه راه PHP خام</span>
      </div>

      <!-- مودال راهنما -->
      <div class="modal-backdrop" id="modal-php-guide">
        <div class="modal-dialog" style="max-width: 680px;">
          <div class="modal-header">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="background:var(--color-primary-light); color:var(--color-primary); padding:2px 8px; border-radius:4px; font-weight:700; font-size:12px;">RAW PHP GUIDE</span>
              <h3 class="modal-title">راهنمای اتصال این فرانت‌اند به PHP خام</h3>
            </div>
            <button type="button" class="modal-close" data-dismiss="modal">✕</button>
          </div>
          <div class="modal-body" style="max-height:75vh; overflow-y:auto;">
            <div class="alert alert-info">
              این فرانت‌اند به گونه‌ای مهندسی شده که می‌توانید همین الان فایل‌های پوشه <code>/includes/</code> و <code>index.php</code> را در سرور محلی خود (XAMPP / WAMP) قرار داده و منطق بک‌اند را مرحله به مرحله پیاده‌سازی کنید.
            </div>

            <h4 style="margin-bottom:8px; font-size:var(--text-base);">۱. سوییچ از داده‌های ماک به اندپوینت‌های واقعی PHP</h4>
            <p style="font-size:var(--text-sm); margin-bottom:12px;">در فایل <code>/assets/js/api.js</code> فقط کافیست متغیر زیر را تغییر دهید:</p>
            <div class="php-code-preview mb-4">
// قبل:
window.API_CONFIG = { useMock: true, baseUrl: '/api' };

// بعد (اتصال به PHP):
window.API_CONFIG = { useMock: false, baseUrl: '/api' };
            </div>

            <h4 style="margin-bottom:8px; font-size:var(--text-base);">۲. استفاده از Include در صفحات PHP</h4>
            <p style="font-size:var(--text-sm); margin-bottom:12px;">برای جلوگیری از تکرار هدر و فوتر، هر صفحه را اینگونه بسازید:</p>
            <div class="php-code-preview mb-4">
&lt;?php
  $pageTitle = "فروشگاه مدرن افق - صفحه اصلی";
  require_once __DIR__ . '/includes/header.php';
  require_once __DIR__ . '/includes/navbar.php';
?&gt;

&lt;main class="main-content"&gt;
  &lt;!-- محتوای اختصاصی صفحه شما --&gt;
&lt;/main&gt;

&lt;?php require_once __DIR__ . '/includes/footer.php'; ?&gt;
            </div>

            <h4 style="margin-bottom:8px; font-size:var(--text-base);">۳. لینک سریع به تمام صفحات طراحی‌شده:</h4>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
              <a href="/index.html" class="btn btn-outline btn-sm">🏠 ۱. صفحه اصلی (Home)</a>
              <a href="/products.html" class="btn btn-outline btn-sm">📦 ۲. لیست کالاها و فیلترها</a>
              <a href="/product.html?id=1" class="btn btn-outline btn-sm">🔍 ۳. صفحه تکی کالا (PDP)</a>
              <a href="/search.html" class="btn btn-outline btn-sm">🔎 ۴. نتایج جستجو</a>
              <a href="/cart.html" class="btn btn-outline btn-sm">🛒 ۵. سبد خرید کامل</a>
              <a href="/checkout.html" class="btn btn-outline btn-sm">💳 ۶. فرم چندمرحله‌ای تسویه</a>
              <a href="/login.html" class="btn btn-outline btn-sm">🔐 ۷. ورود / ثبت نام / OTP</a>
              <a href="/account/index.html" class="btn btn-outline btn-sm">👤 ۸. پنل کاربری (داشبورد)</a>
              <a href="/admin/index.html" class="btn btn-outline btn-sm" style="grid-column: 1 / -1; background:#18181b; color:#fff;">⚙ ۹. پنل مدیریت فروشگاه (ادمین)</a>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary btn-sm" data-dismiss="modal">متوجه شدم، بستن پنجره</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(dock);

    const openBtn = document.getElementById('open-php-guide-btn');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        window.Modal.open('modal-php-guide');
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.App.init();
});
