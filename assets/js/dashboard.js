/**
 * فروشگاه مدرن افق - Dashboard Logic (User & Admin Panels)
 * رفع و یکپارچه‌سازی کامل سوئیچ تب‌ها، سایدبار واکنش‌گرا، جزئیات سفارش‌ها و فیلترهای ادمین
 */

window.Dashboard = {
  init() {
    this.setupTabNavigation();
    this.setupMobileSidebar();
    this.setupAdminActions();
    this.setupChartVisualization();
    this.setupOrderDetails();
    this.setupAdminFilters();
    this.setupCategoryManagement();
    this.initTabFromHash();
  },

  // ناوبری هوشمند بین تب‌ها با پشتیبانی از Hash URL
  setupTabNavigation() {
    document.addEventListener('click', (e) => {
      const tabLink = e.target.closest('[data-dash-tab]');
      if (!tabLink) return;
      e.preventDefault();

      const tabTarget = tabLink.getAttribute('data-dash-tab');
      this.switchTab(tabTarget, true);
    });

    // پشتیبانی از دکمه‌های بازگشت/جلو مرورگر بر اساس Hash
    window.addEventListener('hashchange', () => {
      this.initTabFromHash();
    });
  },

  switchTab(tabTarget, updateHash = false) {
    if (!tabTarget) return;

    const tabLink = document.querySelector(`[data-dash-tab="${tabTarget}"]`);
    const activePane = document.getElementById(`dash-${tabTarget}`);

    if (activePane) {
      // غیرفعال کردن تمامی تب‌ها و پنل‌ها
      document.querySelectorAll('[data-dash-tab]').forEach(l => l.classList.remove('active'));
      document.querySelectorAll('.dash-view-pane').forEach(p => p.classList.remove('active'));

      // فعال‌سازی پنل و لینک منتخب
      if (tabLink) tabLink.classList.add('active');
      activePane.classList.add('active');

      // به‌روزرسانی عنوان در تاپ‌بار
      const titleEl = document.getElementById('dash-topbar-title');
      if (titleEl && tabLink) {
        titleEl.textContent = tabLink.textContent.trim();
      }

      if (updateHash) {
        window.history.replaceState(null, '', `#${tabTarget}`);
      }
    }

    // بستن سایدبار موبایل
    this.closeMobileSidebar();
  },

  initTabFromHash() {
    const hash = window.location.hash.replace('#', '').trim();
    if (hash) {
      this.switchTab(hash, false);
    }
  },

  // مدیریت سایدبار موبایل و تبلت با Backdrop
  setupMobileSidebar() {
    const toggleBtn = document.getElementById('dash-sidebar-toggle');
    const sidebar = document.querySelector('.dashboard-sidebar');
    if (!sidebar) return;

    // ایجاد Backdrop در صورت عدم وجود
    let backdrop = document.querySelector('.dashboard-sidebar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'dashboard-sidebar-backdrop';
      document.body.appendChild(backdrop);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = sidebar.classList.toggle('is-open');
        backdrop.classList.toggle('is-open', isOpen);
      });
    }

    backdrop.addEventListener('click', () => {
      this.closeMobileSidebar();
    });
  },

  closeMobileSidebar() {
    const sidebar = document.querySelector('.dashboard-sidebar');
    const backdrop = document.querySelector('.dashboard-sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
  },

  // نمایش مدال کامل جزئیات و فاکتور سفارش
  setupOrderDetails() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view-order]');
      if (!btn) return;
      e.preventDefault();

      const orderId = btn.getAttribute('data-view-order');
      this.showOrderModal(orderId);
    });
  },

  showOrderModal(orderId) {
    const order = (window.MOCK_DATA.orders || []).find(o => o.id === orderId) || {
      id: orderId,
      date: '۱۴۰۳/۰۷/۰۵',
      statusText: 'تحویل داده شده',
      statusClass: 'status-success',
      total: 7000000,
      paymentMethod: 'درگاه آنلاین (سامان)',
      items: [
        { id: 1, name: 'هدفون استودیویی مانیتورینگ افق', price: 4850000, quantity: 1 },
        { id: 2, name: 'آباژور رومیزی سرامیکی کورا', price: 2150000, quantity: 1 }
      ]
    };

    let modal = document.getElementById('order-detail-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'order-detail-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const itemsRows = (order.items || []).map((it, idx) => `
      <tr>
        <td class="font-tabular">${window.toPersianDigits(idx + 1)}</td>
        <td style="font-weight:600;">${it.name}</td>
        <td class="font-tabular">${window.toPersianDigits(it.quantity)}</td>
        <td class="font-tabular">${window.formatPrice(it.price)}</td>
        <td class="font-tabular font-bold">${window.formatPrice(it.price * it.quantity)}</td>
      </tr>
    `).join('');

    modal.innerHTML = `
      <div class="modal-dialog" style="max-width: 640px;">
        <div class="modal-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <h3 class="modal-title">جزئیات و فاکتور سفارش <span class="font-tabular" style="color:var(--color-primary);">${order.id}</span></h3>
          </div>
          <button type="button" class="modal-close" data-dismiss="modal">✕</button>
        </div>
        <div class="modal-body" style="font-size:var(--text-sm);">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; background:var(--color-surface-subtle); padding:14px; border-radius:var(--radius-md); margin-bottom:16px;">
            <div><strong>تاریخ ثبت:</strong> <span class="font-tabular">${order.date}</span></div>
            <div><strong>وضعیت:</strong> <span class="status-badge ${order.statusClass}">${order.statusText}</span></div>
            <div><strong>روش پرداخت:</strong> <span>${order.paymentMethod}</span></div>
            <div><strong>کد پیگیری مرسوله:</strong> <span class="font-tabular">TRK-492817</span></div>
          </div>

          <div style="margin-bottom:12px; font-weight:700;">اقلام خریداری‌شده:</div>
          <div class="table-responsive" style="margin-bottom:16px;">
            <table class="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>شرح کالا</th>
                  <th>تعداد</th>
                  <th>قیمت واحد</th>
                  <th>مجموع</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRows}
              </tbody>
            </table>
          </div>

          <div style="background:var(--color-surface-muted); padding:14px; border-radius:var(--radius-md);">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
              <span>مبلغ کل سفارش:</span>
              <span class="font-tabular font-bold" style="color:var(--color-primary); font-size:var(--text-base);">${window.formatPrice(order.total)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:var(--text-xs); color:var(--color-text-muted);">
              <span>هزینه بسته‌بندی و ارسال:</span>
              <span>رایگان (طرح افق طلایی)</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">🖨 چاپ فاکتور</button>
          <button type="button" class="btn btn-primary btn-sm" data-dismiss="modal">بستن</button>
        </div>
      </div>
    `;

    window.Modal.open('order-detail-modal');
  },

  // فیلترهای جستجو در تب‌های ادمین
  setupAdminFilters() {
    // جستجو در محصولات ادمین
    const prodSearch = document.getElementById('admin-prod-search');
    if (prodSearch) {
      prodSearch.addEventListener('input', () => {
        const q = prodSearch.value.trim().toLowerCase();
        const rows = document.querySelectorAll('#admin-products-table-body tr');
        rows.forEach(row => {
          const text = row.textContent.toLowerCase();
          row.style.display = text.includes(q) ? '' : 'none';
        });
      });
    }

    // جستجو در کاربران ادمین
    const userSearch = document.getElementById('admin-user-search');
    if (userSearch) {
      userSearch.addEventListener('input', () => {
        const q = userSearch.value.trim().toLowerCase();
        const rows = document.querySelectorAll('#admin-users-table-body tr');
        rows.forEach(row => {
          const text = row.textContent.toLowerCase();
          row.style.display = text.includes(q) ? '' : 'none';
        });
      });
    }
  },

  setupAdminActions() {
    // باز کردن مودال افزودن کالا
    document.addEventListener('click', (e) => {
      const addBtn = e.target.closest('#btn-open-add-product');
      if (addBtn) {
        window.Modal.open('modal-add-product');
      }

      // تغییر وضعیت سفارش در ادمین
      const statusSelect = e.target.closest('.admin-order-status-select');
      if (statusSelect) {
        statusSelect.addEventListener('change', () => {
          window.Toast.success('وضعیت سفارش با موفقیت به‌روزرسانی شد');
        });
      }

      // حذف کاربر با تاییدیه مودال
      const delUserBtn = e.target.closest('[data-delete-user]');
      if (delUserBtn) {
        const userName = delUserBtn.getAttribute('data-user-name');
        window.Modal.confirm({
          title: 'حذف کاربر',
          message: `آیا از حذف حساب کاربری «${userName}» اطمینان دارید؟ این عملیات غیرقابل بازگشت است.`,
          onConfirm: () => {
            const row = delUserBtn.closest('tr');
            if (row) row.remove();
            window.Toast.success(`کاربر ${userName} با موفقیت حذف شد`);
          }
        });
      }
    });

    // سابمیت فرم افزودن کالا
    const addProductForm = document.getElementById('form-add-product');
    if (addProductForm) {
      addProductForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('new-prod-title').value;
        const price = document.getElementById('new-prod-price').value;
        const category = document.getElementById('new-prod-category').value;

        // افزودن سطر جدید به جدول کالاها در ادمین
        const tableBody = document.getElementById('admin-products-table-body');
        if (tableBody) {
          const newRow = document.createElement('tr');
          newRow.innerHTML = `
            <td class="font-tabular">#${window.toPersianDigits(Math.floor(100 + Math.random() * 900))}</td>
            <td style="font-weight:600;">${title}</td>
            <td>${category}</td>
            <td class="font-tabular">${window.formatPrice(Number(price))}</td>
            <td><span class="status-badge status-success">موجود (۱۰ عدد)</span></td>
            <td>
              <button type="button" class="btn btn-ghost btn-sm" onclick="this.closest('tr').remove(); window.Toast.info('کالا حذف گردید');">حذف</button>
            </td>
          `;
          tableBody.prepend(newRow);
        }

        window.Modal.close('modal-add-product');
        addProductForm.reset();
        window.Toast.success(`کالای «${title}» با موفقیت افزوده شد`);
      });
    }
  },

  setupChartVisualization() {
    const chartContainer = document.getElementById('admin-sales-chart');
    if (!chartContainer) return;

    chartContainer.innerHTML = `
      <svg viewBox="0 0 700 200" class="svg-chart">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f766e" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#0f766e" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <!-- خطوط راهنما -->
        <line x1="40" y1="30" x2="680" y2="30" stroke="#f0f0f2" stroke-width="1" />
        <line x1="40" y1="80" x2="680" y2="80" stroke="#f0f0f2" stroke-width="1" />
        <line x1="40" y1="130" x2="680" y2="130" stroke="#f0f0f2" stroke-width="1" />
        <line x1="40" y1="180" x2="680" y2="180" stroke="#e4e4e7" stroke-width="1" />

        <!-- نمودار ناحیه‌ای فروش -->
        <polygon points="40,180 80,140 160,110 240,130 320,80 400,95 480,50 560,70 640,35 640,180" fill="url(#chartGradient)" />
        <polyline points="40,180 80,140 160,110 240,130 320,80 400,95 480,50 560,70 640,35" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />

        <!-- نقاط داده -->
        <circle cx="80" cy="140" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="160" cy="110" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="240" cy="130" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="320" cy="80" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="400" cy="95" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="480" cy="50" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="560" cy="70" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />
        <circle cx="640" cy="35" r="4" fill="#ffffff" stroke="#0f766e" stroke-width="2" />

        <!-- برچسب ماه‌ها -->
        <text x="80" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">فروردین</text>
        <text x="160" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">اردیبهشت</text>
        <text x="240" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">خرداد</text>
        <text x="320" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">تیر</text>
        <text x="400" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">مرداد</text>
        <text x="480" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">شهریور</text>
        <text x="560" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">مهر</text>
        <text x="640" y="198" font-size="11" fill="#71717a" text-anchor="middle" font-family="Vazirmatn">آبان</text>
      </svg>
    `;
  },

  // مدیریت کامل دسته‌بندی‌ها (افزودن، ویرایش، حذف و کم/زیاد کردن تعداد)
  async setupCategoryManagement() {
    const tableBody = document.getElementById('admin-categories-table-body');
    if (!tableBody) return;

    const renderCategories = async () => {
      const res = await window.APIService.getCategories();
      const categories = res.data || [];

      // آمار کل دسته‌ها و مجموع کالاها
      const totalCountEl = document.getElementById('admin-cat-total-count');
      const totalProdEl = document.getElementById('admin-cat-total-products');
      if (totalCountEl) totalCountEl.textContent = window.toPersianDigits(categories.length);
      if (totalProdEl) {
        const sum = categories.reduce((acc, c) => acc + (Number(c.count) || 0), 0);
        totalProdEl.textContent = `${window.toPersianDigits(sum)} کالا`;
      }

      // همگام‌سازی دراپ‌داون فرم افزودن کالا
      const prodCatSelect = document.getElementById('new-prod-category');
      if (prodCatSelect) {
        prodCatSelect.innerHTML = categories.map(c => `
          <option value="${c.name}">${c.name}</option>
        `).join('');
      }

      if (categories.length === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="4" style="text-align:center; padding:32px 16px; color:var(--color-text-muted);">
              هیچ دسته‌بندی فعالی یافت نشد. با کلیک روی «ایجاد دسته‌بندی جدید» اولین دسته را اضافه نمایید.
            </td>
          </tr>
        `;
        return;
      }

      tableBody.innerHTML = categories.map(c => `
        <tr data-cat-row="${c.id}">
          <td>
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="font-size:18px; width:34px; height:34px; border-radius:var(--radius-sm); background:var(--color-surface-subtle); display:inline-flex; align-items:center; justify-content:center;">
                ${this.getCategoryIcon(c.icon)}
              </span>
              <div>
                <strong style="color:var(--color-text-main); font-size:var(--text-sm); display:block;">${c.name}</strong>
              </div>
            </div>
          </td>
          <td class="font-tabular font-mono" style="color:var(--color-text-muted); font-size:var(--text-xs); direction:ltr; text-align:right;">
            <code>${c.slug || ''}</code>
          </td>
          <td>
            <div class="qty-stepper" style="width:fit-content;">
              <button type="button" class="qty-btn" data-cat-decrement="${c.id}" title="کم کردن ۱ محصول از این دسته">−</button>
              <span class="qty-input font-tabular font-bold" style="display:inline-flex; align-items:center; justify-content:center; min-width:48px;" id="cat-count-display-${c.id}">${window.toPersianDigits(c.count)}</span>
              <button type="button" class="qty-btn" data-cat-increment="${c.id}" title="زیاد کردن ۱ محصول در این دسته">+</button>
            </div>
          </td>
          <td style="text-align:left;">
            <div style="display:inline-flex; gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" data-cat-edit="${c.id}">ویرایش</button>
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-danger);" data-cat-delete="${c.id}">حذف دسته</button>
            </div>
          </td>
        </tr>
      `).join('');
    };

    await renderCategories();

    // گوش دادن به رویداد به‌روزرسانی دسته‌بندی‌ها
    window.addEventListener('categories:updated', () => {
      renderCategories();
    });

    // مدیریت تعاملات کلیک (افزایش، کاهش، حذف، ویرایش)
    document.addEventListener('click', async (e) => {
      // ۱. زیاد کردن تعداد محصول (+)
      const incBtn = e.target.closest('[data-cat-increment]');
      if (incBtn) {
        const catId = incBtn.getAttribute('data-cat-increment');
        const res = await window.APIService.adjustCategoryCount(catId, 1);
        if (res.success) {
          const displayEl = document.getElementById(`cat-count-display-${catId}`);
          if (displayEl) displayEl.textContent = window.toPersianDigits(res.data.count);
          window.Toast.success(`تعداد کالاهای «${res.data.name}» افزایش یافت: ${window.toPersianDigits(res.data.count)}`);
          renderCategories();
        }
        return;
      }

      // ۲. کم کردن تعداد محصول (-)
      const decBtn = e.target.closest('[data-cat-decrement]');
      if (decBtn) {
        const catId = decBtn.getAttribute('data-cat-decrement');
        const res = await window.APIService.adjustCategoryCount(catId, -1);
        if (res.success) {
          const displayEl = document.getElementById(`cat-count-display-${catId}`);
          if (displayEl) displayEl.textContent = window.toPersianDigits(res.data.count);
          window.Toast.info(`تعداد کالاهای «${res.data.name}» کاهش یافت: ${window.toPersianDigits(res.data.count)}`);
          renderCategories();
        }
        return;
      }

      // ۳. کم کردن یا حذف کامل دسته‌بندی
      const delBtn = e.target.closest('[data-cat-delete]');
      if (delBtn) {
        const catId = delBtn.getAttribute('data-cat-delete');
        const catsRes = await window.APIService.getCategories();
        const target = (catsRes.data || []).find(c => c.id == catId);
        const name = target ? target.name : 'این دسته‌بندی';

        window.Modal.confirm({
          title: 'حذف دسته‌بندی',
          message: `آیا از حذف دسته‌بندی «${name}» اطمینان دارید؟`,
          onConfirm: async () => {
            const delRes = await window.APIService.deleteCategory(catId);
            if (delRes.success) {
              window.Toast.success(delRes.message);
              renderCategories();
            }
          }
        });
        return;
      }

      // ۴. باز کردن مدال برای ایجاد دسته‌بندی جدید
      const openAddBtn = e.target.closest('#btn-open-add-category');
      if (openAddBtn) {
        document.getElementById('cat-editor-title').textContent = 'افزودن دسته‌بندی جدید';
        document.getElementById('cat-editor-mode').value = 'add';
        document.getElementById('cat-editor-id').value = '';
        document.getElementById('cat-editor-name').value = '';
        document.getElementById('cat-editor-slug').value = '';
        document.getElementById('cat-editor-count').value = '0';
        document.getElementById('cat-editor-icon').value = 'tag';
        document.getElementById('cat-editor-submit-btn').textContent = 'ثبت دسته‌بندی';
        window.Modal.open('modal-category-editor');
        return;
      }

      // ۵. باز کردن مدال برای ویرایش دسته‌بندی
      const editBtn = e.target.closest('[data-cat-edit]');
      if (editBtn) {
        const catId = editBtn.getAttribute('data-cat-edit');
        const catsRes = await window.APIService.getCategories();
        const target = (catsRes.data || []).find(c => c.id == catId);
        if (target) {
          document.getElementById('cat-editor-title').textContent = `ویرایش دسته‌بندی «${target.name}»`;
          document.getElementById('cat-editor-mode').value = 'edit';
          document.getElementById('cat-editor-id').value = target.id;
          document.getElementById('cat-editor-name').value = target.name;
          document.getElementById('cat-editor-slug').value = target.slug || '';
          document.getElementById('cat-editor-count').value = target.count || 0;
          document.getElementById('cat-editor-icon').value = target.icon || 'tag';
          document.getElementById('cat-editor-submit-btn').textContent = 'ذخیره تغییرات';
          window.Modal.open('modal-category-editor');
        }
        return;
      }
    });

    // ۶. ارسال فرم افزودن/ویرایش دسته‌بندی
    const catForm = document.getElementById('form-category-editor');
    if (catForm && !catForm.dataset.bound) {
      catForm.dataset.bound = 'true';
      catForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const mode = document.getElementById('cat-editor-mode').value;
        const catId = document.getElementById('cat-editor-id').value;
        const name = document.getElementById('cat-editor-name').value;
        const slug = document.getElementById('cat-editor-slug').value;
        const count = parseInt(document.getElementById('cat-editor-count').value, 10) || 0;
        const icon = document.getElementById('cat-editor-icon').value;

        if (mode === 'add') {
          const res = await window.APIService.addCategory({ name, slug, count, icon });
          if (res.success) {
            window.Toast.success(res.message);
          }
        } else {
          const res = await window.APIService.updateCategory(catId, { name, slug, count, icon });
          if (res.success) {
            window.Toast.success(res.message);
          }
        }

        window.Modal.close('modal-category-editor');
        renderCategories();
      });
    }

    // ۷. فیلتر زنده جستجو در دسته‌بندی‌ها
    const catSearch = document.getElementById('admin-cat-search');
    if (catSearch) {
      catSearch.addEventListener('input', () => {
        const q = catSearch.value.trim().toLowerCase();
        const rows = tableBody.querySelectorAll('tr[data-cat-row]');
        rows.forEach(row => {
          const text = row.textContent.toLowerCase();
          row.style.display = text.includes(q) ? '' : 'none';
        });
      });
    }
  },

  getCategoryIcon(icon) {
    const icons = {
      sun: '💡',
      headphones: '🎧',
      keyboard: '⌨️',
      book: '📖',
      coffee: '☕',
      box: '📦',
      star: '⭐',
      tag: '🏷️'
    };
    return icons[icon] || '🏷️';
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Dashboard.init();
});
