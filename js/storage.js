/**
 * Solène Beauty Studio — Browser localStorage Data Manager
 * Handles CRUD operations without a backend database and includes safe fallbacks and reset support.
 */
(function (global) {
  'use strict';

  const KEYS = {
    PRODUCTS: 'solene_products_v1',
    CATEGORIES: 'solene_categories_v1',
    ARTICLES: 'solene_articles_v1',
    ANALYSES: 'solene_saved_analyses_v1',
    STATS: 'solene_demo_stats_v1',
    ADMIN_SESSION: 'solene_admin_demo_session_v1'
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeRead(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return clone(fallback);
      return JSON.parse(raw);
    } catch (err) {
      console.warn('[SoleneStorage] Failed reading key:', key, err);
      return clone(fallback);
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('[SoleneStorage] Storage write failed (quota or privacy mode):', err);
      return false;
    }
  }

  function ensureSeeded() {
    if (!global.SoleneData) return;
    if (!global.localStorage.getItem(KEYS.PRODUCTS)) {
      safeWrite(KEYS.PRODUCTS, global.SoleneData.INITIAL_PRODUCTS);
    }
    if (!global.localStorage.getItem(KEYS.CATEGORIES)) {
      safeWrite(KEYS.CATEGORIES, global.SoleneData.INITIAL_CATEGORIES);
    }
    if (!global.localStorage.getItem(KEYS.ARTICLES)) {
      safeWrite(KEYS.ARTICLES, global.SoleneData.INITIAL_ARTICLES);
    }
    if (!global.localStorage.getItem(KEYS.STATS)) {
      safeWrite(KEYS.STATS, global.SoleneData.INITIAL_DEMO_STATS);
    }
    if (!global.localStorage.getItem(KEYS.ANALYSES)) {
      safeWrite(KEYS.ANALYSES, []);
    }
  }

  // Products CRUD
  function getProducts() {
    ensureSeeded();
    return safeRead(KEYS.PRODUCTS, global.SoleneData.INITIAL_PRODUCTS);
  }

  function saveProducts(list) {
    return safeWrite(KEYS.PRODUCTS, list);
  }

  function upsertProduct(product) {
    const products = getProducts();
    const idx = products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      products[idx] = { ...products[idx], ...product };
    } else {
      const newProduct = {
        ...product,
        id: product.id || 'prod-' + Date.now()
      };
      products.unshift(newProduct);
    }
    saveProducts(products);
    return products;
  }

  function deleteProduct(id) {
    const products = getProducts().filter((p) => p.id !== id);
    saveProducts(products);
    return products;
  }

  // Categories CRUD
  function getCategories() {
    ensureSeeded();
    return safeRead(KEYS.CATEGORIES, global.SoleneData.INITIAL_CATEGORIES);
  }

  function saveCategories(list) {
    return safeWrite(KEYS.CATEGORIES, list);
  }

  function addCategory(name, group) {
    const trimmed = name.trim();
    if (!trimmed) return { ok: false, error: 'Category name is required.' };
    const categories = getCategories();
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return { ok: false, error: 'A category with that name already exists.' };
    }
    const item = {
      id: 'cat-' + Date.now(),
      name: trimmed,
      group: group === 'Makeup' ? 'Makeup' : 'Skincare'
    };
    categories.push(item);
    saveCategories(categories);
    return { ok: true, item };
  }

  function renameCategory(id, newName) {
    const trimmed = newName.trim();
    if (!trimmed) return { ok: false, error: 'New category name cannot be empty.' };
    const categories = getCategories();
    const target = categories.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Category not found.' };
    const oldName = target.name;
    if (
      categories.some(
        (c) => c.id !== id && c.name.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      return { ok: false, error: 'Another category already uses this name.' };
    }
    target.name = trimmed;
    saveCategories(categories);

    // Sync existing products in that category
    const products = getProducts().map((p) =>
      p.category === oldName ? { ...p, category: trimmed } : p
    );
    saveProducts(products);
    return { ok: true };
  }

  function deleteCategory(id) {
    const categories = getCategories();
    const target = categories.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Category not found.' };
    const productsInCategory = getProducts().filter((p) => p.category === target.name);
    if (productsInCategory.length > 0) {
      return {
        ok: false,
        error: `Cannot delete "${target.name}" while ${productsInCategory.length} product(s) use it. Reassign those products first.`
      };
    }
    saveCategories(categories.filter((c) => c.id !== id));
    return { ok: true };
  }

  // Articles CRUD
  function getArticles() {
    ensureSeeded();
    return safeRead(KEYS.ARTICLES, global.SoleneData.INITIAL_ARTICLES);
  }

  function saveArticles(list) {
    return safeWrite(KEYS.ARTICLES, list);
  }

  function upsertArticle(article) {
    const articles = getArticles();
    const idx = articles.findIndex((a) => a.id === article.id);
    if (idx >= 0) {
      articles[idx] = { ...articles[idx], ...article };
    } else {
      articles.unshift({
        ...article,
        id: article.id || 'art-' + Date.now(),
        date: article.date || new Date().toISOString().slice(0, 10)
      });
    }
    saveArticles(articles);
    return articles;
  }

  function deleteArticle(id) {
    const articles = getArticles().filter((a) => a.id !== id);
    saveArticles(articles);
    return articles;
  }

  // Saved User Analyses (never persists facial photos by default for privacy)
  function getSavedAnalyses() {
    ensureSeeded();
    return safeRead(KEYS.ANALYSES, []);
  }

  function saveAnalysisSummary(summary) {
    const list = getSavedAnalyses();
    const sanitized = {
      id: summary.id || 'ana-' + Date.now(),
      timestamp: summary.timestamp || new Date().toISOString(),
      mode: summary.mode || 'Simulated Demonstration',
      skinType: summary.skinType,
      balanceScore: summary.balanceScore,
      concerns: summary.concerns,
      summaryText: summary.summaryText,
      preferences: summary.preferences,
      skincareIds: summary.skincareIds || [],
      makeupIds: summary.makeupIds || []
    };
    list.unshift(sanitized);
    safeWrite(KEYS.ANALYSES, list.slice(0, 20));
    return sanitized;
  }

  function deleteSavedAnalysis(id) {
    const list = getSavedAnalyses().filter((item) => item.id !== id);
    safeWrite(KEYS.ANALYSES, list);
    return list;
  }

  function clearSavedAnalyses() {
    safeWrite(KEYS.ANALYSES, []);
  }

  // Demo Analytics Stats
  function getStats() {
    ensureSeeded();
    return safeRead(KEYS.STATS, global.SoleneData.INITIAL_DEMO_STATS);
  }

  function recordAnalysisRun(skinType, topConcernIds) {
    const stats = getStats();
    stats.totalAnalyses = (stats.totalAnalyses || 0) + 1;
    if (stats.skinTypeCounts && stats.skinTypeCounts[skinType] !== undefined) {
      stats.skinTypeCounts[skinType] += 1;
    }
    (topConcernIds || []).forEach((cid) => {
      if (stats.concernCounts && stats.concernCounts[cid] !== undefined) {
        stats.concernCounts[cid] += 1;
      }
    });
    safeWrite(KEYS.STATS, stats);
    return stats;
  }

  // Demo Admin Session (Clearly demonstration-only, not production auth)
  function getAdminSession() {
    try {
      const raw = global.sessionStorage.getItem(KEYS.ADMIN_SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setAdminSession(email) {
    try {
      global.sessionStorage.setItem(
        KEYS.ADMIN_SESSION,
        JSON.stringify({ email, loggedInAt: new Date().toISOString(), demoOnly: true })
      );
    } catch (_) {}
  }

  function clearAdminSession() {
    try {
      global.sessionStorage.removeItem(KEYS.ADMIN_SESSION);
    } catch (_) {}
  }

  // Reset all demonstration data
  function resetDemoData() {
    if (!global.SoleneData) return false;
    safeWrite(KEYS.PRODUCTS, global.SoleneData.INITIAL_PRODUCTS);
    safeWrite(KEYS.CATEGORIES, global.SoleneData.INITIAL_CATEGORIES);
    safeWrite(KEYS.ARTICLES, global.SoleneData.INITIAL_ARTICLES);
    safeWrite(KEYS.STATS, global.SoleneData.INITIAL_DEMO_STATS);
    safeWrite(KEYS.ANALYSES, []);
    return true;
  }

  function exportDemoSnapshot() {
    return {
      exportedAt: new Date().toISOString(),
      products: getProducts(),
      categories: getCategories(),
      articles: getArticles(),
      stats: getStats(),
      savedAnalyses: getSavedAnalyses()
    };
  }

  global.SoleneStorage = {
    ensureSeeded,
    getProducts,
    upsertProduct,
    deleteProduct,
    getCategories,
    addCategory,
    renameCategory,
    deleteCategory,
    getArticles,
    upsertArticle,
    deleteArticle,
    getSavedAnalyses,
    saveAnalysisSummary,
    deleteSavedAnalysis,
    clearSavedAnalyses,
    getStats,
    recordAnalysisRun,
    getAdminSession,
    setAdminSession,
    clearAdminSession,
    resetDemoData,
    exportDemoSnapshot
  };
})(window);
