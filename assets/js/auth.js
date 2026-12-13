/**
 * فروشگاه مدرن افق - Auth Session Helper
 * ذخیره توکن، کاربر جاری و محافظت از صفحه‌ها بر اساس نقش
 */

window.Auth = {
  TOKEN_KEY: 'ofogh_token',
  USER_KEY: 'ofogh_user',

  token() {
    return localStorage.getItem(this.TOKEN_KEY);
  },

  user() {
    try {
      return JSON.parse(localStorage.getItem(this.USER_KEY) || 'null');
    } catch (err) {
      return null;
    }
  },

  isLoggedIn() {
    return !!this.token();
  },

  isAdmin() {
    const user = this.user();
    return !!user && user.role === 'admin';
  },

  setSession(token, user) {
    if (token) localStorage.setItem(this.TOKEN_KEY, token);
    if (user) localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  },

  setUser(user) {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  },

  clear() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  },

  async login(identifier, password) {
    const res = await window.APIService.login(identifier, password);
    if (res.success && res.token) this.setSession(res.token, res.data);
    return res;
  },

  async register(data) {
    const res = await window.APIService.register(data);
    if (res.success && res.token) this.setSession(res.token, res.data);
    return res;
  },

  async verifyOtp(phone, code) {
    const res = await window.APIService.verifyOtp(phone, code);
    if (res.success && res.token) this.setSession(res.token, res.data);
    return res;
  },

  async refresh() {
    if (!this.isLoggedIn()) return { success: false, status: 401 };
    const res = await window.APIService.me();
    if (res.success && res.data) this.setUser(res.data);
    if (res.status === 401 || res.status === 403) this.clear();
    return res;
  },

  async logout(redirect = true) {
    if (this.isLoggedIn()) await window.APIService.logout();
    this.clear();
    if (redirect) window.location.href = '/login.html';
  },

  // صفحه‌های کاربری: مهمان را به ورود می‌فرستد
  requireLogin() {
    if (this.isLoggedIn()) return true;
    const next = encodeURIComponent(window.location.pathname + window.location.hash);
    window.location.href = '/login.html?next=' + next;
    return false;
  },

  // صفحه‌های مدیریت: مشتری را به پنل کاربری برمی‌گرداند
  requireAdmin() {
    if (!this.isLoggedIn()) {
      const next = encodeURIComponent(window.location.pathname + window.location.hash);
      window.location.href = '/login.html?next=' + next;
      return false;
    }
    if (!this.isAdmin()) {
      window.location.href = '/account/index.html';
      return false;
    }
    return true;
  },

  // نمایش نام کاربر و پنهان کردن بخش‌های مخصوص مدیر
  fillHeader() {
    const user = this.user();
    document.querySelectorAll('[data-auth-name]').forEach(el => {
      el.textContent = user ? user.name : 'مهمان';
    });
    document.querySelectorAll('[data-auth-role]').forEach(el => {
      el.textContent = user ? (user.role === 'admin' ? 'مدیر فروشگاه' : 'مشتری') : '';
    });
    document.querySelectorAll('[data-admin-only]').forEach(el => {
      el.style.display = this.isAdmin() ? '' : 'none';
    });
    document.querySelectorAll('[data-auth-initial]').forEach(el => {
      el.textContent = user && user.name ? user.name.trim().charAt(0) : '؟';
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Auth.fillHeader();
});
