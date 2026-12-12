/**
 * فروشگاه مدرن افق - App Orchestrator
 */

window.App = {
  init() {
    this.injectCartDrawer();
    this.setupAccordions();
  },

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
        <div class="drawer-body" id="cart-drawer-items"></div>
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
      if (!isOpen) item.classList.add('active');
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.App.init();
});
