/**
 * فروشگاه مدرن افق - API Service Layer & Core Helpers
 * این ماژول داده‌ها را از بک‌اند Laravel Rust (پوشه backend) می‌گیرد.
 */

window.OFOGH_API_BASE = window.OFOGH_API_BASE || 'http://127.0.0.1:8000/api';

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
  // درخواست به بک‌اند؛ در صورت خطای شبکه پیام فارسی برمی‌گرداند
  async _request(path, options = {}) {
    try {
      const headers = { 'Accept': 'application/json', 'Content-Type': 'application/json' };
      const token = window.Auth && window.Auth.token ? window.Auth.token() : localStorage.getItem('ofogh_token');
      if (token) headers['Authorization'] = 'Bearer ' + token;

      const response = await fetch(window.OFOGH_API_BASE + path, {
        ...options,
        headers: { ...headers, ...(options.headers || {}) }
      });

      let body = null;
      try {
        body = await response.json();
      } catch (err) {
        body = null;
      }

      if (!response.ok) {
        const message = (body && (body.message || body.error)) || 'خطا در ارتباط با سرور';
        return { success: false, message, status: response.status, data: [] };
      }

      if (body && typeof body.success === 'undefined') body.success = true;
      return body || { success: true, data: [] };
    } catch (err) {
      return {
        success: false,
        message: 'اتصال به سرور فروشگاه برقرار نشد. مطمئن شوید بک‌اند در حال اجراست.',
        data: []
      };
    }
  },

  _catalog: null,

  // ۱. دریافت لیست محصولات با پشتیبانی از فیلتر، جستجو و مرتب‌سازی
  async getProducts(params = {}) {
    const query = new URLSearchParams();

    if (params.category && params.category !== 'all') query.set('category', params.category);
    if (params.search && params.search.trim()) query.set('search', params.search.trim());
    if (params.minPrice) query.set('min_price', params.minPrice);
    if (params.maxPrice) query.set('max_price', params.maxPrice);
    if (params.inStockOnly) query.set('in_stock', '1');
    if (params.sort && params.sort !== 'default') query.set('sort', params.sort);

    const suffix = query.toString();
    return this._request('/products' + (suffix ? '?' + suffix : ''));
  },

  // همه محصولات، یک بار از سرور و سپس از حافظه
  async getCatalog() {
    if (!this._catalog) {
      const res = await this.getProducts();
      this._catalog = res.data || [];
    }
    return this._catalog;
  },

  // ۲. دریافت مشخصات یک محصول
  async getProduct(idOrSlug) {
    return this._request('/products/' + encodeURIComponent(idOrSlug));
  },

  // ۳. دریافت سبد خرید
  async getCart() {
    const stored = localStorage.getItem('ofogh_cart');
    const items = stored ? JSON.parse(stored) : [];
    return { success: true, data: items };
  },

  // ۴. افزودن به سبد خرید
  async addToCart(productId, qty = 1) {
    const cart = (await this.getCart()).data;
    const existing = cart.find(item => item.id == productId);
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({ id: Number(productId), quantity: qty });
    }
    this._saveCart(cart);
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
    this._saveCart(cart);
    return { success: true, data: cart };
  },

  // ۶. حذف از سبد خرید
  async removeFromCart(productId) {
    return this.updateCartItem(productId, 0);
  },

  _saveCart(cart) {
    localStorage.setItem('ofogh_cart', JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart } }));
  },

  // ۷. بررسی کد تخفیف در سرور
  async applyCoupon(code, subtotal = 0) {
    const query = new URLSearchParams({ code: (code || '').trim(), subtotal: String(subtotal) });
    return this._request('/coupons/validate?' + query.toString());
  },

  // ۸. ثبت نهایی سفارش در سرور
  async submitCheckout(orderPayload) {
    const cart = (await this.getCart()).data;

    const payload = {
      customer_name: orderPayload.name,
      customer_phone: orderPayload.phone,
      address: orderPayload.address,
      payment_method: orderPayload.paymentMethod || 'درگاه آنلاین',
      items: cart.map(item => ({ product_id: Number(item.id), quantity: Number(item.quantity) }))
    };

    if (window.Cart && window.Cart.appliedCoupon && window.Cart.appliedCoupon.code) {
      payload.coupon_code = window.Cart.appliedCoupon.code;
    }

    const result = await this._request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (result.success && result.data && result.data.orderId) {
      localStorage.removeItem('ofogh_cart');
      localStorage.removeItem('ofogh_coupon');
      window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart: [] } }));
      if (window.Cart) window.Cart.appliedCoupon = null;
    }

    return result;
  },

  // ۹. دریافت سفارش‌ها از سرور
  async getOrders() {
    return this._request('/orders');
  },

  // ۱۰. ورود، ثبت‌نام و حساب کاربری
  async login(identifier, password) {
    return this._request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
  },

  async register(data) {
    return this._request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: data.name,
        phone: data.phone,
        email: data.email,
        password: data.password
      })
    });
  },

  async requestOtp(phone) {
    return this._request('/auth/otp/request', {
      method: 'POST',
      body: JSON.stringify({ phone })
    });
  },

  async verifyOtp(phone, code) {
    return this._request('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, code })
    });
  },

  async me() {
    return this._request('/auth/me');
  },

  async logout() {
    return this._request('/auth/logout', { method: 'POST' });
  },

  async updateProfile(data) {
    return this._request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  async changePassword(currentPassword, password) {
    return this._request('/auth/password', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, password })
    });
  },

  async getUserProfile() {
    return this._request('/auth/me');
  },

  // مدیریت کاربران (فقط مدیر)
  async getUsers() {
    return this._request('/users');
  },

  async updateUser(id, data) {
    return this._request('/users/' + id, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  async deleteUser(id) {
    return this._request('/users/' + id, { method: 'DELETE' });
  },

  // دسته‌ها و محصولات (نوشتن فقط برای مدیر)
  async createProduct(data) {
    return this._request('/products', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async updateProduct(id, data) {
    return this._request('/products/' + id, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  async deleteProduct(id) {
    return this._request('/products/' + id, { method: 'DELETE' });
  },

  // تغییر وضعیت سفارش (مدیر)
  async updateOrderStatus(orderId, status) {
    return this._request('/orders/' + encodeURIComponent(orderId) + '/status', {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  // تنظیمات فروشگاه
  async getSettings() {
    return this._request('/settings');
  },

  async saveSettings(data) {
    return this._request('/settings', {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  // کالاهای نشان‌شده
  async getFavorites() {
    return this._request('/favorites');
  },

  async addFavorite(productId) {
    return this._request('/favorites/' + productId, { method: 'POST' });
  },

  async removeFavorite(productId) {
    return this._request('/favorites/' + productId, { method: 'DELETE' });
  },

  // ۱۱. دریافت و مدیریت دسته‌بندی‌ها از سرور
  async getCategories() {
    return this._request('/categories');
  },

  async addCategory(catData) {
    const payload = {
      name: (catData.name || '').trim(),
      slug: (catData.slug || '').trim().toLowerCase() || ('cat-' + Date.now()),
      icon: catData.icon || 'tag'
    };

    const res = await this._request('/categories', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (res.success) {
      return { success: true, message: `دسته‌بندی «${payload.name}» با موفقیت افزوده شد`, data: res.data || res };
    }

    return res;
  },

  async deleteCategory(id) {
    const res = await this._request('/categories/' + id, { method: 'DELETE' });

    if (res.success) {
      return { success: true, message: 'دسته‌بندی با موفقیت حذف گردید' };
    }

    return res;
  },

  async updateCategory(id, updatedData) {
    const payload = {};
    if (updatedData.name) payload.name = updatedData.name.trim();
    if (updatedData.slug) payload.slug = updatedData.slug.trim().toLowerCase();
    if (updatedData.icon) payload.icon = updatedData.icon;

    const res = await this._request('/categories/' + id, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });

    if (res.success) {
      return { success: true, message: 'دسته‌بندی با موفقیت ویرایش شد', data: res.data || res };
    }

    return res;
  },

  // تعداد کالاهای هر دسته از روی محصولات سرور حساب می‌شود
  async adjustCategoryCount(id, delta) {
    const categories = await this.getCategories();
    const target = (categories.data || []).find(c => c.id == id);

    if (!target) return { success: false, message: 'دسته‌بندی یافت نشد' };

    target.count = Math.max(0, (parseInt(target.count, 10) || 0) + delta);
    return { success: true, data: target };
  }
};
