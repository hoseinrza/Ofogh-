/**
 * فروشگاه مدرن افق - Modal & Dialog System
 */

window.Modal = {
  open(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // فوکوس روی اولین فیلد ورودی یا دکمه بستن
    const focusable = modal.querySelector('input, button:not(.modal-close), textarea, select');
    if (focusable) focusable.focus();
  },

  close(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
  },

  confirm({ title = 'تایید عملیات', message = 'آیا از انجام این عملیات اطمینان دارید؟', onConfirm = () => {} }) {
    let confirmModal = document.getElementById('global-confirm-modal');
    if (!confirmModal) {
      confirmModal = document.createElement('div');
      confirmModal.id = 'global-confirm-modal';
      confirmModal.className = 'modal-backdrop';
      confirmModal.innerHTML = `
        <div class="modal-dialog" style="max-width: 440px;">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-title">تایید عملیات</h3>
            <button type="button" class="modal-close" data-dismiss="modal">✕</button>
          </div>
          <div class="modal-body">
            <p id="confirm-message" style="color: var(--color-text-secondary);"></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline btn-sm" data-dismiss="modal">انصراف</button>
            <button type="button" class="btn btn-danger btn-sm" id="confirm-submit-btn">بله، تایید</button>
          </div>
        </div>
      `;
      document.body.appendChild(confirmModal);

      // دکمه‌های بستن
      confirmModal.querySelectorAll('[data-dismiss="modal"]').forEach(btn => {
        btn.addEventListener('click', () => this.close('global-confirm-modal'));
      });
    }

    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;

    const submitBtn = document.getElementById('confirm-submit-btn');
    // حذف لیسنرهای قبلی
    const newSubmitBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

    newSubmitBtn.addEventListener('click', () => {
      this.close('global-confirm-modal');
      onConfirm();
    });

    this.open('global-confirm-modal');
  },

  init() {
    // بستن مودال با کلیک روی بک‌دراپ
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
      }
      const closeBtn = e.target.closest('[data-dismiss="modal"]');
      if (closeBtn) {
        const modal = closeBtn.closest('.modal-backdrop');
        if (modal) {
          modal.classList.remove('active');
          document.body.style.overflow = '';
        }
      }
    });

    // بستن با کلید Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-backdrop.active');
        if (activeModal) {
          activeModal.classList.remove('active');
          document.body.style.overflow = '';
        }
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Modal.init();
});
