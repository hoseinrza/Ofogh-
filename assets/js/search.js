/**
 * فروشگاه مدرن افق - Dynamic Search Suggestions
 * این ماژول پیشنهادات جستجوی زنده (Live Search Suggestions) را هنگام تایپ کاربر
 * دریافت کرده و همراه با عکس، عنوان متمایز، دسته‌بندی و قیمت نمایش می‌دهد.
 */

window.SearchSuggestions = {
  activeDropdown: null,
  selectedIndex: -1,
  debounceTimer: null,

  init() {
    this.attachToInputs();
    this.setupGlobalListeners();
  },

  // یافتن خودکار تمامی فیلدهای جستجو در صفحات سایت
  attachToInputs() {
    const selectors = [
      'input[name="search"]',
      '#search-page-input',
      '.hero-search-input',
      '#catalog-search-input',
      '[data-search-suggestions]'
    ];

    const inputs = document.querySelectorAll(selectors.join(', '));
    inputs.forEach(input => {
      this.attach(input);
    });
  },

  // اتصال قابلیت به یک فیلد ورودی مشخص
  attach(input) {
    if (!input || input.dataset.hasSearchSuggestions) return;
    input.dataset.hasSearchSuggestions = 'true';
    input.setAttribute('autocomplete', 'off');

    // اطمینان از قرارگیری در کانتینر دارای position: relative
    const parent = input.closest('form') || input.parentElement;
    if (parent) {
      parent.classList.add('search-wrapper-relative');
    }

    // ایجاد المان دراپ‌داون اختصاصی
    const dropdown = document.createElement('div');
    dropdown.className = 'search-suggestions-dropdown';
    parent.appendChild(dropdown);

    // ۱. رویداد تایپ (Input با Debounce)
    input.addEventListener('input', () => {
      const query = input.value.trim();
      clearTimeout(this.debounceTimer);

      if (!query) {
        this.closeDropdown(dropdown);
        return;
      }

      // نمایش وضعیت در حال بارگذاری
      this.showLoading(dropdown, query);

      this.debounceTimer = setTimeout(async () => {
        await this.fetchAndRender(input, dropdown, query);
      }, 200);
    });

    // ۲. رویداد فوکوس (اگر متنی وجود دارد مجدداً نمایش داده شود)
    input.addEventListener('focus', () => {
      const query = input.value.trim();
      if (query && dropdown.innerHTML.trim()) {
        dropdown.classList.add('is-open');
        this.activeDropdown = dropdown;
      }
    });

    // ۳. ناوبری با کیبورد (ArrowDown, ArrowUp, Enter, Escape)
    input.addEventListener('keydown', (e) => {
      if (!dropdown.classList.contains('is-open')) return;

      const items = dropdown.querySelectorAll('.search-suggestion-item');
      if (!items.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.selectedIndex = (this.selectedIndex + 1) % items.length;
        this.updateSelection(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.selectedIndex = (this.selectedIndex - 1 + items.length) % items.length;
        this.updateSelection(items);
      } else if (e.key === 'Enter') {
        if (this.selectedIndex >= 0 && items[this.selectedIndex]) {
          e.preventDefault();
          items[this.selectedIndex].click();
        }
      } else if (e.key === 'Escape') {
        this.closeDropdown(dropdown);
      }
    });
  },

  // واکشی داده‌ها از APIService و رندر نتایج
  async fetchAndRender(input, dropdown, query) {
    try {
      const res = await window.APIService.getProducts({ search: query });
      const products = res.data || [];
      this.selectedIndex = -1;

      if (!products.length) {
        dropdown.innerHTML = `
          <div class="search-suggestions-empty">
            <span>🔍 موردی برای <strong>«${this.escapeHtml(query)}»</strong> یافت نشد.</span>
          </div>
        `;
        dropdown.classList.add('is-open');
        this.activeDropdown = dropdown;
        return;
      }

      // نمایش حداکثر ۵ نتیجه برتر در دراپ‌داون
      const topMatches = products.slice(0, 5);

      const itemsHtml = topMatches.map((p, index) => {
        const highlightedTitle = this.highlightMatch(p.name, query);
        const priceFormatted = window.formatPrice ? window.formatPrice(p.price) : `${p.price} تومان`;

        return `
          <li role="option">
            <a href="/product.html?id=${p.id}" class="search-suggestion-item" data-index="${index}">
              <img src="${p.image}" alt="${this.escapeHtml(p.name)}" class="search-suggestion-thumb" onerror="this.src='/assets/images/product_minimal_headphones_1790508999251.jpg'">
              <div class="search-suggestion-content">
                <div class="search-suggestion-title">${highlightedTitle}</div>
                <div class="search-suggestion-meta">
                  <span>${p.categoryName || 'محصولات'}</span>
                  <span>·</span>
                  <span>${p.stock > 0 ? 'موجود' : 'ناموجود'}</span>
                </div>
              </div>
              <div class="search-suggestion-price font-tabular">
                ${priceFormatted}
              </div>
            </a>
          </li>
        `;
      }).join('');

      dropdown.innerHTML = `
        <div class="search-suggestions-header">
          <span>کالاهای پیشنهادی</span>
          <span>${window.toPersianDigits(products.length)} نتیجه</span>
        </div>
        <ul class="search-suggestions-list" role="listbox">
          ${itemsHtml}
        </ul>
        <div class="search-suggestions-footer">
          <a href="/search.html?search=${encodeURIComponent(query)}">
            مشاهده همه نتایج برای «${this.escapeHtml(query)}» ←
          </a>
        </div>
      `;

      dropdown.classList.add('is-open');
      this.activeDropdown = dropdown;

    } catch (err) {
      console.error('Error fetching search suggestions:', err);
      this.closeDropdown(dropdown);
    }
  },

  // نمایش وضعیت لودینگ اولیه
  showLoading(dropdown, query) {
    dropdown.innerHTML = `
      <div class="search-suggestions-loading">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 0.8s linear infinite;"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        <span>در حال جستجوی «${this.escapeHtml(query)}»...</span>
      </div>
    `;
    dropdown.classList.add('is-open');
    this.activeDropdown = dropdown;
  },

  // برجسته‌سازی کلمه جستجوشده در عنوان
  highlightMatch(text, query) {
    if (!query) return this.escapeHtml(text);
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return this.escapeHtml(text).replace(regex, '<mark class="search-highlight">$1</mark>');
  },

  // به‌روزرسانی انتخاب با کلیدهای جهتی کیبورد
  updateSelection(items) {
    items.forEach((item, idx) => {
      if (idx === this.selectedIndex) {
        item.classList.add('is-selected');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('is-selected');
      }
    });
  },

  // بستن منو
  closeDropdown(dropdown) {
    if (!dropdown) return;
    dropdown.classList.remove('is-open');
    this.selectedIndex = -1;
    if (this.activeDropdown === dropdown) {
      this.activeDropdown = null;
    }
  },

  // رویدادهای سراسری (بستن با کلیک بیرون)
  setupGlobalListeners() {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper-relative') && !e.target.closest('.search-suggestions-dropdown')) {
        document.querySelectorAll('.search-suggestions-dropdown.is-open').forEach(dd => {
          this.closeDropdown(dd);
        });
      }
    });
  },

  escapeHtml(str) {
    if (!str) return '';
    return str.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};

// راه‌اندازی خودکار هنگام لود شدن DOM
document.addEventListener('DOMContentLoaded', () => {
  window.SearchSuggestions.init();
});
