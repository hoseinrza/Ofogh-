/**
 * فروشگاه مدرن افق - Product Catalog Filtering & Sorting
 */

window.CatalogFilters = {
  currentParams: {
    category: 'all',
    search: '',
    minPrice: 0,
    maxPrice: 10000000,
    inStockOnly: false,
    sort: 'default',
    page: 1,
    perPage: 6
  },

  init() {
    this.readUrlParams();
    this.setupListeners();
    this.applyFilters();
  },

  readUrlParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('category')) this.currentParams.category = params.get('category');
    if (params.get('search')) this.currentParams.search = params.get('search');
    if (params.get('sort')) this.currentParams.sort = params.get('sort');
  },

  setupListeners() {
    // دسته‌بندی‌ها
    const catRadios = document.querySelectorAll('input[name="filter-category"]');
    catRadios.forEach(radio => {
      if (radio.value === this.currentParams.category) radio.checked = true;
      radio.addEventListener('change', () => {
        this.currentParams.category = radio.value;
        this.currentParams.page = 1;
        this.applyFilters();
      });
    });

    // سوییچ موجودی
    const stockCheck = document.getElementById('filter-instock');
    if (stockCheck) {
      stockCheck.addEventListener('change', () => {
        this.currentParams.inStockOnly = stockCheck.checked;
        this.currentParams.page = 1;
        this.applyFilters();
      });
    }

    // مرتب‌سازی
    const sortButtons = document.querySelectorAll('.sort-btn');
    sortButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        sortButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentParams.sort = btn.getAttribute('data-sort');
        this.applyFilters();
      });
    });

    // جستجو در کاتالوگ
    const searchInput = document.getElementById('catalog-search-input');
    if (searchInput) {
      if (this.currentParams.search) searchInput.value = this.currentParams.search;
      searchInput.addEventListener('input', () => {
        this.currentParams.search = searchInput.value;
        this.currentParams.page = 1;
        this.applyFilters();
      });
    }

    // اسلایدر قیمت
    const priceRange = document.getElementById('filter-price-range');
    const priceDisplay = document.getElementById('filter-price-display');
    if (priceRange && priceDisplay) {
      priceRange.addEventListener('input', () => {
        this.currentParams.maxPrice = Number(priceRange.value);
        priceDisplay.textContent = `تا ${window.toPersianDigits(Number(priceRange.value).toLocaleString())} تومان`;
      });
      priceRange.addEventListener('change', () => {
        this.currentParams.page = 1;
        this.applyFilters();
      });
    }

    // بازنشانی فیلترها
    document.addEventListener('click', (e) => {
      if (e.target.closest('#reset-filters-btn')) {
        this.currentParams = {
          category: 'all',
          search: '',
          minPrice: 0,
          maxPrice: 10000000,
          inStockOnly: false,
          sort: 'default',
          page: 1,
          perPage: 6
        };
        catRadios.forEach(r => r.checked = r.value === 'all');
        if (stockCheck) stockCheck.checked = false;
        if (searchInput) searchInput.value = '';
        if (priceRange) priceRange.value = 10000000;
        this.applyFilters();
      }
    });
  },

  async applyFilters() {
    const grid = document.getElementById('catalog-products-grid');
    const countEl = document.getElementById('catalog-total-count');
    if (!grid) return;

    // حالت اسکلتون بارگذاری
    grid.innerHTML = Array(4).fill(0).map(() => `
      <div class="product-card skeleton">
        <div class="skeleton-img"></div>
        <div style="padding:16px;">
          <div class="skeleton-text" style="width:60%;"></div>
          <div class="skeleton-text" style="width:90%;"></div>
          <div class="skeleton-text" style="width:40%;"></div>
        </div>
      </div>
    `).join('');

    const res = await window.APIService.getProducts(this.currentParams);
    const items = res.data || [];
    const total = items.length;

    if (countEl) countEl.textContent = `${window.toPersianDigits(total)} کالا`;

    if (total === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <h4 class="empty-title">کالایی با این مشخصات یافت نشد</h4>
          <p class="empty-desc">می‌توانید فیلترها را حذف کنید یا عبارت دیگری را جستجو نمایید.</p>
          <button type="button" class="btn btn-outline btn-sm" id="reset-filters-btn">حذف فیلترها</button>
        </div>
      `;
      this.renderPagination(0);
      return;
    }

    // صفحه‌بندی
    const start = (this.currentParams.page - 1) * this.currentParams.perPage;
    const pagedItems = items.slice(start, start + this.currentParams.perPage);

    grid.innerHTML = pagedItems.map(p => window.Products.renderCard(p)).join('');
    this.renderPagination(total);
  },

  renderPagination(total) {
    const container = document.getElementById('catalog-pagination');
    if (!container) return;

    const totalPages = Math.ceil(total / this.currentParams.perPage);
    if (totalPages <= 1) {
      container.innerHTML = '';
      return;
    }

    let html = '';
    // دکمه قبلی
    html += `
      <button type="button" class="page-btn" ${this.currentParams.page === 1 ? 'disabled' : ''} onclick="window.CatalogFilters.goToPage(${this.currentParams.page - 1})">
        قبلی
      </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button type="button" class="page-btn ${this.currentParams.page === i ? 'active' : ''}" onclick="window.CatalogFilters.goToPage(${i})">
          ${window.toPersianDigits(i)}
        </button>
      `;
    }

    // دکمه بعدی
    html += `
      <button type="button" class="page-btn" ${this.currentParams.page === totalPages ? 'disabled' : ''} onclick="window.CatalogFilters.goToPage(${this.currentParams.page + 1})">
        بعدی
      </button>
    `;

    container.innerHTML = html;
  },

  goToPage(page) {
    this.currentParams.page = page;
    this.applyFilters();
    window.scrollTo({ top: 350, behavior: 'smooth' });
  }
};
