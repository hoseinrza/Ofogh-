/**
 * فروشگاه مدرن افق - Admin Panel
 * آمار، محصولات، سفارش‌ها، کاربران و تنظیمات از بک‌اند
 */

(function () {
  const fa = (value) => window.toPersianDigits(value);
  const money = (value) => window.formatPrice(value);

  const roleLabels = { admin: 'مدیر', customer: 'مشتری' };

  const statusMeta = {
    processing: { text: 'در حال پردازش', className: 'status-warning' },
    shipped: { text: 'ارسال شده', className: 'status-info' },
    delivered: { text: 'تحویل شده', className: 'status-success' },
    cancelled: { text: 'لغو شده', className: 'status-danger' }
  };

  function statusOf(status) {
    return statusMeta[status] || { text: status || '-', className: 'status-info' };
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('fa-IR');
  }

  window.Admin = {
    users: [],
    products: [],
    editingProductId: null,

    async init() {
      if (!window.Auth.requireAdmin()) return;

      const me = await window.Auth.refresh();
      if (!me.success && me.status === 401) {
        window.location.href = '/login.html';
        return;
      }

      if (!window.Auth.isAdmin()) {
        window.location.href = '/account/index.html';
        return;
      }

      this.addLogoutButton();
      this.bindProductForm();
      this.bindSettings();

      await Promise.all([
        this.loadStats(),
        this.loadProducts(),
        this.loadOrders(),
        this.loadUsers()
      ]);

      await this.loadSettings();
    },

    addLogoutButton() {
      const topbar = document.querySelector('.dashboard-topbar');
      if (!topbar || document.getElementById('admin-logout')) return;

      const bar = topbar.querySelector('div:last-child');
      if (!bar) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'admin-logout';
      btn.className = 'btn btn-ghost btn-sm';
      btn.style.cssText = 'color:var(--color-danger); font-size:12px;';
      btn.textContent = 'خروج';
      btn.addEventListener('click', () => window.Auth.logout());

      bar.appendChild(btn);
    },

    async loadStats() {
      const res = await window.APIService._request('/stats');
      if (!res.success || !res.data) return;

      const kpis = document.querySelectorAll('#dash-admin-overview .kpi-value');
      if (kpis.length >= 4) {
        kpis[0].textContent = money(res.data.revenue);
        kpis[1].textContent = fa(res.data.orders) + ' سفارش';
        kpis[2].textContent = fa(res.data.users || 0) + ' نفر';
        kpis[3].textContent = fa(res.data.lowStock) + ' کالا';
      }

      if (Array.isArray(res.data.monthly)) {
        window.OFOGH_MONTHLY = res.data.monthly;

        if (window.SalesChartD3) {
          window.SalesChartD3.init('admin-sales-chart');
        }
      }
    },

    async loadProducts() {
      const body = document.getElementById('admin-products-table-body');
      if (!body) return;

      const res = await window.APIService.getProducts();
      this.products = res.data || [];

      body.innerHTML = this.products.map(product => `
        <tr>
          <td class="font-tabular">#${fa(product.id)}</td>
          <td style="font-weight:600;">${product.name}</td>
          <td>${product.categoryName || '-'}</td>
          <td class="font-tabular">${money(product.price)}</td>
          <td>
            <span class="status-badge ${product.stock > 0 ? 'status-success' : 'status-danger'}">
              ${product.stock > 0 ? `موجود (${fa(product.stock)})` : 'ناموجود'}
            </span>
          </td>
          <td>
            <div style="display:inline-flex; gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" onclick="window.Admin.editProduct(${product.id})">ویرایش</button>
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-danger);" onclick="window.Admin.deleteProduct(${product.id})">حذف</button>
            </div>
          </td>
        </tr>
      `).join('');

      await this.fillCategorySelect();
    },

    async fillCategorySelect() {
      const select = document.getElementById('new-prod-category');
      if (!select) return;

      const res = await window.APIService.getCategories();
      const categories = res.data || [];

      select.innerHTML = categories.map(category => `
        <option value="${category.id}">${category.name}</option>
      `).join('');
    },

    editProduct(id) {
      const product = this.products.find(item => Number(item.id) === Number(id));
      if (!product) return;

      this.editingProductId = product.id;

      const title = document.querySelector('#modal-add-product .modal-title');
      if (title) title.textContent = 'ویرایش محصول';

      const name = document.getElementById('new-prod-title');
      const slug = document.getElementById('new-prod-slug');
      const category = document.getElementById('new-prod-category');
      const price = document.getElementById('new-prod-price');
      const stock = document.getElementById('new-prod-stock');
      const image = document.getElementById('new-prod-image');

      if (name) name.value = product.name || '';
      if (slug) slug.value = product.slug || '';
      if (price) price.value = product.price || 0;
      if (stock) stock.value = product.stock || 0;
      if (image) image.value = product.image || '';
      if (category) category.value = String(product.categoryId);

      window.Modal.open('modal-add-product');
    },

    deleteProduct(id) {
      const product = this.products.find(item => Number(item.id) === Number(id));
      const name = product ? product.name : 'این کالا';

      window.Modal.confirm({
        title: 'حذف محصول',
        message: `آیا از حذف «${name}» اطمینان دارید؟`,
        onConfirm: async () => {
          const res = await window.APIService.deleteProduct(id);

          if (res.success) {
            window.Toast.success('محصول حذف شد.');
            window.APIService._catalog = null;
            this.loadProducts();
          } else {
            window.Toast.error(res.message || 'حذف محصول انجام نشد.');
          }
        }
      });
    },

    bindProductForm() {
      const form = document.getElementById('form-add-product');
      if (!form) return;

      const addButton = document.getElementById('btn-open-add-product');
      if (addButton && !addButton.dataset.bound) {
        addButton.dataset.bound = 'true';
        addButton.addEventListener('click', () => {
          this.editingProductId = null;
          form.reset();

          const title = document.querySelector('#modal-add-product .modal-title');
          if (title) title.textContent = 'افزودن محصول جدید به فروشگاه';
        });
      }

      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const name = document.getElementById('new-prod-title').value.trim();
        const slugInput = document.getElementById('new-prod-slug');
        const category = document.getElementById('new-prod-category').value;
        const price = parseInt(document.getElementById('new-prod-price').value, 10) || 0;
        const stockInput = document.getElementById('new-prod-stock');
        const imageInput = document.getElementById('new-prod-image');

        const slug = (slugInput && slugInput.value.trim()
          ? slugInput.value.trim()
          : 'product-' + Date.now()).toLowerCase();

        const payload = {
          name,
          slug,
          category_id: parseInt(category, 10),
          price,
          stock: stockInput ? parseInt(stockInput.value, 10) || 0 : 0
        };

        if (imageInput && imageInput.value.trim()) payload.image = imageInput.value.trim();

        const btn = form.querySelector('[type="submit"]');
        if (btn) btn.classList.add('is-loading');

        const res = this.editingProductId
          ? await window.APIService.updateProduct(this.editingProductId, payload)
          : await window.APIService.createProduct(payload);

        if (btn) btn.classList.remove('is-loading');

        if (res.success) {
          window.Toast.success(res.message || 'محصول ذخیره شد.');
          window.Modal.close('modal-add-product');
          window.APIService._catalog = null;
          this.editingProductId = null;
          form.reset();
          this.loadProducts();
        } else {
          window.Toast.error(res.message || 'ذخیره محصول انجام نشد.');
        }
      });
    },

    async loadOrders() {
      const body = document.querySelector('#dash-admin-orders tbody');
      if (!body) return;

      const res = await window.APIService.getOrders();
      const orders = res.data || [];

      body.innerHTML = orders.length === 0
        ? `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--color-text-muted);">سفارشی ثبت نشده است.</td></tr>`
        : orders.map(order => {
          const status = statusOf(order.status);
          return `
            <tr data-order-row="${order.id}">
              <td class="font-tabular font-bold">${order.id}</td>
              <td>${order.customerName || '-'}</td>
              <td class="font-tabular">${formatDate(order.createdAt)}</td>
              <td class="font-tabular">${money(order.total)}</td>
              <td>
                <select class="form-select order-status-select" data-order-status="${order.id}" style="padding:4px 28px 4px 8px; font-size:12px; height:32px;">
                  <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>در حال پردازش</option>
                  <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>ارسال شده</option>
                  <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>تحویل شده</option>
                  <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>لغو شده</option>
                </select>
              </td>
              <td>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">فاکتور</button>
              </td>
            </tr>
          `;
        }).join('');

      body.querySelectorAll('[data-order-status]').forEach(select => {
        select.addEventListener('change', async () => {
          const orderId = select.getAttribute('data-order-status');
          const status = select.value;
          const res = await window.APIService.updateOrderStatus(orderId, status);

          if (res.success) {
            window.Toast.success(`وضعیت ${orderId} به «${statusOf(status).text}» تغییر کرد.`);
            this.loadStats();
          } else {
            window.Toast.error(res.message || 'تغییر وضعیت انجام نشد.');
          }
        });
      });
    },

    async loadUsers() {
      const body = document.getElementById('admin-users-table-body');
      if (!body) return;

      const res = await window.APIService.getUsers();
      this.users = res.data || [];

      if (!res.success) {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--color-danger);">${res.message || 'دریافت کاربران انجام نشد.'}</td></tr>`;
        return;
      }

      body.innerHTML = this.users.map(user => `
        <tr data-user-row="${user.id}">
          <td style="font-weight:600;">${user.name}</td>
          <td class="font-tabular">${user.email}</td>
          <td>
            <select class="form-select" data-user-role="${user.id}" style="padding:4px 28px 4px 8px; font-size:12px; height:32px;">
              <option value="customer" ${user.role === 'customer' ? 'selected' : ''}>مشتری</option>
              <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>مدیر</option>
            </select>
          </td>
          <td><span class="status-badge status-success">فعال</span></td>
          <td class="font-tabular">${formatDate(user.createdAt)}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-danger);" data-user-delete="${user.id}" data-user-name="${user.name}">حذف</button>
          </td>
        </tr>
      `).join('');

      body.querySelectorAll('[data-user-role]').forEach(select => {
        select.addEventListener('change', async () => {
          const id = select.getAttribute('data-user-role');
          const role = select.value;
          const update = await window.APIService.updateUser(id, { role });

          if (update.success) {
            window.Toast.success(`نقش کاربر به «${roleLabels[role]}» تغییر کرد.`);
            const local = this.users.find(user => String(user.id) === String(id));
            if (local) local.role = role;
          } else {
            window.Toast.error(update.message || 'تغییر نقش انجام نشد.');
          }
        });
      });

      body.querySelectorAll('[data-user-delete]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-user-delete');
          const name = btn.getAttribute('data-user-name');

          window.Modal.confirm({
            title: 'حذف کاربر',
            message: `آیا از حذف حساب «${name}» اطمینان دارید؟ این عملیات برگشت‌پذیر نیست.`,
            onConfirm: async () => {
              const res = await window.APIService.deleteUser(id);
              if (res.success) {
                window.Toast.success('کاربر حذف شد.');
                this.loadUsers();
              } else {
                window.Toast.error(res.message || 'حذف کاربر انجام نشد.');
              }
            }
          });
        });
      });
    },

    async loadSettings() {
      const form = document.getElementById('form-settings');
      if (!form) return;

      const res = await window.APIService.getSettings();
      if (!res.success || !res.data) return;

      const name = document.getElementById('setting-store-name');
      const freeFrom = document.getElementById('setting-free-shipping');
      const cost = document.getElementById('setting-shipping-cost');
      const email = document.getElementById('setting-orders-email');

      if (name) name.value = res.data.storeName || '';
      if (freeFrom) freeFrom.value = res.data.freeShippingFrom || 0;
      if (cost) cost.value = res.data.shippingCost || 0;
      if (email) email.value = res.data.ordersEmail || '';
    },

    bindSettings() {
      const form = document.getElementById('form-settings');
      if (!form) return;

      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const payload = {
          store_name: document.getElementById('setting-store-name').value.trim(),
          free_shipping_from: parseInt(document.getElementById('setting-free-shipping').value, 10) || 0,
          shipping_cost: parseInt(document.getElementById('setting-shipping-cost').value, 10) || 0,
          orders_email: document.getElementById('setting-orders-email').value.trim()
        };

        const btn = form.querySelector('[type="submit"]');
        if (btn) btn.classList.add('is-loading');

        const res = await window.APIService.saveSettings(payload);

        if (btn) btn.classList.remove('is-loading');

        if (res.success) {
          window.Toast.success(res.message || 'تنظیمات ذخیره شد.');
          if (window.Cart) window.Cart._rules = null;
        } else {
          window.Toast.error(res.message || 'ذخیره تنظیمات انجام نشد.');
        }
      });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.Admin.init();
  });
})();
