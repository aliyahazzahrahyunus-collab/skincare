/**
 * Solène Beauty Studio — Admin Dashboard Controller (admin.html)
 * Provides demonstration login, Overview KPIs & analysis stats, Product CRUD,
 * Category Management, Microblog CRUD, and Reset Demonstration Data.
 */
(function (global) {
  'use strict';

  // Demonstration credentials (documented in README.md — NOT production authentication)
  const DEMO_ADMIN_EMAIL = 'admin@soleneskin.demo';
  const DEMO_ADMIN_PASS = 'SoleneDemo2026!';

  let activeTab = 'overview';
  let productSearch = '';
  let productTypeFilter = 'All';
  let productCatFilter = 'All';
  let articleStatusFilter = 'All';

  const $ = (id) => document.getElementById(id);

  function setAuthView() {
    const session = global.SoleneStorage.getAdminSession();
    const loginView = $('admin-login-view');
    const dashView = $('admin-dashboard-view');
    if (!loginView || !dashView) return;

    if (session) {
      loginView.hidden = true;
      dashView.hidden = false;
      $('admin-user-email').textContent = session.email;
      renderAllAdminPanels();
    } else {
      loginView.hidden = false;
      dashView.hidden = true;
    }
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const email = ($('login-email')?.value || '').trim().toLowerCase();
    const password = $('login-password')?.value || '';
    const errEl = $('login-error');

    if (email === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASS) {
      errEl.hidden = true;
      global.SoleneStorage.setAdminSession(email);
      setAuthView();
      global.SoleneUI.showToast('Signed into Solène Demo Admin Studio.');
    } else {
      errEl.hidden = false;
      errEl.textContent =
        'Invalid demonstration credentials. Use admin@soleneskin.demo and SoleneDemo2026!';
    }
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.admin-tab').forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    document.querySelectorAll('.admin-panel').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${tabName}`;
    });
    renderAllAdminPanels();
  }

  // --- Overview & Demo Statistics ---
  function renderOverview() {
    const products = global.SoleneStorage.getProducts();
    const articles = global.SoleneStorage.getArticles();
    const stats = global.SoleneStorage.getStats();
    const { escapeHtml } = global.SoleneUI;

    const skincareCount = products.filter((p) => p.type === 'Skincare').length;
    const makeupCount = products.filter((p) => p.type === 'Makeup').length;
    const publishedCount = articles.filter((a) => a.status === 'Published').length;
    const draftCount = articles.length - publishedCount;

    $('kpi-total-products').textContent = products.length;
    $('kpi-skincare-products').textContent = skincareCount;
    $('kpi-makeup-products').textContent = makeupCount;
    $('kpi-total-articles').textContent = articles.length;
    $('kpi-articles-sub').textContent = `${publishedCount} published · ${draftCount} draft`;
    $('kpi-total-analyses').textContent = stats.totalAnalyses || 0;

    // Skin Type Distribution Chart
    const typeCounts = stats.skinTypeCounts || {};
    const typeTotal = Math.max(
      1,
      Object.values(typeCounts).reduce((a, b) => a + b, 0)
    );
    $('stats-skin-types').innerHTML = Object.entries(typeCounts)
      .map(([label, count]) => {
        const pct = Math.round((count / typeTotal) * 100);
        return `
          <div class="metric-row">
            <div class="metric-label">
              <span>${escapeHtml(label)} Skin</span>
              <span>${count} (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // Top Concerns Distribution Chart
    const concernCounts = stats.concernCounts || {};
    const maxConcern = Math.max(1, ...Object.values(concernCounts));
    const concernLabels = {};
    (global.SoleneData?.SKIN_CONCERNS || []).forEach((c) => {
      concernLabels[c.id] = c.label;
    });

    $('stats-concerns').innerHTML = Object.entries(concernCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => {
        const pct = Math.round((count / maxConcern) * 100);
        return `
          <div class="metric-row">
            <div class="metric-label">
              <span>${escapeHtml(concernLabels[id] || id)}</span>
              <span>${count} demo hits</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // --- Product Management CRUD ---
  function syncCategoryFilterDropdown() {
    const select = $('filter-product-category');
    if (!select) return;
    const { escapeHtml } = global.SoleneUI;
    const cats = global.SoleneStorage.getCategories();
    select.innerHTML =
      '<option value="All">All Categories</option>' +
      cats
        .map(
          (c) =>
            `<option value="${escapeHtml(c.name)}" ${productCatFilter === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
        )
        .join('');
  }

  function renderProductsTable() {
    syncCategoryFilterDropdown();
    const tbody = $('admin-products-tbody');
    if (!tbody) return;
    const { escapeHtml, formatPrice } = global.SoleneUI;

    const products = global.SoleneStorage.getProducts().filter((p) => {
      const matchesType = productTypeFilter === 'All' || p.type === productTypeFilter;
      const matchesCat = productCatFilter === 'All' || p.category === productCatFilter;
      const q = productSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesType && matchesCat && matchesQuery;
    });

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; padding:36px; color:var(--text-muted);">
            No products match your current filter. Click <strong>+ Add Product</strong> to create one.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
        <tr>
          <td>
            <div class="table-item-cell">
              <img class="table-thumb" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">
              <div>
                <strong>${escapeHtml(p.name)}</strong>
                <div style="font-size:0.78rem; color:var(--text-subtle);">${escapeHtml(p.brand)} ${p.recommended ? '· ★ Featured' : ''}</div>
              </div>
            </div>
          </td>
          <td><span class="badge ${p.type === 'Makeup' ? 'badge-rose' : 'badge-sage'}">${escapeHtml(p.type)}</span></td>
          <td>${escapeHtml(p.category)}</td>
          <td><strong>${formatPrice(p.price)}</strong></td>
          <td>${escapeHtml((p.skinTypes || []).join(', '))}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn-secondary btn-sm edit-prod-btn" data-id="${escapeHtml(p.id)}">Edit</button>
              <button type="button" class="btn btn-danger btn-sm delete-prod-btn" data-id="${escapeHtml(p.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('.edit-prod-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = global.SoleneStorage.getProducts().find((p) => p.id === btn.dataset.id);
        openProductFormModal(item);
      });
    });

    tbody.querySelectorAll('.delete-prod-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = global.SoleneStorage.getProducts().find((p) => p.id === btn.dataset.id);
        if (!item) return;
        openConfirmModal(
          `Delete "${item.name}"?`,
          'This product will be removed from the catalog and skin analysis recommendations.',
          () => {
            global.SoleneStorage.deleteProduct(item.id);
            renderAllAdminPanels();
            global.SoleneUI.showToast('Product deleted.');
          }
        );
      });
    });
  }

  function openProductFormModal(existing = null) {
    const { escapeHtml, openModal, closeModal } = global.SoleneUI;
    const isEdit = Boolean(existing);
    const categories = global.SoleneStorage.getCategories();
    const skinTypes = global.SoleneData.SKIN_TYPES;
    const concerns = global.SoleneData.SKIN_CONCERNS;
    const presets = global.SoleneData.STUDIO_IMAGE_PRESETS;

    const currentImg = existing?.image || presets[0].path;

    const html = `
      <h2 style="font-size:1.6rem; margin-bottom:18px;">${isEdit ? 'Edit Product' : 'Add New Product'}</h2>
      <form id="product-crud-form" class="admin-form-grid">
        <div>
          <label class="form-label" for="prod-name">Product Name *</label>
          <input id="prod-name" class="form-input" required value="${escapeHtml(existing?.name || '')}" placeholder="e.g., Ceramide Dew Cream">
        </div>
        <div>
          <label class="form-label" for="prod-brand">Brand *</label>
          <input id="prod-brand" class="form-input" required value="${escapeHtml(existing?.brand || 'Solène Botanicals')}" placeholder="Brand name">
        </div>
        <div>
          <label class="form-label" for="prod-type">Product Line *</label>
          <select id="prod-type" class="form-select">
            <option value="Skincare" ${existing?.type !== 'Makeup' ? 'selected' : ''}>Skincare</option>
            <option value="Makeup" ${existing?.type === 'Makeup' ? 'selected' : ''}>Makeup</option>
          </select>
        </div>
        <div>
          <label class="form-label" for="prod-category">Category *</label>
          <select id="prod-category" class="form-select">
            ${categories
              .map(
                (c) =>
                  `<option value="${escapeHtml(c.name)}" ${existing?.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.group)})</option>`
              )
              .join('')}
          </select>
        </div>
        <div>
          <label class="form-label" for="prod-price">Price (USD) *</label>
          <input id="prod-price" type="number" min="1" step="0.5" class="form-input" required value="${escapeHtml(existing?.price ?? 32)}">
        </div>
        <div>
          <label class="form-label" for="prod-finish">Finish</label>
          <select id="prod-finish" class="form-select">
            ${['Natural', 'Dewy', 'Satin', 'Matte']
              .map((f) => `<option value="${f}" ${existing?.finish === f ? 'selected' : ''}>${f}</option>`)
              .join('')}
          </select>
        </div>

        <div class="admin-form-full">
          <label class="form-label" for="prod-image-url">Product Image URL, Studio Preset, or File Upload</label>
          <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-bottom:10px;">
            <img id="prod-image-preview" class="image-preview-mini" src="${escapeHtml(currentImg)}" alt="Preview">
            <div style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:8px;">
              <input id="prod-image-url" class="form-input" value="${escapeHtml(currentImg)}" placeholder="./assets/images/product-cleanser.svg or https://...">
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <select id="prod-image-preset" class="form-select" style="flex:1;">
                  <option value="">Choose built-in studio image...</option>
                  ${presets
                    .map((pr) => `<option value="${escapeHtml(pr.path)}">${escapeHtml(pr.label)}</option>`)
                    .join('')}
                </select>
                <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                  Upload Image
                  <input type="file" id="prod-image-file" accept=".jpg,.jpeg,.png,.svg,.webp" hidden>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="admin-form-full">
          <label class="form-label" for="prod-short-desc">Short Description *</label>
          <input id="prod-short-desc" class="form-input" required value="${escapeHtml(existing?.shortDescription || '')}" placeholder="One-sentence highlight for product cards">
        </div>

        <div class="admin-form-full">
          <label class="form-label" for="prod-desc">Full Description & Recommendation Notes</label>
          <textarea id="prod-desc" class="admin-textarea" placeholder="Key ingredients, texture, and usage notes...">${escapeHtml(existing?.description || '')}</textarea>
        </div>

        <div class="admin-form-full">
          <span class="form-label">Suitable Skin Types</span>
          <div class="chip-grid">
            ${skinTypes
              .map(
                (st) => `
              <label class="select-chip">
                <input type="checkbox" name="prod-skin-type" value="${st}" ${(existing?.skinTypes || ['Combination', 'Normal']).includes(st) ? 'checked' : ''}>
                <span>${st}</span>
              </label>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="admin-form-full">
          <span class="form-label">Target Skin Concerns</span>
          <div class="chip-grid">
            ${concerns
              .map(
                (c) => `
              <label class="select-chip">
                <input type="checkbox" name="prod-concern" value="${c.id}" ${(existing?.concerns || []).includes(c.id) ? 'checked' : ''}>
                <span>${escapeHtml(c.label)}</span>
              </label>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="admin-form-full" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; padding-top:8px;">
          <label style="display:inline-flex; align-items:center; gap:8px; font-size:0.9rem; cursor:pointer;">
            <input type="checkbox" id="prod-recommended" ${existing?.recommended !== false ? 'checked' : ''}>
            Feature in personalized recommendations
          </label>
          <div style="display:flex; gap:10px;">
            <button type="button" class="btn btn-secondary btn-sm" id="cancel-prod-modal">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">${isEdit ? 'Save Changes' : 'Create Product'}</button>
          </div>
        </div>
      </form>
    `;

    openModal(html, isEdit ? 'Edit Product' : 'Add Product');

    const imgUrlInput = $('prod-image-url');
    const imgPreview = $('prod-image-preview');
    const presetSelect = $('prod-image-preset');
    const fileInput = $('prod-image-file');

    imgUrlInput?.addEventListener('input', () => {
      if (imgUrlInput.value.trim()) imgPreview.src = imgUrlInput.value.trim();
    });

    presetSelect?.addEventListener('change', () => {
      if (presetSelect.value) {
        imgUrlInput.value = presetSelect.value;
        imgPreview.src = presetSelect.value;
      }
    });

    fileInput?.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (file.size > 1.5 * 1024 * 1024) {
        global.SoleneUI.showToast('Please use an image under 1.5 MB for localStorage.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        imgUrlInput.value = ev.target.result;
        imgPreview.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    $('cancel-prod-modal')?.addEventListener('click', closeModal);

    $('product-crud-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const selectedSkin = Array.from(
        document.querySelectorAll('input[name="prod-skin-type"]:checked')
      ).map((el) => el.value);
      const selectedConcerns = Array.from(
        document.querySelectorAll('input[name="prod-concern"]:checked')
      ).map((el) => el.value);

      const payload = {
        id: existing?.id,
        name: $('prod-name').value.trim(),
        brand: $('prod-brand').value.trim(),
        type: $('prod-type').value,
        category: $('prod-category').value,
        price: Number($('prod-price').value) || 0,
        finish: $('prod-finish').value,
        image: imgUrlInput.value.trim() || presets[0].path,
        shortDescription: $('prod-short-desc').value.trim(),
        description: $('prod-desc').value.trim() || $('prod-short-desc').value.trim(),
        skinTypes: selectedSkin.length ? selectedSkin : ['Normal'],
        concerns: selectedConcerns,
        tones: ['Fair', 'Light', 'Medium', 'Tan', 'Deep'],
        undertones: ['Warm', 'Neutral', 'Cool'],
        recommended: $('prod-recommended').checked
      };

      global.SoleneStorage.upsertProduct(payload);
      closeModal();
      renderAllAdminPanels();
      global.SoleneUI.showToast(isEdit ? 'Product updated.' : 'New product added to catalog.');
    });
  }

  // --- Category Management ---
  function renderCategoriesPanel() {
    const grid = $('admin-categories-grid');
    if (!grid) return;
    const { escapeHtml } = global.SoleneUI;

    const categories = global.SoleneStorage.getCategories();
    const products = global.SoleneStorage.getProducts();

    grid.innerHTML = categories
      .map((cat) => {
        const count = products.filter((p) => p.category === cat.name).length;
        return `
          <div class="category-card">
            <div>
              <strong>${escapeHtml(cat.name)}</strong>
              <div style="font-size:0.78rem; color:var(--text-subtle);">${escapeHtml(cat.group)} · ${count} product(s)</div>
            </div>
            <div class="row-actions">
              <button type="button" class="btn btn-secondary btn-sm rename-cat-btn" data-id="${escapeHtml(cat.id)}" data-name="${escapeHtml(cat.name)}">Rename</button>
              <button type="button" class="btn btn-ghost btn-sm delete-cat-btn" data-id="${escapeHtml(cat.id)}" data-name="${escapeHtml(cat.name)}">Delete</button>
            </div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.rename-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const newName = global.prompt(`Rename category "${btn.dataset.name}" to:`, btn.dataset.name);
        if (!newName || newName.trim() === btn.dataset.name) return;
        const res = global.SoleneStorage.renameCategory(btn.dataset.id, newName);
        if (!res.ok) {
          global.SoleneUI.showToast(res.error, 'error');
        } else {
          renderAllAdminPanels();
          global.SoleneUI.showToast('Category renamed and products synced.');
        }
      });
    });

    grid.querySelectorAll('.delete-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = global.SoleneStorage.deleteCategory(btn.dataset.id);
        if (!res.ok) {
          global.SoleneUI.showToast(res.error, 'error');
        } else {
          renderAllAdminPanels();
          global.SoleneUI.showToast(`Category "${btn.dataset.name}" removed.`);
        }
      });
    });
  }

  // --- Microblog Management CRUD ---
  function renderArticlesTable() {
    const tbody = $('admin-articles-tbody');
    if (!tbody) return;
    const { escapeHtml } = global.SoleneUI;

    const articles = global.SoleneStorage.getArticles().filter(
      (a) => articleStatusFilter === 'All' || a.status === articleStatusFilter
    );

    if (articles.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center; padding:36px; color:var(--text-muted);">
            No articles match this status filter.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = articles
      .map(
        (a) => `
        <tr>
          <td>
            <div class="table-item-cell">
              <img class="table-thumb" src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}">
              <div>
                <strong>${escapeHtml(a.title)}</strong>
                <div style="font-size:0.78rem; color:var(--text-subtle);">${escapeHtml(a.author || 'Editorial Team')} · ${escapeHtml(a.readTime || '4 min')}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(a.category)}</td>
          <td>
            <span class="badge ${a.status === 'Published' ? 'badge-sage' : 'badge-beige'}">${escapeHtml(a.status)}</span>
          </td>
          <td>${escapeHtml(a.date || '')}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn-secondary btn-sm toggle-art-btn" data-id="${escapeHtml(a.id)}">${a.status === 'Published' ? 'Unpublish' : 'Publish'}</button>
              <button type="button" class="btn btn-secondary btn-sm edit-art-btn" data-id="${escapeHtml(a.id)}">Edit</button>
              <button type="button" class="btn btn-danger btn-sm delete-art-btn" data-id="${escapeHtml(a.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('.toggle-art-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = global.SoleneStorage.getArticles().find((a) => a.id === btn.dataset.id);
        if (!target) return;
        target.status = target.status === 'Published' ? 'Draft' : 'Published';
        global.SoleneStorage.upsertArticle(target);
        renderAllAdminPanels();
        global.SoleneUI.showToast(`Article marked as ${target.status}.`);
      });
    });

    tbody.querySelectorAll('.edit-art-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = global.SoleneStorage.getArticles().find((a) => a.id === btn.dataset.id);
        openArticleFormModal(target);
      });
    });

    tbody.querySelectorAll('.delete-art-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = global.SoleneStorage.getArticles().find((a) => a.id === btn.dataset.id);
        if (!target) return;
        openConfirmModal(
          `Delete article "${target.title}"?`,
          'This action removes the article from browser storage.',
          () => {
            global.SoleneStorage.deleteArticle(target.id);
            renderAllAdminPanels();
            global.SoleneUI.showToast('Article deleted.');
          }
        );
      });
    });
  }

  function openArticleFormModal(existing = null) {
    const { escapeHtml, openModal, closeModal } = global.SoleneUI;
    const isEdit = Boolean(existing);
    const presets = global.SoleneData.BLOG_IMAGE_PRESETS;
    const currentImg = existing?.image || presets[0].path;
    const bodyText = Array.isArray(existing?.content)
      ? existing.content.join('\n\n')
      : existing?.content || '';

    const html = `
      <h2 style="font-size:1.6rem; margin-bottom:18px;">${isEdit ? 'Edit Beauty Tip Article' : 'Create Beauty Tip Article'}</h2>
      <form id="article-crud-form" class="admin-form-grid">
        <div class="admin-form-full">
          <label class="form-label" for="art-title">Article Title *</label>
          <input id="art-title" class="form-input" required value="${escapeHtml(existing?.title || '')}" placeholder="e.g., Layering Serums Without Pilling">
        </div>
        <div>
          <label class="form-label" for="art-category">Category *</label>
          <input id="art-category" class="form-input" required value="${escapeHtml(existing?.category || 'Skincare Routines')}" placeholder="Skincare Routines">
        </div>
        <div>
          <label class="form-label" for="art-status">Publication Status</label>
          <select id="art-status" class="form-select">
            <option value="Published" ${existing?.status !== 'Draft' ? 'selected' : ''}>Published</option>
            <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
          </select>
        </div>
        <div>
          <label class="form-label" for="art-author">Author</label>
          <input id="art-author" class="form-input" value="${escapeHtml(existing?.author || 'Solène Editorial Team')}">
        </div>
        <div>
          <label class="form-label" for="art-readtime">Read Time</label>
          <input id="art-readtime" class="form-input" value="${escapeHtml(existing?.readTime || '4 min read')}">
        </div>
        <div class="admin-form-full">
          <label class="form-label" for="art-image-url">Cover Image URL or Preset</label>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <input id="art-image-url" class="form-input" style="flex:1;" value="${escapeHtml(currentImg)}">
            <select id="art-image-preset" class="form-select" style="width:210px;">
              <option value="">Choose cover preset...</option>
              ${presets
                .map((pr) => `<option value="${escapeHtml(pr.path)}">${escapeHtml(pr.label)}</option>`)
                .join('')}
            </select>
          </div>
        </div>
        <div class="admin-form-full">
          <label class="form-label" for="art-excerpt">Short Excerpt *</label>
          <input id="art-excerpt" class="form-input" required value="${escapeHtml(existing?.excerpt || '')}" placeholder="Brief two-line preview for blog cards">
        </div>
        <div class="admin-form-full">
          <label class="form-label" for="art-content">Article Content (separate paragraphs with blank lines) *</label>
          <textarea id="art-content" class="admin-textarea" style="min-height:150px;" required>${escapeHtml(bodyText)}</textarea>
        </div>
        <div class="admin-form-full" style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cancel-art-modal">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">${isEdit ? 'Save Article' : 'Publish / Save'}</button>
        </div>
      </form>
    `;

    openModal(html, isEdit ? 'Edit Article' : 'Create Article');

    $('art-image-preset')?.addEventListener('change', (e) => {
      if (e.target.value) $('art-image-url').value = e.target.value;
    });
    $('cancel-art-modal')?.addEventListener('click', closeModal);

    $('article-crud-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const paragraphs = $('art-content')
        .value.split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean);

      global.SoleneStorage.upsertArticle({
        id: existing?.id,
        title: $('art-title').value.trim(),
        category: $('art-category').value.trim(),
        status: $('art-status').value,
        author: $('art-author').value.trim() || 'Solène Editorial Team',
        readTime: $('art-readtime').value.trim() || '4 min read',
        image: $('art-image-url').value.trim() || presets[0].path,
        excerpt: $('art-excerpt').value.trim(),
        content: paragraphs,
        date: existing?.date || new Date().toISOString().slice(0, 10)
      });
      closeModal();
      renderAllAdminPanels();
      global.SoleneUI.showToast(isEdit ? 'Article updated.' : 'Article created.');
    });
  }

  function openConfirmModal(title, message, onConfirm) {
    const { escapeHtml, openModal, closeModal } = global.SoleneUI;
    openModal(
      `
        <h3 style="margin-bottom:10px;">${escapeHtml(title)}</h3>
        <p style="margin-bottom:24px;">${escapeHtml(message)}</p>
        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-secondary btn-sm" id="confirm-cancel-btn">Cancel</button>
          <button type="button" class="btn btn-danger btn-sm" id="confirm-ok-btn">Confirm</button>
        </div>
      `,
      title
    );
    $('confirm-cancel-btn')?.addEventListener('click', closeModal);
    $('confirm-ok-btn')?.addEventListener('click', () => {
      closeModal();
      onConfirm();
    });
  }

  function renderAllAdminPanels() {
    renderOverview();
    renderProductsTable();
    renderCategoriesPanel();
    renderArticlesTable();
  }

  function initAdminPage() {
    if (!$('admin-login-form')) return;

    $('admin-login-form').addEventListener('submit', handleLoginSubmit);

    $('btn-autofill-demo')?.addEventListener('click', () => {
      $('login-email').value = DEMO_ADMIN_EMAIL;
      $('login-password').value = DEMO_ADMIN_PASS;
    });

    $('btn-admin-logout')?.addEventListener('click', () => {
      global.SoleneStorage.clearAdminSession();
      setAuthView();
      global.SoleneUI.showToast('Signed out of Demo Admin Studio.');
    });

    document.querySelectorAll('.admin-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Products filter & add listeners
    $('search-products')?.addEventListener('input', (e) => {
      productSearch = e.target.value;
      renderProductsTable();
    });
    $('filter-product-type')?.addEventListener('change', (e) => {
      productTypeFilter = e.target.value;
      renderProductsTable();
    });
    $('filter-product-category')?.addEventListener('change', (e) => {
      productCatFilter = e.target.value;
      renderProductsTable();
    });
    $('btn-add-product')?.addEventListener('click', () => openProductFormModal(null));

    // Categories add listener
    $('add-category-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = $('new-category-name');
      const groupSelect = $('new-category-group');
      const res = global.SoleneStorage.addCategory(nameInput.value, groupSelect.value);
      if (!res.ok) {
        global.SoleneUI.showToast(res.error, 'error');
      } else {
        nameInput.value = '';
        renderAllAdminPanels();
        global.SoleneUI.showToast(`Category "${res.item.name}" added.`);
      }
    });

    // Articles filter & add listeners
    $('filter-article-status')?.addEventListener('change', (e) => {
      articleStatusFilter = e.target.value;
      renderArticlesTable();
    });
    $('btn-add-article')?.addEventListener('click', () => openArticleFormModal(null));

    // Reset Demo Data
    $('btn-reset-demo-data')?.addEventListener('click', () => {
      openConfirmModal(
        'Reset all demonstration data?',
        'This restores the default Solène products, categories, beauty tips, and sample statistics in localStorage.',
        () => {
          global.SoleneStorage.resetDemoData();
          renderAllAdminPanels();
          global.SoleneUI.showToast('Demonstration data restored to defaults.');
        }
      );
    });

    // Export JSON snapshot
    $('btn-export-json')?.addEventListener('click', () => {
      const snapshot = global.SoleneStorage.exportDemoSnapshot();
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'solene-demo-data.json';
      a.click();
      URL.revokeObjectURL(url);
      global.SoleneUI.showToast('Exported demonstration dataset JSON.');
    });

    setAuthView();
  }

  document.addEventListener('DOMContentLoaded', initAdminPage);
})(window);
