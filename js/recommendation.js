/**
 * Solène Beauty Studio — Personalized Skincare & Makeup Recommendation Engine
 * Evaluates products stored live in SoleneStorage rather than hardcoded product cards.
 */
(function (global) {
  'use strict';

  function matchesBudget(price, budget) {
    if (!budget || budget === 'all') return true;
    if (budget === 'accessible') return price <= 30;
    if (budget === 'mid') return price > 25 && price <= 45;
    if (budget === 'luxury') return price >= 38;
    return true;
  }

  function scoreProduct(product, profile) {
    let score = 45;
    const reasons = [];

    const skinType = profile.skinType || 'Combination';
    const selectedConcerns = profile.topConcernIds || [];
    const finishPref = profile.finish || 'Satin';
    const skinTone = profile.skinTone || 'Medium';
    const undertone = profile.undertone || 'Neutral';
    const budget = profile.budget || 'all';

    // Skin type compatibility
    if (Array.isArray(product.skinTypes) && product.skinTypes.includes(skinType)) {
      score += 24;
      reasons.push(`Suited for ${skinType} skin`);
    }

    // Concern overlap
    const matchedConcerns = (product.concerns || []).filter((c) =>
      selectedConcerns.includes(c)
    );
    if (matchedConcerns.length > 0) {
      score += Math.min(24, matchedConcerns.length * 10);
      const labelMap = {};
      (global.SoleneData?.SKIN_CONCERNS || []).forEach((c) => {
        labelMap[c.id] = c.label;
      });
      const firstLabel = labelMap[matchedConcerns[0]] || matchedConcerns[0];
      reasons.push(`Targets ${firstLabel.toLowerCase()}`);
    }

    // Makeup finish & tone match
    if (product.type === 'Makeup') {
      if (product.finish && product.finish.toLowerCase() === finishPref.toLowerCase()) {
        score += 10;
        reasons.push(`${product.finish} finish match`);
      }
      if (
        Array.isArray(product.tones) &&
        (product.tones.includes('All') || product.tones.includes(skinTone))
      ) {
        score += 5;
      }
      if (
        Array.isArray(product.undertones) &&
        product.undertones.includes(undertone)
      ) {
        score += 4;
        reasons.push(`${undertone} undertone friendly`);
      }
    }

    // Budget preference boost
    if (matchesBudget(Number(product.price), budget)) {
      score += 6;
    } else {
      score -= 8;
    }

    // Curated studio pick slight boost
    if (product.recommended) {
      score += 4;
    }

    const cappedScore = Math.max(58, Math.min(98, Math.round(score)));
    const reasonText =
      reasons.length > 0
        ? reasons.slice(0, 2).join(' · ')
        : `Balanced daily pick for ${skinType} skin`;

    return {
      product,
      matchScore: cappedScore,
      matchReason: reasonText
    };
  }

  function pickDiverseTop(scoredList, limit) {
    const sorted = [...scoredList].sort((a, b) => b.matchScore - a.matchScore);
    const chosen = [];
    const seenCategories = new Set();

    // First pass: prefer distinct categories for a complete routine
    for (const item of sorted) {
      if (chosen.length >= limit) break;
      if (!seenCategories.has(item.product.category)) {
        chosen.push(item);
        seenCategories.add(item.product.category);
      }
    }
    // Second pass: fill remaining slots if needed
    for (const item of sorted) {
      if (chosen.length >= limit) break;
      if (!chosen.includes(item)) {
        chosen.push(item);
      }
    }
    return chosen;
  }

  function buildRoutine(skinType, topConcernIds, skincareRecs) {
    const findByCat = (cat) => {
      const hit = skincareRecs.find((r) => r.product.category === cat);
      return hit ? hit.product.name : null;
    };

    const am = [
      {
        step: 'Gentle Cleanse',
        detail:
          findByCat('Cleanser') ||
          (skinType === 'Dry'
            ? 'Lukewarm water rinse or mild cream cleanser'
            : 'Low-pH gentle gel or oat milk cleanser')
      },
      {
        step: 'Balance & Tone',
        detail:
          findByCat('Toner') ||
          'Alcohol-free hydrating toner to prep skin for serums'
      },
      {
        step: 'Targeted Treatment',
        detail:
          findByCat('Serum') ||
          (topConcernIds.includes('dark_spots')
            ? 'Antioxidant Vitamin C brightening serum'
            : 'Lightweight Niacinamide balancing serum')
      },
      {
        step: 'Moisturize',
        detail:
          findByCat('Moisturizer') ||
          (skinType === 'Oily'
            ? 'Oil-free hydrating gel cream'
            : 'Ceramide-rich barrier moisturizer')
      },
      {
        step: 'Daily Sun Protection',
        detail:
          findByCat('Sunscreen') ||
          'Broad-spectrum SPF 50+ sunscreen (two finger-lengths)'
      }
    ];

    const pm = [
      {
        step: 'Thorough Cleanse',
        detail:
          'Remove daily SPF and makeup gently with ' +
          (findByCat('Cleanser') || 'a soothing low-pH cleanser')
      },
      {
        step: 'Calm & Replenish',
        detail:
          findByCat('Toner') ||
          'Press hydrating essence toner onto damp skin'
      },
      {
        step: 'Evening Focus Serum',
        detail:
          topConcernIds.includes('acne') || topConcernIds.includes('pores')
            ? 'Clarifying Niacinamide + Zinc serum on congestion-prone zones'
            : 'Barrier-soothing or brightening treatment serum'
      },
      {
        step: 'Overnight Barrier Lock',
        detail:
          skinType === 'Oily'
            ? 'Breathable Aqua Dew gel moisturizer to seal hydration'
            : 'Ceramide Cloud Barrier Cream to comfort skin overnight'
      }
    ];

    return { am, pm };
  }

  function generateRecommendations(profile) {
    const allProducts = global.SoleneStorage ? global.SoleneStorage.getProducts() : [];
    const skincarePool = allProducts.filter((p) => p.type === 'Skincare');
    const makeupPool = allProducts.filter((p) => p.type === 'Makeup');

    const skincareScored = skincarePool.map((p) => scoreProduct(p, profile));
    const makeupScored = makeupPool.map((p) => scoreProduct(p, profile));

    const skincare = pickDiverseTop(skincareScored, 4);
    const makeup = pickDiverseTop(makeupScored, 3);
    const routine = buildRoutine(
      profile.skinType,
      profile.topConcernIds || [],
      skincare
    );

    return {
      skincare,
      makeup,
      routine
    };
  }

  global.SoleneRecommender = {
    generateRecommendations,
    scoreProduct
  };
})(window);
