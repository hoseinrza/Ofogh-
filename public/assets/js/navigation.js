/**
 * فروشگاه مدرن افق - Navigation & Header Interactions
 */

window.Navigation = {
  init() {
    this.setupMobileDrawer();
    this.setupDropdowns();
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
    const path = window.location.pathname;
    const links = document.querySelectorAll('.nav-link, .sidebar-link, .mobile-nav-item');

    links.forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;
      if (href === path || (href !== '/' && href !== '/index.html' && path.includes(href))) {
        link.classList.add('active');
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Navigation.init();
});
