/**
 * فروشگاه مدرن افق - Cart System & Drawer
 */

// تبدیل اعداد انگلیسی به فارسی
window.toPersianDigits = function(num) {
  if (num === null || num === undefined) return '';
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, x => farsiDigits[x]);
};

// قالب‌بندی قیمت به تومان با جداکننده هزارگان و اعداد فارسی
window.formatPrice = function(amount) {
  if (isNaN(amount)) return '۰ تومان';
  const formatted = Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${window.toPersianDigits(formatted)} تومان`;
};

window.Cart = {
  appliedCoupon: null,

  async init() {
    this.appliedCoupon = JSON.parse(localStorage.getItem('ofogh_coupon') || 'null');
    this.setupListeners();
    await this.updateBadgeCount();
    this.renderDrawer();
  },

  setupListeners() {
    // باز کردن کشوی سبد خرید
    document.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-action="open-cart-drawer"]');
      if (openBtn) {
        e.preventDefault();
        this.openDrawer();
      }

      const closeBtn = e.target.closest('[data-action="close-cart-drawer"]');
      if (closeBtn) {
        e.preventDefault();
        this.closeDrawer();
      }

      // افزودن سریع به سبد از روی کارت‌های محصول
      const addBtn = e.target.closest('[data-action="add-to-cart"]');
      if (addBtn) {
        e.preventDefault();
        const productId = addBtn.getAttribute('data-product-id');
        const qty = Number(addBtn.getAttribute('data-quantity') || 1);
        this.addItem(productId, qty, addBtn);
      }
    });

    // بستن کشو با کلیک روی بک‌دراپ
    const drawerBackdrop = document.getElementById('cart-drawer');
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', (e) => {
        if (e.target === drawerBackdrop) {
          this.closeDrawer();
        }
      });
    }

    // گوش فرادادن به تغییرات سبد خرید
    window.addEventListener('cart:updated', () => {
      this.updateBadgeCount();
      this.renderDrawer();
      this.renderCartPage();
    });
  },

  openDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (drawer) {
      this.renderDrawer();
      drawer.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (drawer) {
      drawer.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  async addItem(productId, qty = 1, triggerBtn = null) {
    if (triggerBtn) {
      triggerBtn.classList.add('is-loading');
    }

    try {
      const res = await window.APIService.addToCart(productId, qty);
      if (res.success) {
        window.Toast.success('کالا به سبد خرید اضافه شد');
        this.openDrawer();
      }
    } catch (err) {
      window.Toast.error('خطا در افزودن کالا به سبد خرید');
    } finally {
      if (triggerBtn) {
        triggerBtn.classList.remove('is-loading');
      }
    }
  },

  async updateItemQty(productId, newQty) {
    await window.APIService.updateCartItem(productId, newQty);
  },

  async removeItem(productId) {
    await window.APIService.removeFromCart(productId);
    window.Toast.info('کالا از سبد خرید حذف شد');
  },

  async updateBadgeCount() {
    const res = await window.APIService.getCart();
    const cart = res.data || [];
    const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    document.querySelectorAll('.cart-count-badge').forEach(badge => {
      badge.textContent = window.toPersianDigits(totalCount);
      badge.style.display = totalCount > 0 ? 'flex' : 'none';
    });
  },

  // جمع سبد بر اساس محصولات واقعی سرور
  async cartLines() {
    const res = await window.APIService.getCart();
    const cart = res.data || [];
    const catalog = await window.APIService.getCatalog();

    let subtotal = 0;
    const detailedItems = [];

    cart.forEach(cartItem => {
      const product = catalog.find(p => p.id == cartItem.id);
      if (product) {
        const itemTotal = product.price * cartItem.quantity;
        subtotal += itemTotal;
        detailedItems.push({
          ...product,
          quantity: cartItem.quantity,
          itemTotal
        });
      }
    });

    return { subtotal, detailedItems };
  },

  async calculateTotals() {
    const { subtotal, detailedItems } = await this.cartLines();

    // این قواعد با محاسبه سرور یکسان است
    let discount = 0;
    if (this.appliedCoupon) {
      if (typeof this.appliedCoupon.discount === 'number') {
        discount = this.appliedCoupon.discount;
      } else if (this.appliedCoupon.discountPercent) {
        discount = Math.min((subtotal * this.appliedCoupon.discountPercent) / 100, this.appliedCoupon.maxDiscount || Infinity);
      } else if (this.appliedCoupon.discountAmount) {
        discount = this.appliedCoupon.discountAmount;
      }
    }

    const rules = await this.shippingRules();
    const shipping = subtotal >= rules.freeFrom || subtotal === 0 ? 0 : rules.cost;
    const finalTotal = Math.max(0, subtotal - discount + shipping);

    return {
      subtotal,
      discount,
      shipping,
      finalTotal,
      detailedItems
    };
  },

  // قواعد ارسال از تنظیمات سرور می‌آید
  async shippingRules() {
    if (!this._rules) {
      const res = await window.APIService.getSettings();
      this._rules = {
        freeFrom: (res.data && res.data.freeShippingFrom) || 5000000,
        cost: (res.data && res.data.shippingCost) || 45000
      };
    }

    return this._rules;
  },

  async renderDrawer() {
    const body = document.getElementById('cart-drawer-items');
    const footer = document.getElementById('cart-drawer-footer');
    if (!body) return;

    const { subtotal, detailedItems } = await this.calculateTotals();

    if (detailedItems.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
          <h4 class="empty-title">سبد خرید شما خالی است</h4>
          <p class="empty-desc">کالاهای مورد علاقه خود را انتخاب کنید و به سبد بیافزایید.</p>
          <a href="/products.html" class="btn btn-primary btn-sm" onclick="window.Cart.closeDrawer()">مشاهده فروشگاه</a>
        </div>
      `;
      if (footer) footer.style.display = 'none';
      return;
    }

    if (footer) footer.style.display = 'block';

    body.innerHTML = detailedItems.map(item => `
      <div style="display:flex; gap:14px; padding:14px 0; border-bottom:1px solid var(--color-border-subtle); align-items:center;">
        <div style="width:68px; height:68px; border-radius:var(--radius-sm); overflow:hidden; background:var(--color-surface-subtle); flex-shrink:0;">
          <img src="${item.image}" alt="${item.name}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src='/assets/images/product_minimal_headphones_1790508999251.jpg'">
        </div>
        <div style="flex:1; min-width:0;">
          <h5 style="font-size:var(--text-sm); font-weight:600; margin-bottom:4px;" class="truncate">${item.name}</h5>
          <div style="font-size:var(--text-xs); color:var(--color-text-muted); margin-bottom:8px;">${window.formatPrice(item.price)}</div>
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <div class="qty-stepper">
              <button type="button" class="qty-btn" onclick="window.Cart.updateItemQty(${item.id}, ${item.quantity - 1})">-</button>
              <input type="text" class="qty-input" value="${window.toPersianDigits(item.quantity)}" readonly>
              <button type="button" class="qty-btn" onclick="window.Cart.updateItemQty(${item.id}, ${item.quantity + 1})">+</button>
            </div>
            <button type="button" style="color:var(--color-danger); font-size:12px; background:none; cursor:pointer;" onclick="window.Cart.removeItem(${item.id})">حذف</button>
          </div>
        </div>
      </div>
    `).join('');

    const subtotalEl = document.getElementById('drawer-subtotal');
    if (subtotalEl) {
      subtotalEl.textContent = window.formatPrice(subtotal);
    }
  },

  async renderCartPage() {
    const tableBody = document.getElementById('cart-page-items');
    if (!tableBody) return;

    const { subtotal, discount, shipping, finalTotal, detailedItems } = await this.calculateTotals();

    const emptyContainer = document.getElementById('cart-empty-view');
    const fullContainer = document.getElementById('cart-full-view');

    if (detailedItems.length === 0) {
      if (emptyContainer) emptyContainer.style.display = 'block';
      if (fullContainer) fullContainer.style.display = 'none';
      return;
    }

    if (emptyContainer) emptyContainer.style.display = 'none';
    if (fullContainer) fullContainer.style.display = 'grid';

    tableBody.innerHTML = detailedItems.map(item => `
      <div class="cart-item-row">
        <div class="cart-item-thumb">
          <img src="${item.image}" alt="${item.name}" onerror="this.src='/assets/images/product_minimal_headphones_1790508999251.jpg'">
        </div>
        <div>
          <div style="font-size:var(--text-xs); color:var(--color-primary); font-weight:600; margin-bottom:4px;">${item.categoryName}</div>
          <h4 style="font-size:var(--text-base); font-weight:600; margin-bottom:6px;">${item.name}</h4>
          <div style="font-size:var(--text-xs); color:var(--color-text-muted);">قیمت واحد: ${window.formatPrice(item.price)}</div>
        </div>
        <div>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" onclick="window.Cart.updateItemQty(${item.id}, ${item.quantity - 1})">-</button>
            <input type="text" class="qty-input" value="${window.toPersianDigits(item.quantity)}" readonly>
            <button type="button" class="qty-btn" onclick="window.Cart.updateItemQty(${item.id}, ${item.quantity + 1})">+</button>
          </div>
        </div>
        <div style="text-align:left;">
          <div style="font-size:var(--text-base); font-weight:700; margin-bottom:6px;">${window.formatPrice(item.itemTotal)}</div>
          <button type="button" style="color:var(--color-danger); font-size:12px; background:none; cursor:pointer;" onclick="window.Cart.removeItem(${item.id})">حذف از سبد</button>
        </div>
      </div>
    `).join('');

    const subtotalEl = document.getElementById('cart-subtotal');
    const discountEl = document.getElementById('cart-discount');
    const shippingEl = document.getElementById('cart-shipping');
    const totalEl = document.getElementById('cart-final-total');

    if (subtotalEl) subtotalEl.textContent = window.formatPrice(subtotal);
    if (discountEl) discountEl.textContent = discount > 0 ? `- ${window.formatPrice(discount)}` : '۰ تومان';
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'رایگان' : window.formatPrice(shipping);
    if (totalEl) totalEl.textContent = window.formatPrice(finalTotal);
  },

  async applyCouponCode(code) {
    const { subtotal } = await this.cartLines();
    const res = await window.APIService.applyCoupon(code, subtotal);

    if (res.success) {
      this.appliedCoupon = res.data;
      localStorage.setItem('ofogh_coupon', JSON.stringify(this.appliedCoupon));
      window.Toast.success(res.message);
      this.renderCartPage();
      this.renderDrawer();
    } else {
      window.Toast.error(res.message);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Cart.init();
});
