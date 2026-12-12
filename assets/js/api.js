/**
 * فروشگاه مدرن افق - API Service Layer & Core Helpers
 * این ماژول داده‌های فرانت‌اند را از داده‌های شبیه‌سازی‌شده مدیریت می‌کند.
 */

// توابع عمومی تبدیل اعداد و فرمت قیمت فارسی (در دسترس سراسری)
window.toPersianDigits = window.toPersianDigits || function(num) {
  if (num === null || num === undefined) return '';
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, x => farsiDigits[x]);
};

window.formatPrice = window.formatPrice || function(amount) {
  if (isNaN(amount)) return '۰ تومان';
  const formatted = Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${window.toPersianDigits(formatted)} تومان`;
};

window.APIService = {
  // ۱. دریافت لیست محصولات با پشتیبانی از فیلتر، جستجو و مرتب‌سازی
  async getProducts(params = {}) {
    // شبیه‌سازی در حالت ماک
    await this._delay(120);
    let items = [...window.MOCK_DATA.products];

    if (params.category && params.category !== 'all') {
      items = items.filter(p => p.category === params.category);
    }
    if (params.search) {
      const q = params.search.trim().toLowerCase();
      items = items.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (params.minPrice) {
      items = items.filter(p => p.price >= Number(params.minPrice));
    }
    if (params.maxPrice) {
      items = items.filter(p => p.price <= Number(params.maxPrice));
    }
    if (params.inStockOnly) {
      items = items.filter(p => p.stock > 0);
    }

    // مرتب‌سازی
    if (params.sort === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (params.sort === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (params.sort === 'popular') {
      items.sort((a, b) => b.rating - a.rating);
    }

    return {
      success: true,
      data: items,
      total: items.length
    };
  },

  // ۲. دریافت مشخصات یک محصول
  async getProduct(idOrSlug) {
    await this._delay(80);
    const product = window.MOCK_DATA.products.find(p => p.id == idOrSlug || p.slug == idOrSlug);
    if (!product) return { success: false, message: 'محصول یافت نشد' };
    return { success: true, data: product };
  },

  // ۳. دریافت سبد خرید
  async getCart() {
    const stored = localStorage.getItem('ofogh_cart');
    const items = stored ? JSON.parse(stored) : [
      { id: 1, quantity: 1 },
      { id: 2, quantity: 1 }
    ];
    return { success: true, data: items };
  },

  // ۴. افزودن به سبد خرید
  async addToCart(productId, qty = 1) {
    await this._delay(60);
    const cart = (await this.getCart()).data;
    const existing = cart.find(item => item.id == productId);
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({ id: Number(productId), quantity: qty });
    }
    localStorage.setItem('ofogh_cart', JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart } }));
    return { success: true, message: 'کالا به سبد خرید اضافه شد', data: cart };
  },

  // ۵. به‌روزرسانی تعداد در سبد خرید
  async updateCartItem(productId, qty) {
    let cart = (await this.getCart()).data;
    if (qty <= 0) {
      cart = cart.filter(item => item.id != productId);
    } else {
      const item = cart.find(i => i.id == productId);
      if (item) item.quantity = qty;
    }
    localStorage.setItem('ofogh_cart', JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart } }));
    return { success: true, data: cart };
  },

  // ۶. حذف از سبد خرید
  async removeFromCart(productId) {
    return this.updateCartItem(productId, 0);
  },

  // ۷. بررسی کد تخفیف
  async applyCoupon(code) {
    await this._delay(100);
    const cleanCode = (code || '').trim().toUpperCase();
    const coupon = window.MOCK_DATA.coupons[cleanCode];
    if (coupon) {
      return { success: true, message: 'کد تخفیف با موفقیت اعمال گردید', data: coupon };
    }
    return { success: false, message: 'کد تخفیف وارد شده معتبر نمی‌باشد یا منقضی شده است' };
  },

  // ۸. ثبت نهایی سفارش
  async submitCheckout(orderPayload) {
    await this._delay(250);
    const newOrderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    // خالی کردن سبد بعد ثبت
    localStorage.removeItem('ofogh_cart');
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart: [] } }));
    return {
      success: true,
      message: 'سفارش شما با موفقیت ثبت شد و در صف پردازش قرار گرفت.',
      data: { orderId: newOrderId, trackingCode: 'TRK-' + Date.now().toString().slice(-6) }
    };
  },

  // ۹. دریافت سفارش‌ها
  async getOrders() {
    await this._delay(100);
    return { success: true, data: window.MOCK_DATA.orders };
  },

  // ۱۰. دریافت پروفایل کاربر
  async getUserProfile() {
    return { success: true, data: window.MOCK_DATA.user };
  },

  // ۱۱. دریافت و مدیریت دسته‌بندی‌ها (افزودن، ویرایش، حذف و کم و زیاد کردن)
  async getCategories() {
    await this._delay(60);
    const saved = localStorage.getItem('ofogh_categories');
    let cats = saved ? JSON.parse(saved) : (window.MOCK_DATA ? [...window.MOCK_DATA.categories] : []);
    return { success: true, data: cats };
  },

  saveCategories(cats) {
    localStorage.setItem('ofogh_categories', JSON.stringify(cats));
    window.dispatchEvent(new CustomEvent('categories:updated', { detail: { categories: cats } }));
    return cats;
  },

  async addCategory(catData) {
    const res = await this.getCategories();
    const cats = res.data || [];
    const newCat = {
      id: Date.now(),
      name: (catData.name || '').trim(),
      slug: (catData.slug || '').trim().toLowerCase() || ('cat-' + Date.now()),
      count: Math.max(0, parseInt(catData.count, 10) || 0),
      icon: catData.icon || 'tag'
    };
    cats.push(newCat);
    this.saveCategories(cats);
    return { success: true, message: `دسته‌بندی «${newCat.name}» با موفقیت افزوده شد`, data: newCat };
  },

  async deleteCategory(id) {
    const res = await this.getCategories();
    let cats = res.data || [];
    const target = cats.find(c => c.id == id);
    cats = cats.filter(c => c.id != id);
    this.saveCategories(cats);
    return { success: true, message: `دسته‌بندی «${target ? target.name : ''}» با موفقیت حذف گردید`, data: cats };
  },

  async adjustCategoryCount(id, delta) {
    const res = await this.getCategories();
    const cats = res.data || [];
    const target = cats.find(c => c.id == id);
    if (target) {
      target.count = Math.max(0, (parseInt(target.count, 10) || 0) + delta);
      this.saveCategories(cats);
      return { success: true, data: target };
    }
    return { success: false, message: 'دسته‌بندی یافت نشد' };
  },

  async updateCategory(id, updatedData) {
    const res = await this.getCategories();
    const cats = res.data || [];
    const target = cats.find(c => c.id == id);
    if (target) {
      if (updatedData.name) target.name = updatedData.name.trim();
      if (updatedData.slug) target.slug = updatedData.slug.trim().toLowerCase();
      if (updatedData.count !== undefined) target.count = Math.max(0, parseInt(updatedData.count, 10) || 0);
      if (updatedData.icon) target.icon = updatedData.icon;
      this.saveCategories(cats);
      return { success: true, message: 'دسته‌بندی با موفقیت ویرایش شد', data: target };
    }
    return { success: false, message: 'دسته‌بندی یافت نشد' };
  },

  // تابع کمکی شبیه‌سازی تاخیر شبکه
  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};
