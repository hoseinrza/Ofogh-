/**
 * فروشگاه مدرن افق - Products Rendering & Product Detail Page (PDP)
 */

window.Products = {
  wishlist: JSON.parse(localStorage.getItem('ofogh_wishlist') || '[]'),

  init() {
    this.setupWishlist();
    this.setupGallery();
    this.syncWishlist();
  },

  // کالاهای نشان‌شده برای کاربر واردشده از سرور خوانده می‌شود
  async syncWishlist() {
    if (!window.Auth || !window.Auth.isLoggedIn()) {
      this.paintWishlist();
      return;
    }

    const res = await window.APIService.getFavorites();
    if (!res.success) return;

    this.wishlist = (res.data || []).map(product => Number(product.id));
    localStorage.setItem('ofogh_wishlist', JSON.stringify(this.wishlist));
    this.paintWishlist();
  },

  paintWishlist() {
    document.querySelectorAll('[data-wishlist-id]').forEach(btn => {
      const id = Number(btn.getAttribute('data-wishlist-id'));
      const active = this.wishlist.includes(id);

      btn.classList.toggle('active', active);

      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', active ? 'currentColor' : 'none');
    });
  },

  // تولید HTML کارت محصول با رعایت استاندارد طراحی Zero-Pill
  renderCard(p) {
    const isWished = this.wishlist.includes(p.id);
    const hasDiscount = p.oldPrice && p.oldPrice > p.price;

    return `
      <article class="product-card" data-product-id="${p.id}">
        <div class="product-thumb">
          <a href="/product.html?id=${p.id}">
            <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='/assets/images/product_minimal_headphones_1790508999251.jpg'">
          </a>
          <button type="button" class="product-wishlist-btn ${isWished ? 'active' : ''}" data-wishlist-id="${p.id}" aria-label="افزودن به علاقه‌مندی‌ها">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
        </div>
        <div class="product-card-body">
          <div class="product-meta-row">
            <span>${p.categoryName}</span>
            <span class="dot">·</span>
            <span>⭐ ${window.toPersianDigits(p.rating)} (${window.toPersianDigits(p.reviewsCount)})</span>
            <span class="dot">·</span>
            <span>${p.stock > 0 ? 'موجود در انبار' : 'ناموجود'}</span>
          </div>
          <h3 class="product-title">
            <a href="/product.html?id=${p.id}">${p.name}</a>
          </h3>
          <div class="product-price-row">
            <div class="price-box">
              ${hasDiscount ? `<span class="price-old">${window.toPersianDigits(p.oldPrice.toLocaleString())}</span>` : ''}
              <span class="price-amount">${window.toPersianDigits(p.price.toLocaleString())}</span>
              <span class="price-currency">تومان</span>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-action="add-to-cart" data-product-id="${p.id}">
              + خرید
            </button>
          </div>
        </div>
      </article>
    `;
  },

  setupWishlist() {
    document.addEventListener('click', async (e) => {
      const wishBtn = e.target.closest('[data-wishlist-id]');
      if (!wishBtn) return;
      e.preventDefault();
      const id = Number(wishBtn.getAttribute('data-wishlist-id'));

      const index = this.wishlist.indexOf(id);
      const adding = index === -1;

      if (adding) {
        this.wishlist.push(id);
      } else {
        this.wishlist.splice(index, 1);
      }

      localStorage.setItem('ofogh_wishlist', JSON.stringify(this.wishlist));
      this.paintWishlist();

      if (window.Auth && window.Auth.isLoggedIn()) {
        const res = adding
          ? await window.APIService.addFavorite(id)
          : await window.APIService.removeFavorite(id);

        if (!res.success) {
          if (adding) {
            this.wishlist = this.wishlist.filter(item => item !== id);
          } else {
            this.wishlist.push(id);
          }
          localStorage.setItem('ofogh_wishlist', JSON.stringify(this.wishlist));
          this.paintWishlist();
          window.Toast.error(res.message || 'ذخیره علاقه‌مندی انجام نشد.');
          return;
        }
      }

      window.Toast[adding ? 'success' : 'info'](
        adding ? 'محصول به لیست علاقه‌مندی‌ها اضافه شد' : 'محصول از لیست علاقه‌مندی‌ها حذف شد'
      );
    });
  },

  setupGallery() {
    document.addEventListener('click', (e) => {
      const thumb = e.target.closest('.pdp-thumb-item');
      if (!thumb) return;
      const newSrc = thumb.getAttribute('data-img-src');
      const mainImg = document.getElementById('pdp-main-image-el');
      if (mainImg && newSrc) {
        mainImg.src = newSrc;
        document.querySelectorAll('.pdp-thumb-item').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.Products.init();
});
