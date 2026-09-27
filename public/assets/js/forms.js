/**
 * فروشگاه مدرن افق - Form Interactions & Validation
 */

window.toPersianDigits = window.toPersianDigits || function(num) {
  if (num === null || num === undefined) return '';
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, x => farsiDigits[x]);
};

window.Forms = {
  init() {
    this.setupPasswordToggles();
    this.setupPasswordStrength();
    this.setupOtpInputs();
    this.setupOtpTimer();
    this.setupFileUploads();
    this.setupFormValidations();
  },

  setupPasswordToggles() {
    document.addEventListener('click', (e) => {
      const toggle = e.target.closest('.password-toggle-btn');
      if (!toggle) return;
      e.preventDefault();
      const wrapper = toggle.closest('.password-field');
      const input = wrapper ? wrapper.querySelector('input') : null;
      if (!input) return;

      if (input.type === 'password') {
        input.type = 'text';
        toggle.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
      } else {
        input.type = 'password';
        toggle.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
      }
    });
  },

  setupPasswordStrength() {
    const passwordInputs = document.querySelectorAll('[data-strength-target]');
    passwordInputs.forEach(input => {
      const targetId = input.getAttribute('data-strength-target');
      const progressBar = document.getElementById(targetId);
      if (!progressBar) return;

      input.addEventListener('input', () => {
        const val = input.value;
        let score = 0;
        if (val.length >= 6) score++;
        if (val.length >= 10) score++;
        if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
        if (/\d/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        progressBar.className = 'password-strength-progress';
        if (val.length === 0) {
          progressBar.style.width = '0%';
        } else if (score <= 2) {
          progressBar.classList.add('weak');
        } else if (score <= 4) {
          progressBar.classList.add('medium');
        } else {
          progressBar.classList.add('strong');
        }
      });
    });
  },

  setupOtpInputs() {
    const containers = document.querySelectorAll('.otp-container');
    containers.forEach(container => {
      const inputs = container.querySelectorAll('.otp-digit');

      inputs.forEach((input, index) => {
        // تغییر ورودی
        input.addEventListener('input', (e) => {
          const val = input.value;
          // اگر چند رقم پیست شده باشد
          if (val.length > 1) {
            const digits = val.split('').slice(0, inputs.length);
            digits.forEach((d, i) => {
              if (inputs[i]) inputs[i].value = d;
            });
            if (inputs[digits.length - 1]) inputs[digits.length - 1].focus();
            return;
          }

          if (val.length === 1 && index < inputs.length - 1) {
            inputs[index + 1].focus();
          }
        });

        // کلید Backspace
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !input.value && index > 0) {
            inputs[index - 1].focus();
          }
        });

        // چسباندن (Paste)
        input.addEventListener('paste', (e) => {
          e.preventDefault();
          const pasteData = (e.clipboardData || window.clipboardData).getData('text').trim();
          const digits = pasteData.replace(/\D/g, '').split('').slice(0, inputs.length);
          digits.forEach((d, i) => {
            if (inputs[i]) inputs[i].value = d;
          });
          const nextIndex = Math.min(digits.length, inputs.length - 1);
          if (inputs[nextIndex]) inputs[nextIndex].focus();
        });
      });
    });
  },

  setupOtpTimer() {
    const timerEl = document.getElementById('otp-timer');
    const resendBtn = document.getElementById('otp-resend-btn');
    if (!timerEl) return;

    let timeLeft = 120;
    const interval = setInterval(() => {
      timeLeft--;
      const minutes = Math.floor(timeLeft / 60);
      const seconds = timeLeft % 60;
      timerEl.textContent = `${window.toPersianDigits(minutes)}:${window.toPersianDigits(seconds < 10 ? '0' + seconds : seconds)}`;

      if (timeLeft <= 0) {
        clearInterval(interval);
        timerEl.textContent = '۰۰:۰۰';
        if (resendBtn) {
          resendBtn.disabled = false;
          resendBtn.classList.remove('disabled');
        }
      }
    }, 1000);

    if (resendBtn) {
      resendBtn.addEventListener('click', () => {
        window.Toast.info('کد تایید مجدداً ارسال گردید.');
        resendBtn.disabled = true;
        resendBtn.classList.add('disabled');
        timeLeft = 120;
        this.setupOtpTimer();
      });
    }
  },

  setupFileUploads() {
    const zones = document.querySelectorAll('.file-upload-zone');
    zones.forEach(zone => {
      const fileInput = zone.querySelector('input[type="file"]');
      const previewArea = zone.querySelector('.file-preview-area') || zone.parentElement.querySelector('.file-preview-area');

      zone.addEventListener('click', () => fileInput && fileInput.click());

      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
      });

      zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
        if (e.dataTransfer.files.length && fileInput) {
          fileInput.files = e.dataTransfer.files;
          handlePreview(e.dataTransfer.files[0]);
        }
      });

      if (fileInput) {
        fileInput.addEventListener('change', () => {
          if (fileInput.files.length) {
            handlePreview(fileInput.files[0]);
          }
        });
      }

      function handlePreview(file) {
        if (!file || !previewArea) return;
        if (!file.type.startsWith('image/')) {
          window.Toast.warning('لطفاً یک فایل تصویری انتخاب نمایید.');
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          previewArea.innerHTML = `
            <div class="file-preview-wrap">
              <img src="${e.target.result}" class="file-preview-thumb" alt="پیش‌نمایش تصویر">
              <div style="flex:1; min-width:0;">
                <div style="font-size:var(--text-sm); font-weight:600;" class="truncate">${file.name}</div>
                <div style="font-size:var(--text-xs); color:var(--color-text-muted);">${(file.size / 1024).toFixed(1)} کیلوبایت</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" onclick="this.closest('.file-preview-wrap').remove()" style="color:var(--color-danger);">حذف</button>
            </div>
          `;
        };
        reader.readAsDataURL(file);
      }
    });
  },

  setupFormValidations() {
    document.addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-validate]');
      if (!form) return;
      e.preventDefault();

      let isValid = true;
      const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');

      inputs.forEach(input => {
        const val = input.value.trim();
        const group = input.closest('.form-group') || input.parentElement;
        let errorEl = group.querySelector('.form-error');

        // بررسی شماره موبایل ایران
        if (input.type === 'tel' || input.name === 'phone') {
          const phoneRegex = /^09\d{9}$/;
          if (!phoneRegex.test(val)) {
            isValid = false;
            showError(input, group, errorEl, 'شماره موبایل نامعتبر است (مثال: 09123456789)');
            return;
          }
        }

        // بررسی ایمیل
        if (input.type === 'email' || input.name === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(val)) {
            isValid = false;
            showError(input, group, errorEl, 'فرمت آدرس ایمیل صحیح نمی‌باشد.');
            return;
          }
        }

        // بررسی طول رمز عبور
        if (input.type === 'password' && val.length < 6) {
          isValid = false;
          showError(input, group, errorEl, 'رمز عبور باید حداقل ۶ کاراکتر باشد.');
          return;
        }

        // بررسی فیلد خالی
        if (!val) {
          isValid = false;
          showError(input, group, errorEl, 'تکمیل این فیلد الزامی است.');
          return;
        }

        // در صورت معتبر بودن
        clearError(input, group, errorEl);
      });

      if (isValid) {
        const submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) submitBtn.classList.add('is-loading');

        setTimeout(() => {
          if (submitBtn) submitBtn.classList.remove('is-loading');
          const successMsg = form.getAttribute('data-success-msg') || 'اطلاعات با موفقیت ثبت شد.';
          window.Toast.success(successMsg);

          const redirectUrl = form.getAttribute('data-redirect');
          if (redirectUrl) {
            setTimeout(() => {
              window.location.href = redirectUrl;
            }, 800);
          }
        }, 600);
      }
    });

    function showError(input, group, errorEl, message) {
      group.classList.add('has-error');
      input.classList.add('is-invalid');
      if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'form-error';
        group.appendChild(errorEl);
      }
      errorEl.innerHTML = `<span>⚠</span> ${message}`;
    }

    function clearError(input, group, errorEl) {
      group.classList.remove('has-error');
      group.classList.add('has-success');
      input.classList.remove('is-invalid');
      input.classList.add('is-valid');
      if (errorEl) errorEl.remove();
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Forms.init();
});
