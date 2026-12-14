/**
 * Solène Beauty Studio — Modular Facial Skin Analysis Engine
 *
 * ARCHITECTURE NOTE:
 * This module is intentionally isolated so a real backend AI or computer-vision API
 * can be connected in the future without rewriting UI code.
 *
 * IMPORTANT TRANSPARENCY & PRIVACY:
 * - Current mode is 'simulated' (local browser heuristic + guided user preferences).
 * - Facial images are NEVER transmitted to external servers without explicit user consent.
 * - Outputs are informational beauty assessments, NOT medical diagnoses.
 */
(function (global) {
  'use strict';

  const config = {
    mode: 'simulated', // Future integration: 'remote-ai-api'
    remoteEndpoint: null, // Must remain null unless explicitly configured + consented
    version: '1.0-demo'
  };

  /**
   * Lightweight local canvas sampler to inspect general lighting & warmth locally.
   * Wrapped in try/catch so it degrades gracefully if browser file:// CORS blocks getImageData.
   */
  function sampleImageLocally(imgElement) {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        const size = 64;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(imgElement, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let lumSqSum = 0;
        let lumSum = 0;
        const count = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          rSum += r;
          gSum += g;
          bSum += b;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          lumSum += lum;
          lumSqSum += lum * lum;
        }

        const avgR = rSum / count;
        const avgG = gSum / count;
        const avgB = bSum / count;
        const avgLum = lumSum / count;
        const variance = Math.max(0, lumSqSum / count - avgLum * avgLum);
        const contrast = Math.sqrt(variance);

        resolve({
          sampled: true,
          brightness: Math.round((avgLum / 255) * 100),
          contrast: Math.round(contrast),
          warmthRatio: Number(((avgR - avgB) / 255).toFixed(2)),
          rednessIndex: Number(((avgR - avgG) / 255).toFixed(2)),
          seed: Math.round(avgR * 7 + avgG * 13 + avgB * 19 + contrast * 3)
        });
      } catch (_) {
        // Fallback deterministic seed when pixel sampling isn't accessible
        resolve({
          sampled: false,
          brightness: 68,
          contrast: 34,
          warmthRatio: 0.14,
          rednessIndex: 0.09,
          seed: 421
        });
      }
    });
  }

  function seededRange(seed, offset, min, max) {
    const x = Math.sin(seed * 0.017 + offset * 1.91) * 10000;
    const frac = x - Math.floor(x);
    return Math.round(min + frac * (max - min));
  }

  function classifySkinType(metrics, preferredType) {
    if (preferredType && preferredType !== 'auto') {
      return preferredType;
    }
    // Simulated heuristic based on local brightness/contrast variation
    if (metrics.contrast > 46 && metrics.brightness > 62) return 'Oily';
    if (metrics.contrast < 26 && metrics.brightness < 54) return 'Dry';
    if (metrics.seed % 4 === 0) return 'Normal';
    return 'Combination';
  }

  function buildConditionSummary(skinType, concernList, lightingNote) {
    const topTwo = [...concernList]
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((c) => c.label.toLowerCase());

    const typeGuidance = {
      Oily:
        'Your simulated assessment points toward active oil production across central facial zones. Focusing on lightweight gel hydration, gentle clarifying toners, and oil-balancing serums can help maintain a fresh, refined finish.',
      Dry:
        'Your simulated profile highlights moisture-thirsty skin that benefits from barrier-nourishing lipids. Prioritizing creamy low-pH cleansers, ceramides, and dewy makeup finishes helps maintain lasting comfort.',
      Combination:
        'Your simulated profile suggests a classic combination pattern—slightly more shine along the T-zone with calmer, drier cheeks. Balanced hydration and targeted pore care work best without over-stripping.',
      Normal:
        'Your simulated assessment indicates a generally well-balanced baseline. Consistent gentle cleansing, antioxidant protection, and daily broad-spectrum sunscreen will help preserve radiance.'
    };

    return `${typeGuidance[skinType] || typeGuidance.Combination} Primary visual focus areas for your beauty routine are ${topTwo.join(' and ')}. ${lightingNote}`;
  }

  /**
   * Primary async analysis entrypoint.
   * Future real AI integration can branch on `config.mode === 'remote-ai-api' && options.consentGiven`.
   */
  async function analyzeFace(options) {
    const {
      imgElement,
      userInputs = {},
      consentForExternalApi = false
    } = options || {};

    // Privacy guard for future remote API mode
    if (config.mode === 'remote-ai-api' && !consentForExternalApi) {
      throw new Error('Explicit user consent is required before sending facial images externally.');
    }

    const metrics = imgElement
      ? await sampleImageLocally(imgElement)
      : { sampled: false, brightness: 66, contrast: 32, warmthRatio: 0.12, rednessIndex: 0.08, seed: 317 };

    const skinType = classifySkinType(metrics, userInputs.skinType);
    const chosenConcerns = Array.isArray(userInputs.concerns) ? userInputs.concerns : [];

    // Build transparent simulated scores (0–100 intensity: higher = more attention recommended)
    const concernDefinitions = global.SoleneData ? global.SoleneData.SKIN_CONCERNS : [];
    const concerns = concernDefinitions.map((c, idx) => {
      let base = seededRange(metrics.seed, idx + 1, 22, 54);

      if (skinType === 'Oily' && (c.id === 'pores' || c.id === 'acne' || c.id === 'dryness_oiliness')) {
        base += 18;
      } else if (skinType === 'Dry' && (c.id === 'dryness_oiliness' || c.id === 'fine_lines' || c.id === 'redness')) {
        base += 16;
      } else if (skinType === 'Combination' && (c.id === 'pores' || c.id === 'dryness_oiliness' || c.id === 'uneven_tone')) {
        base += 14;
      }

      // Give clear weight to concerns the user explicitly noted
      if (chosenConcerns.includes(c.id)) {
        base = Math.max(base + 22, 68);
      }

      const score = Math.max(15, Math.min(92, base));
      let level = 'Low Focus';
      if (score >= 68) level = 'Priority Focus';
      else if (score >= 46) level = 'Moderate Focus';

      return {
        id: c.id,
        label: c.label,
        score,
        level
      };
    });

    const avgIntensity =
      concerns.reduce((sum, item) => sum + item.score, 0) / Math.max(1, concerns.length);
    const balanceScore = Math.max(54, Math.min(94, Math.round(108 - avgIntensity * 0.65)));

    let lightingNote = 'Image lighting appeared balanced for this visual demonstration.';
    if (metrics.brightness < 38) {
      lightingNote = 'Tip: Your photo looked slightly dim—bright natural window light gives clearer visual checks.';
    } else if (metrics.brightness > 84) {
      lightingNote = 'Tip: Your photo had strong highlights—soft diffused daylight works best for visual evaluation.';
    }

    const topConcernIds = [...concerns]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((c) => c.id);

    const preferences = {
      skinTone: userInputs.skinTone || 'Medium',
      undertone: userInputs.undertone || 'Neutral',
      finish: userInputs.finish || 'Satin',
      budget: userInputs.budget || 'all'
    };

    const recommendations = global.SoleneRecommender
      ? global.SoleneRecommender.generateRecommendations({
          skinType,
          topConcernIds,
          ...preferences
        })
      : { skincare: [], makeup: [], routine: { am: [], pm: [] } };

    return {
      id: 'ana-' + Date.now(),
      timestamp: new Date().toISOString(),
      mode: 'Simulated Demonstration Engine',
      isMedicalDiagnosis: false,
      skinType,
      balanceScore,
      concerns,
      topConcernIds,
      summaryText: buildConditionSummary(skinType, concerns, lightingNote),
      localLightingCheck: {
        sampled: metrics.sampled,
        brightness: metrics.brightness
      },
      preferences,
      recommendations
    };
  }

  global.SoleneAnalysisEngine = {
    config,
    analyzeFace
  };
})(window);
