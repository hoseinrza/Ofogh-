/**
 * فروشگاه مدرن افق - Navigation & Header Interactions
 */

window.Navigation = {
  init() {
    this.setupMobileDrawer();
    this.setupDropdowns();
    this.setupPanelsDropdown();
    this.highlightActiveLinks();
  },

  setupMobileDrawer() {
    const toggleBtn = document.querySelector('.mobile-menu-btn');
    const drawerBackdrop = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('close-mobile-drawer');

    if (toggleBtn && drawerBackdrop) {
      toggleBtn.addEventListener('click', () => {
        drawerBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    }

    if (closeBtn && drawerBackdrop) {
      closeBtn.addEventListener('click', () => {
        drawerBackdrop.classList.remove('active');
        document.body.style.overflow = '';
      });
    }

    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', (e) => {
        if (e.target === drawerBackdrop) {
          drawerBackdrop.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    }
  },

  setupPanelsDropdown() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('#panels-dropdown-trigger, [data-toggle="panels-dropdown"]');
      const allPanelsDropdowns = document.querySelectorAll('.header-panels-dropdown');

      if (trigger) {
        e.preventDefault();
        e.stopPropagation();
        const wrapper = trigger.closest('.header-panels-dropdown');
        if (!wrapper) return;

        const isOpen = wrapper.classList.contains('is-open');
        // Close others
        allPanelsDropdowns.forEach(d => {
          d.classList.remove('is-open');
          const t = d.querySelector('.btn-panels-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          wrapper.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      } else if (!e.target.closest('.panels-dropdown-menu')) {
        // Outside click
        allPanelsDropdowns.forEach(d => {
          d.classList.remove('is-open');
          const t = d.querySelector('.btn-panels-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openDropdowns = document.querySelectorAll('.header-panels-dropdown.is-open');
        openDropdowns.forEach(d => {
          d.classList.remove('is-open');
          const t = d.querySelector('.btn-panels-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
    });

    // Quick logout action
    document.addEventListener('click', (e) => {
      const logoutBtn = e.target.closest('#panels-logout-btn');
      if (logoutBtn) {
        e.preventDefault();
        const openDropdowns = document.querySelectorAll('.header-panels-dropdown.is-open');
        openDropdowns.forEach(d => d.classList.remove('is-open'));
        if (window.Toast) {
          window.Toast.show('با موفقیت از حساب کاربری خارج شدید.', 'info');
        }
      }
    });
  },

  setupDropdowns() {
    document.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-toggle="dropdown"]');
      const allMenus = document.querySelectorAll('.dropdown-menu');

      if (toggle) {
        e.preventDefault();
        e.stopPropagation();
        const parent = toggle.closest('.dropdown');
        const menu = parent ? parent.querySelector('.dropdown-menu') : null;

        // بستن بقیه منوها
        allMenus.forEach(m => {
          if (m !== menu) m.classList.remove('show');
        });

        if (menu) menu.classList.toggle('show');
      } else {
        // کلیک در خارج منو
        allMenus.forEach(m => m.classList.remove('show'));
      }
    });
  },

  highlightActiveLinks() {
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    const fullCurrent = currentPath + currentSearch;
    const links = document.querySelectorAll('.nav-link, .sidebar-link, .mobile-nav-item');

    links.forEach(link => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('javascript:')) return;

      if (href === fullCurrent || href === currentPath) {
        link.classList.add('active');
      } else if (href !== '/' && href !== '/index.html' && href.split('?')[0] === currentPath && currentSearch.includes(href.split('?')[1] || '')) {
        link.classList.add('active');
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Navigation.init();
});
