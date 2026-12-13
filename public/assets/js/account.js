/**
 * فروشگاه مدرن افق - Customer Account Page
 * پروفایل، سفارش‌ها و تغییر رمز از بک‌اند
 */

(function () {
  const fa = (value) => window.toPersianDigits(value);
  const money = (value) => window.formatPrice(value);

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

  window.Account = {
    orders: [],

    async init() {
      if (!window.Auth.requireLogin()) return;

      const me = await window.Auth.refresh();
      if (!me.success && me.status === 401) {
        window.location.href = '/login.html';
        return;
      }

      this.fillProfile();

      const ordersRes = await window.APIService.getOrders();
      this.orders = ordersRes.data || [];
      this.renderOrders();
      this.renderNotifications();
      this.renderTimeline();
      await this.loadFavorites();

      this.bindProfileForm();
      this.bindPasswordForm();

      const logout = document.getElementById('btn-logout');
      if (logout) {
        logout.addEventListener('click', (event) => {
          event.preventDefault();
          window.Auth.logout();
        });
      }
    },

    fillProfile() {
      const user = window.Auth.user();
      if (!user) return;

      document.querySelectorAll('[data-auth-name]').forEach(el => { el.textContent = user.name || ''; });
      document.querySelectorAll('[data-auth-phone]').forEach(el => {
        el.textContent = user.phone ? fa(user.phone) : '';
      });

      const form = document.getElementById('form-profile');
      if (!form) return;

      const name = form.querySelector('[name="name"]');
      const phone = form.querySelector('[name="phone"]');
      const email = form.querySelector('[name="email"]');
      const address = form.querySelector('[name="address"]');

      if (name) name.value = user.name || '';
      if (phone) phone.value = user.phone || '';
      if (email) email.value = user.email || '';
      if (address) address.value = localStorage.getItem('ofogh_address') || '';
    },

    bindProfileForm() {
      const form = document.getElementById('form-profile');
      if (!form) return;

      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const payload = {
          name: form.querySelector('[name="name"]').value.trim(),
          phone: form.querySelector('[name="phone"]').value.trim(),
          email: form.querySelector('[name="email"]').value.trim()
        };

        const address = form.querySelector('[name="address"]');
        if (address) localStorage.setItem('ofogh_address', address.value.trim());

        const btn = form.querySelector('[type="submit"]');
        if (btn) btn.classList.add('is-loading');

        const res = await window.APIService.updateProfile(payload);

        if (btn) btn.classList.remove('is-loading');

        if (res.success) {
          window.Auth.setUser(res.data);
          this.fillProfile();
          window.Toast.success(res.message || 'اطلاعات ذخیره شد.');
        } else {
          window.Toast.error(res.message || 'ذخیره اطلاعات انجام نشد.');
        }
      });
    },

    bindPasswordForm() {
      const form = document.getElementById('form-password');
      if (!form) return;

      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const inputs = form.querySelectorAll('input[type="password"]');
        const current = inputs[0] ? inputs[0].value : '';
        const next = inputs[1] ? inputs[1].value : '';
        const confirm = inputs[2] ? inputs[2].value : '';

        if (next.length < 6) {
          window.Toast.warning('رمز جدید باید حداقل ۶ کاراکتر باشد.');
          return;
        }

        if (next !== confirm) {
          window.Toast.error('تکرار رمز جدید یکسان نیست.');
          return;
        }

        const btn = form.querySelector('[type="submit"]');
        if (btn) btn.classList.add('is-loading');

        const res = await window.APIService.changePassword(current, next);

        if (btn) btn.classList.remove('is-loading');

        if (res.success) {
          form.reset();
          window.Toast.success(res.message || 'رمز عبور تغییر کرد.');
        } else {
          window.Toast.error(res.message || 'تغییر رمز انجام نشد.');
        }
      });
    },

    renderOrders() {
      const orders = this.orders;
      const overviewBody = document.getElementById('user-orders-table-body');
      const allBody = document.getElementById('user-all-orders-tbody');

      if (overviewBody) {
        overviewBody.innerHTML = orders.length === 0
          ? `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--color-text-muted);">هنوز سفارشی ثبت نکرده‌اید.</td></tr>`
          : orders.map(order => {
            const status = statusOf(order.status);
            return `
              <tr>
                <td class="font-tabular font-bold" style="color:var(--color-primary);">${order.id}</td>
                <td class="font-tabular">${formatDate(order.createdAt)}</td>
                <td class="font-tabular">${fa(order.itemsCount || 0)} کالا</td>
                <td class="font-tabular">${money(order.total)}</td>
                <td><span class="status-badge ${status.className}">${status.text}</span></td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm" onclick="window.Account.showOrder('${order.id}')">مشاهده جزئیات</button>
                </td>
              </tr>
            `;
          }).join('');
      }

      if (allBody) {
        allBody.innerHTML = orders.length === 0
          ? `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--color-text-muted);">سفارشی یافت نشد.</td></tr>`
          : orders.map(order => {
            const status = statusOf(order.status);
            return `
              <tr>
                <td class="font-tabular font-bold">${order.id}</td>
                <td class="font-tabular">${formatDate(order.createdAt)}</td>
                <td>${order.paymentMethod || '-'}</td>
                <td class="font-tabular">${money(order.total)}</td>
                <td><span class="status-badge ${status.className}">${status.text}</span></td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm" onclick="window.Account.showOrder('${order.id}')">مشاهده و فاکتور</button>
                </td>
              </tr>
            `;
          }).join('');
      }

      const kpis = document.querySelectorAll('#dash-overview .kpi-value');
      if (kpis.length >= 2) {
        const processing = orders.filter(order => order.status === 'processing').length;
        const delivered = orders.filter(order => order.status === 'delivered').length;
        const spent = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);

        kpis[0].textContent = fa(processing);
        kpis[1].textContent = fa(delivered);
        if (kpis[3]) kpis[3].textContent = money(spent);
      }
    },

    async loadFavorites() {
      const grid = document.getElementById('dash-favorites-grid');
      if (!grid) return;

      const res = await window.APIService.getFavorites();
      const products = res.success ? (res.data || []) : [];

      grid.innerHTML = products.length === 0
        ? `<div class="empty-state" style="grid-column:1/-1; padding:32px 16px;">
             <h4 class="empty-title">هنوز کالایی نشان نکرده‌اید</h4>
             <p class="empty-desc">از صفحه فروشگاه روی قلب کارت کالا بزنید.</p>
             <a href="/products.html" class="btn btn-primary btn-sm">مشاهده فروشگاه</a>
           </div>`
        : products.map(product => window.Products.renderCard(product)).join('');

      const kpis = document.querySelectorAll('#dash-overview .kpi-value');
      if (kpis[2]) kpis[2].textContent = fa(products.length);
    },

    renderNotifications() {
      const box = document.querySelector('#dash-notifications .card');
      if (!box) return;

      const statusText = {
        processing: 'در حال پردازش است',
        shipped: 'ارسال شده است',
        delivered: 'تحویل داده شد',
        cancelled: 'لغو شده است'
      };

      const items = this.orders.slice(0, 5).map(order => `
        <div class="card" style="padding:14px; display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-weight:600; font-size:var(--text-sm);">سفارش ${order.id} ${statusText[order.status] || ''}</div>
            <div style="font-size:var(--text-xs); color:var(--color-text-muted);">${formatDate(order.createdAt)} · ${money(order.total)}</div>
          </div>
          <span class="status-badge ${statusOf(order.status).className}">${statusOf(order.status).text}</span>
        </div>
      `).join('');

      box.innerHTML = `
        <h3 style="font-size:var(--text-base); font-weight:700; margin-bottom:16px;">اعلان‌ها و رویدادها</h3>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${items || `<div style="font-size:var(--text-sm); color:var(--color-text-muted);">اعلانی ندارید.</div>`}
        </div>
      `;
    },

    renderTimeline() {
      const heading = document.querySelector('#dash-orders h4');
      const steps = [...document.querySelectorAll('#dash-orders .timeline-step')];
      const latest = this.orders[0];

      if (!heading || !latest || steps.length === 0) return;

      heading.textContent = 'رهگیری وضعیت سفارش ' + latest.id;

      if (latest.status === 'cancelled') {
        steps.forEach(step => {
          step.classList.remove('completed', 'active');
          const dot = step.querySelector('.timeline-dot');
          if (dot) dot.textContent = '×';
        });
        return;
      }

      const activeIndex = { processing: 2, shipped: 3, delivered: 4 }[latest.status] ?? 2;

      steps.forEach((step, index) => {
        step.classList.remove('completed', 'active');
        const dot = step.querySelector('.timeline-dot');

        if (index < activeIndex) {
          step.classList.add('completed');
          if (dot) dot.textContent = '✓';
        } else if (index === activeIndex) {
          step.classList.add('active');
          if (dot) dot.textContent = '●';
        } else if (dot) {
          dot.textContent = '○';
        }
      });
    },

    showOrder(orderId) {
      const order = this.orders.find(item => item.id === orderId);
      if (!order) return;

      const status = statusOf(order.status);
      const rows = (order.items || []).map((item, index) => `
        <tr>
          <td class="font-tabular">${fa(index + 1)}</td>
          <td style="font-weight:600;">${item.name}</td>
          <td class="font-tabular">${fa(item.quantity)}</td>
          <td class="font-tabular">${money(item.price)}</td>
          <td class="font-tabular font-bold">${money(item.price * item.quantity)}</td>
        </tr>
      `).join('');

      let modal = document.getElementById('account-order-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'account-order-modal';
        modal.className = 'modal-backdrop';
        document.body.appendChild(modal);
      }

      modal.innerHTML = `
        <div class="modal-dialog" style="max-width: 640px;">
          <div class="modal-header">
            <h3 class="modal-title">فاکتور سفارش <span class="font-tabular" style="color:var(--color-primary);">${order.id}</span></h3>
            <button type="button" class="modal-close" data-dismiss="modal">✕</button>
          </div>
          <div class="modal-body" style="font-size:var(--text-sm);">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; background:var(--color-surface-subtle); padding:14px; border-radius:var(--radius-md); margin-bottom:16px;">
              <div><strong>تاریخ ثبت:</strong> <span class="font-tabular">${formatDate(order.createdAt)}</span></div>
              <div><strong>وضعیت:</strong> <span class="status-badge ${status.className}">${status.text}</span></div>
              <div><strong>روش پرداخت:</strong> <span>${order.paymentMethod || '-'}</span></div>
              <div><strong>مبلغ کل:</strong> <span class="font-tabular">${money(order.total)}</span></div>
            </div>

            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr><th>#</th><th>شرح کالا</th><th>تعداد</th><th>قیمت واحد</th><th>مجموع</th></tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">🖨 چاپ فاکتور</button>
            <button type="button" class="btn btn-primary btn-sm" data-dismiss="modal">بستن</button>
          </div>
        </div>
      `;

      if (window.Modal && typeof window.Modal.open === 'function') {
        window.Modal.open('account-order-modal');
      } else {
        modal.classList.add('is-open');
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.Account.init();
  });
})();
