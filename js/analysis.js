/**
 * Solène Beauty Studio — Interactive User Skin Analysis Controller (analysis.html)
 * Handles JPG/PNG validation, live device camera capture, separated engine execution,
 * visual report rendering, personalized catalog matching, and privacy-first saved history.
 */
(function (global) {
  'use strict';

  const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

  let currentImageSrc = null;
  let currentImageName = null;
  let mediaStream = null;
  let latestReport = null;

  const $ = (id) => document.getElementById(id);

  function showUploadError(message) {
    const box = $('upload-error');
    if (!box) return;
    if (!message) {
      box.hidden = true;
      box.textContent = '';
      return;
    }
    box.hidden = false;
    box.textContent = message;
  }

  function stopCameraStream() {
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    const video = $('camera-video');
    if (video) {
      video.srcObject = null;
      video.hidden = true;
    }
    const camControls = $('camera-controls');
    if (camControls) camControls.hidden = true;
  }

  function setPreviewImage(src, label) {
    stopCameraStream();
    showUploadError('');
    currentImageSrc = src;
    currentImageName = label || 'Uploaded facial photo';

    const dropzone = $('upload-dropzone');
    const previewWrap = $('preview-wrapper');
    const previewImg = $('preview-image');
    const filenameEl = $('preview-filename');

    if (dropzone) dropzone.hidden = true;
    if (previewWrap) previewWrap.hidden = false;
    if (previewImg) {
      previewImg.hidden = false;
      previewImg.src = src;
    }
    if (filenameEl) filenameEl.textContent = currentImageName;
  }

  function clearPreviewImage() {
    stopCameraStream();
    currentImageSrc = null;
    currentImageName = null;

    const dropzone = $('upload-dropzone');
    const previewWrap = $('preview-wrapper');
    const previewImg = $('preview-image');
    const fileInput = $('photo-file-input');

    if (previewImg) {
      previewImg.src = '';
      previewImg.hidden = true;
    }
    if (previewWrap) previewWrap.hidden = true;
    if (dropzone) dropzone.hidden = false;
    if (fileInput) fileInput.value = '';
    showUploadError('');
  }

  function handleSelectedFile(file) {
    showUploadError('');
    if (!file) return;

    const extValid = /\.(jpe?g|png)$/i.test(file.name || '');
    if (!ALLOWED_TYPES.includes(file.type) && !extValid) {
      showUploadError(
        'Unsupported image format. Please upload a JPG, JPEG, or PNG facial photo.'
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      showUploadError(
        'Image exceeds the 5 MB size limit. Please choose a smaller photo.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      showUploadError('Unable to read the selected image file. Please try another photo.');
    };
    reader.onload = (ev) => {
      setPreviewImage(ev.target.result, file.name);
      global.SoleneUI?.showToast('Photo loaded locally in your browser.');
    };
    reader.readAsDataURL(file);
  }

  async function startCamera() {
    showUploadError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showUploadError(
        'Camera capture is not supported in this browser or context (HTTPS or localhost is required). Please upload a photo instead.'
      );
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false
      });

      const dropzone = $('upload-dropzone');
      const previewWrap = $('preview-wrapper');
      const previewImg = $('preview-image');
      const video = $('camera-video');
      const camControls = $('camera-controls');
      const filenameEl = $('preview-filename');

      if (dropzone) dropzone.hidden = true;
      if (previewWrap) previewWrap.hidden = false;
      if (previewImg) previewImg.hidden = true;
      if (video) {
        video.hidden = false;
        video.srcObject = mediaStream;
        await video.play();
      }
      if (camControls) camControls.hidden = false;
      if (filenameEl) filenameEl.textContent = 'Live camera preview (not recorded)';
    } catch (err) {
      showUploadError(
        'Camera permission was denied or no camera was detected. You can upload a JPG or PNG photo instead.'
      );
    }
  }

  function captureCameraFrame() {
    const video = $('camera-video');
    if (!video || !mediaStream) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 640;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPreviewImage(dataUrl, 'Camera Capture (Local Session Only)');
    global.SoleneUI?.showToast('Facial photo captured locally.');
  }

  function gatherUserInputs() {
    const skinType = $('input-skin-type')?.value || 'auto';
    const concerns = Array.from(
      document.querySelectorAll('input[name="skin-concern"]:checked')
    ).map((el) => el.value);
    const skinTone = $('input-skin-tone')?.value || 'Medium';
    const undertone = $('input-undertone')?.value || 'Neutral';
    const finish = $('input-finish')?.value || 'Satin';
    const budget = $('input-budget')?.value || 'all';

    return { skinType, concerns, skinTone, undertone, finish, budget };
  }

  function runLoadingSequence() {
    const loadingCard = $('analysis-loading-card');
    const resultsSection = $('results-section');
    const stepItems = Array.from(document.querySelectorAll('#loading-steps li'));
    if (resultsSection) resultsSection.hidden = true;
    if (loadingCard) {
      loadingCard.hidden = false;
      loadingCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 100 : 380;

    return new Promise((resolve) => {
      stepItems.forEach((li) => li.classList.remove('active', 'done'));
      let idx = 0;

      function next() {
        if (idx > 0 && stepItems[idx - 1]) {
          stepItems[idx - 1].classList.remove('active');
          stepItems[idx - 1].classList.add('done');
        }
        if (idx < stepItems.length) {
          stepItems[idx].classList.add('active');
          idx += 1;
          setTimeout(next, delay);
        } else {
          if (loadingCard) loadingCard.hidden = true;
          resolve();
        }
      }
      next();
    });
  }

  function renderRecommendationCards(containerId, items) {
    const container = $(containerId);
    if (!container) return;
    const { escapeHtml, formatPrice, openProductDetailModal } = global.SoleneUI;

    if (!items || items.length === 0) {
      container.innerHTML = `
        <div class="state-box" style="grid-column:1 / -1;">
          <p>No matching products available in the current catalog. Add products in the Admin Dashboard.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items
      .map(
        ({ product, matchScore, matchReason }) => `
        <article class="product-card">
          <div class="product-media">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
            <span class="product-category-tag">${escapeHtml(product.category)}</span>
            <span class="product-type-tag ${product.type === 'Makeup' ? 'makeup' : ''}">${matchScore}% Match</span>
          </div>
          <div class="product-body">
            <div class="product-brand">${escapeHtml(product.brand)}</div>
            <h3 class="product-title">${escapeHtml(product.name)}</h3>
            <div class="match-reason">${escapeHtml(matchReason)}</div>
            <p class="product-desc">${escapeHtml(product.shortDescription || product.description)}</p>
            <div class="product-footer">
              <span class="product-price">${formatPrice(product.price)}</span>
              <button type="button" class="btn btn-secondary btn-sm rec-detail-btn" data-id="${escapeHtml(product.id)}">View Details</button>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    container.querySelectorAll('.rec-detail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hit = items.find((i) => i.product.id === btn.dataset.id);
        if (hit) openProductDetailModal(hit.product);
      });
    });
  }

  function renderReport(report) {
    latestReport = report;
    const { escapeHtml } = global.SoleneUI;
    const resultsSection = $('results-section');
    if (!resultsSection) return;

    resultsSection.hidden = false;

    // Skin Type & Radial Score Ring
    $('result-skin-type').textContent = `${report.skinType} Skin`;
    $('result-summary-text').textContent = report.summaryText;
    $('result-mode-meta').textContent = `${report.mode} · Tone: ${report.preferences.skinTone} (${report.preferences.undertone}) · Finish: ${report.preferences.finish}`;

    const score = report.balanceScore || 78;
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    $('result-score-ring').innerHTML = `
      <svg viewBox="0 0 112 112" class="score-ring" role="img" aria-label="Simulated skin balance score ${score} out of 100">
        <circle cx="56" cy="56" r="${radius}" fill="none" stroke="#E9DCCB" stroke-width="10"/>
        <circle cx="56" cy="56" r="${radius}" fill="none" stroke="#6C7355" stroke-width="10"
          stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}"
          stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 56 56)"/>
        <text x="56" y="54" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="24" font-weight="700" fill="#292B2A">${score}</text>
        <text x="56" y="71" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#595C58">BALANCE</text>
      </svg>
    `;

    // Concern Bars
    const concernsEl = $('result-concerns-list');
    concernsEl.innerHTML = (report.concerns || [])
      .map((c) => {
        const badgeClass =
          c.level === 'Priority Focus'
            ? 'badge-rose'
            : c.level === 'Moderate Focus'
            ? 'badge-beige'
            : 'badge-sage';
        return `
          <div class="metric-row">
            <div class="metric-label">
              <span>${escapeHtml(c.label)}</span>
              <span><span class="badge ${badgeClass}" style="margin-right:6px;">${escapeHtml(c.level)}</span>${c.score}%</span>
            </div>
            <div class="progress-track" role="progressbar" aria-valuenow="${c.score}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(c.label)}">
              <div class="progress-fill" style="width:${c.score}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // Routines
    const renderRoutine = (steps) =>
      (steps || [])
        .map(
          (s, i) => `
          <li class="routine-step">
            <span class="routine-num">${i + 1}</span>
            <div>
              <strong>${escapeHtml(s.step)}</strong>
              <span>${escapeHtml(s.detail)}</span>
            </div>
          </li>
        `
        )
        .join('');

    $('routine-am-list').innerHTML = renderRoutine(report.recommendations.routine.am);
    $('routine-pm-list').innerHTML = renderRoutine(report.recommendations.routine.pm);

    // Product Recs
    renderRecommendationCards('result-skincare-grid', report.recommendations.skincare);
    renderRecommendationCards('result-makeup-grid', report.recommendations.makeup);

    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleRunAnalysis(e) {
    if (e) e.preventDefault();
    showUploadError('');

    if (!currentImageSrc) {
      showUploadError(
        'Please upload a facial photo, capture one with your camera, or select the sample demo portrait before running the analysis.'
      );
      $('upload-dropzone')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const userInputs = gatherUserInputs();
    await runLoadingSequence();

    try {
      const imgEl = $('preview-image');
      const report = await global.SoleneAnalysisEngine.analyzeFace({
        imgElement: imgEl && imgEl.complete ? imgEl : null,
        userInputs
      });

      if (global.SoleneStorage) {
        global.SoleneStorage.recordAnalysisRun(report.skinType, report.topConcernIds);
      }

      renderReport(report);
      global.SoleneUI?.showToast('Simulated skin analysis report ready.');
    } catch (err) {
      showUploadError(err.message || 'Analysis failed. Please try again.');
    }
  }

  function renderSavedHistory() {
    const container = $('saved-history-grid');
    if (!container || !global.SoleneStorage) return;
    const { escapeHtml } = global.SoleneUI;

    const list = global.SoleneStorage.getSavedAnalyses();
    if (list.length === 0) {
      container.innerHTML = `
        <div class="state-box" style="grid-column:1 / -1;">
          <p style="margin:0;">No saved analysis summaries yet. Run a demonstration analysis and click <strong>Save Analysis Summary</strong> to store a privacy-safe report (no facial photo saved).</p>
        </div>
      `;
      return;
    }

    container.innerHTML = list
      .map((item) => {
        const dateStr = new Date(item.timestamp).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
        const topConcerns = (item.concerns || [])
          .slice()
          .sort((a, b) => b.score - a.score)
          .slice(0, 2)
          .map((c) => c.label)
          .join(', ');

        return `
          <article class="history-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="badge badge-sage">${escapeHtml(item.skinType)} Skin</span>
              <span style="font-size:0.78rem; color:var(--text-subtle);">${escapeHtml(dateStr)}</span>
            </div>
            <strong style="font-family:var(--font-heading); font-size:1.1rem;">Balance Score: ${item.balanceScore}/100</strong>
            <p style="font-size:0.84rem; margin:0;">Focus: ${escapeHtml(topConcerns)}</p>
            <div class="history-actions">
              <button type="button" class="btn btn-secondary btn-sm load-history-btn" data-id="${escapeHtml(item.id)}">View Report</button>
              <button type="button" class="btn btn-ghost btn-sm delete-history-btn" data-id="${escapeHtml(item.id)}">Remove</button>
            </div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('.load-history-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const saved = list.find((item) => item.id === btn.dataset.id);
        if (!saved) return;
        const topIds = (saved.concerns || [])
          .slice()
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
          .map((c) => c.id);
        const freshRecs = global.SoleneRecommender.generateRecommendations({
          skinType: saved.skinType,
          topConcernIds: topIds,
          ...(saved.preferences || {})
        });
        renderReport({
          ...saved,
          topConcernIds: topIds,
          recommendations: freshRecs
        });
        global.SoleneUI?.showToast('Loaded saved analysis summary.');
      });
    });

    container.querySelectorAll('.delete-history-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        global.SoleneStorage.deleteSavedAnalysis(btn.dataset.id);
        renderSavedHistory();
        global.SoleneUI?.showToast('Saved summary removed.');
      });
    });
  }

  function initAnalysisPage() {
    if (!$('analysis-form')) return;

    const dropzone = $('upload-dropzone');
    const fileInput = $('photo-file-input');

    // Click & Drag-Drop Upload
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        fileInput.click();
      });
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInput.click();
        }
      });
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        const file = e.dataTransfer?.files?.[0];
        handleSelectedFile(file);
      });
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        handleSelectedFile(file);
      });
    }

    $('btn-browse-photo')?.addEventListener('click', () => fileInput?.click());
    $('btn-open-camera')?.addEventListener('click', startCamera);
    $('btn-capture-frame')?.addEventListener('click', captureCameraFrame);
    $('btn-cancel-camera')?.addEventListener('click', clearPreviewImage);
    $('btn-replace-photo')?.addEventListener('click', () => fileInput?.click());
    $('btn-remove-photo')?.addEventListener('click', () => {
      clearPreviewImage();
      global.SoleneUI?.showToast('Photo removed from session memory.');
    });
    $('btn-use-sample-portrait')?.addEventListener('click', () => {
      setPreviewImage('./assets/images/demo-portrait.svg', 'Sample Studio Demo Portrait');
      global.SoleneUI?.showToast('Loaded sample studio portrait for testing.');
    });

    $('analysis-form')?.addEventListener('submit', handleRunAnalysis);

    $('btn-save-report')?.addEventListener('click', () => {
      if (!latestReport || !global.SoleneStorage) return;
      global.SoleneStorage.saveAnalysisSummary({
        ...latestReport,
        skincareIds: latestReport.recommendations.skincare.map((r) => r.product.id),
        makeupIds: latestReport.recommendations.makeup.map((r) => r.product.id)
      });
      renderSavedHistory();
      global.SoleneUI?.showToast('Analysis summary saved locally (facial photo not stored).');
    });

    $('btn-new-analysis')?.addEventListener('click', () => {
      $('results-section').hidden = true;
      clearPreviewImage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('btn-clear-history')?.addEventListener('click', () => {
      if (!global.SoleneStorage.getSavedAnalyses().length) return;
      global.SoleneStorage.clearSavedAnalyses();
      renderSavedHistory();
      global.SoleneUI?.showToast('All saved analysis summaries cleared.');
    });

    global.addEventListener('beforeunload', stopCameraStream);
    renderSavedHistory();
  }

  document.addEventListener('DOMContentLoaded', initAnalysisPage);
})(window);
