/**
 * Solène Beauty Studio — Shared UI Utilities & Public Landing Page Controller
 */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPrice(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return '$0';
    return '$' + (num % 1 === 0 ? num.toFixed(0) : num.toFixed(2));
  }

  function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function initMobileNav() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function openModal(contentHtml, ariaLabel) {
    let backdrop = document.getElementById('solene-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'solene-modal-backdrop';
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="Details">
          <button type="button" class="modal-close" id="solene-modal-close" aria-label="Close dialog">&times;</button>
          <div id="solene-modal-body"></div>
        </div>
      `;
      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      backdrop.querySelector('#solene-modal-close').addEventListener('click', closeModal);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
      });
    }

    const dialog = backdrop.querySelector('.modal-dialog');
    if (ariaLabel) dialog.setAttribute('aria-label', ariaLabel);
    backdrop.querySelector('#solene-modal-body').innerHTML = contentHtml;
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const backdrop = document.getElementById('solene-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openProductDetailModal(product) {
    if (!product) return;
    const concernLabels = {};
    (global.SoleneData?.SKIN_CONCERNS || []).forEach((c) => {
      concernLabels[c.id] = c.label;
    });

    const skinTypeTags = (product.skinTypes || [])
      .map((s) => `<span class="badge badge-sage">${escapeHtml(s)}</span>`)
      .join('');
    const concernTags = (product.concerns || [])
      .map((c) => `<span class="badge badge-beige">${escapeHtml(concernLabels[c] || c)}</span>`)
      .join('');

    const html = `
      <div class="modal-product-layout">
        <div class="modal-product-img">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
        </div>
        <div>
          <div class="product-brand">${escapeHtml(product.brand)} &middot; ${escapeHtml(product.category)}</div>
          <h2 style="font-size:1.7rem; margin-bottom:10px;">${escapeHtml(product.name)}</h2>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:16px;">
            <strong style="font-size:1.25rem;">${formatPrice(product.price)}</strong>
            <span class="badge ${product.type === 'Makeup' ? 'badge-rose' : 'badge-sage'}">${escapeHtml(product.type)}</span>
            ${product.finish ? `<span class="badge badge-neutral">${escapeHtml(product.finish)} Finish</span>` : ''}
          </div>
          <p style="color:var(--text-main); margin-bottom:16px;">${escapeHtml(product.description || product.shortDescription)}</p>
          <div style="margin-bottom:14px;">
            <div style="font-size:0.8rem; font-weight:600; color:var(--text-subtle); margin-bottom:6px; text-transform:uppercase;">Suitable Skin Types</div>
            <div class="skin-tags">${skinTypeTags || '<span class="badge badge-neutral">All Skin Types</span>'}</div>
          </div>
          <div style="margin-bottom:22px;">
            <div style="font-size:0.8rem; font-weight:600; color:var(--text-subtle); margin-bottom:6px; text-transform:uppercase;">Helps Address</div>
            <div class="skin-tags">${concernTags || '<span class="badge badge-beige">Everyday Care</span>'}</div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <a href="./analysis.html" class="btn btn-primary btn-sm">Check Compatibility With My Skin</a>
            <button type="button" class="btn btn-secondary btn-sm" id="modal-dismiss-btn">Close</button>
          </div>
        </div>
      </div>
    `;
    openModal(html, product.name);
    const dismiss = document.getElementById('modal-dismiss-btn');
    if (dismiss) dismiss.addEventListener('click', closeModal);
  }

  function openArticleModal(article) {
    if (!article) return;
    const paragraphs = Array.isArray(article.content)
      ? article.content
      : String(article.content || '').split(/\n+/).filter(Boolean);

    const html = `
      <div style="margin-bottom:18px;">
        <span class="badge badge-sage">${escapeHtml(article.category)}</span>
        <span style="font-size:0.82rem; color:var(--text-subtle); margin-left:10px;">${escapeHtml(article.readTime || '4 min read')} &middot; ${escapeHtml(article.date || '')}</span>
      </div>
      <h2 style="font-size:1.85rem; margin-bottom:10px;">${escapeHtml(article.title)}</h2>
      <p style="font-size:0.86rem; color:var(--text-subtle); margin-bottom:20px;">By ${escapeHtml(article.author || 'Solène Editorial Team')}</p>
      <div style="border-radius:16px; overflow:hidden; margin-bottom:22px; background:var(--bg-soft);">
        <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.title)}" style="width:100%; height:auto;">
      </div>
      <div class="article-reader-body">
        ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
      <div style="margin-top:22px; padding-top:16px; border-top:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <span style="font-size:0.8rem; color:var(--text-subtle);">Educational beauty content — not medical advice.</span>
        <a href="./analysis.html" class="btn btn-primary btn-sm">Try Skin Analysis Demo</a>
      </div>
    `;
    openModal(html, article.title);
  }

  // --- Landing Page Sections ---
  let activeCategory = 'All Products';

  function renderSkinPreviewRecs() {
    const skincareEl = document.getElementById('preview-skincare-recs');
    const makeupEl = document.getElementById('preview-makeup-recs');
    if (!skincareEl || !makeupEl || !global.SoleneRecommender) return;

    const demoRecs = global.SoleneRecommender.generateRecommendations({
      skinType: 'Combination',
      topConcernIds: ['pores', 'dryness_oiliness', 'uneven_tone'],
      skinTone: 'Medium',
      undertone: 'Neutral',
      finish: 'Satin'
    });

    const renderMini = (items) =>
      items
        .slice(0, 2)
        .map(
          ({ product }) => `
          <div class="mini-rec-card">
            <img class="mini-rec-thumb" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
            <div class="mini-rec-info">
              <strong>${escapeHtml(product.name)}</strong>
              <span>${escapeHtml(product.category)} &middot; ${formatPrice(product.price)}</span>
            </div>
          </div>
        `
        )
        .join('');

    skincareEl.innerHTML = renderMini(demoRecs.skincare);
    makeupEl.innerHTML = renderMini(demoRecs.makeup);
  }

  function renderCategoryFilters() {
    const filterBar = document.getElementById('product-filter-bar');
    if (!filterBar || !global.SoleneStorage) return;

    const categories = global.SoleneStorage.getCategories();
    const names = ['All Products', ...categories.map((c) => c.name)];

    filterBar.innerHTML = names
      .map(
        (name) => `
        <button type="button" class="filter-pill ${activeCategory === name ? 'active' : ''}" data-category="${escapeHtml(name)}" aria-pressed="${activeCategory === name}">
          ${escapeHtml(name)}
        </button>
      `
      )
      .join('');

    filterBar.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category;
        renderCategoryFilters();
        renderProductGrid();
      });
    });
  }

  function renderProductGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid || !global.SoleneStorage) return;

    const products = global.SoleneStorage.getProducts();
    const filtered =
      activeCategory === 'All Products'
        ? products
        : products.filter((p) => p.category === activeCategory);

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="state-box" style="grid-column:1 / -1;">
          <h3>No products found in "${escapeHtml(activeCategory)}"</h3>
          <p>Try selecting another category or add new items from the Admin Dashboard.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="reset-filter-btn">Show All Products</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-filter-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeCategory = 'All Products';
          renderCategoryFilters();
          renderProductGrid();
        });
      }
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const skinBadges = (p.skinTypes || [])
          .slice(0, 3)
          .map((st) => `<span class="badge badge-sage">${escapeHtml(st)}</span>`)
          .join('');

        return `
          <article class="product-card">
            <div class="product-media">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
              <span class="product-category-tag">${escapeHtml(p.category)}</span>
              <span class="product-type-tag ${p.type === 'Makeup' ? 'makeup' : ''}">${escapeHtml(p.type)}</span>
            </div>
            <div class="product-body">
              <div class="product-brand">${escapeHtml(p.brand)}</div>
              <h3 class="product-title">${escapeHtml(p.name)}</h3>
              <p class="product-desc">${escapeHtml(p.shortDescription || p.description)}</p>
              <div class="skin-tags">${skinBadges}</div>
              <div class="product-footer">
                <span class="product-price">${formatPrice(p.price)}</span>
                <button type="button" class="btn btn-secondary btn-sm view-product-btn" data-id="${escapeHtml(p.id)}">View Details</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('.view-product-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = products.find((p) => p.id === btn.dataset.id);
        openProductDetailModal(target);
      });
    });
  }

  function renderBlogGrid() {
    const grid = document.getElementById('blog-grid');
    if (!grid || !global.SoleneStorage) return;

    const published = global.SoleneStorage
      .getArticles()
      .filter((a) => a.status === 'Published');

    if (published.length === 0) {
      grid.innerHTML = `
        <div class="state-box" style="grid-column:1 / -1;">
          <h3>No published beauty tips yet</h3>
          <p>Publish articles in the Admin Dashboard to populate this beauty journal.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = published
      .map(
        (article) => `
        <article class="blog-card">
          <div class="blog-cover">
            <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.title)}" loading="lazy">
          </div>
          <div class="blog-body">
            <div class="blog-meta">
              <span class="badge badge-beige">${escapeHtml(article.category)}</span>
              <span>${escapeHtml(article.readTime || '4 min read')}</span>
            </div>
            <h3>${escapeHtml(article.title)}</h3>
            <p class="blog-excerpt">${escapeHtml(article.excerpt)}</p>
            <button type="button" class="btn btn-secondary btn-sm read-article-btn" data-id="${escapeHtml(article.id)}">Read Article</button>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.read-article-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = published.find((a) => a.id === btn.dataset.id);
        openArticleModal(target);
      });
    });
  }

  // Expose shared utilities for analysis.js and admin.js
  global.SoleneUI = {
    escapeHtml,
    formatPrice,
    showToast,
    openModal,
    closeModal,
    openProductDetailModal,
    openArticleModal
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (global.SoleneStorage) global.SoleneStorage.ensureSeeded();
    initMobileNav();

    // Only run landing-page renderers when those containers exist
    if (document.getElementById('products-grid')) {
      renderSkinPreviewRecs();
      renderCategoryFilters();
      renderProductGrid();
      renderBlogGrid();
    }
  });
})(window);
