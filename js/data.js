/**
 * Solène Beauty Studio — Initial Demonstration Dataset
 * All data here seeds browser localStorage and can be modified or reset via the Admin Dashboard.
 */
(function (global) {
  'use strict';

  const SKIN_TYPES = ['Oily', 'Dry', 'Combination', 'Normal'];

  const SKIN_CONCERNS = [
    { id: 'acne', label: 'Acne & Blemishes' },
    { id: 'dark_spots', label: 'Dark Spots & Hyperpigmentation' },
    { id: 'pores', label: 'Visible Pores' },
    { id: 'uneven_tone', label: 'Uneven Skin Tone' },
    { id: 'fine_lines', label: 'Fine Lines' },
    { id: 'redness', label: 'Skin Redness' },
    { id: 'dryness_oiliness', label: 'Dryness & Oiliness Balance' }
  ];

  const INITIAL_CATEGORIES = [
    { id: 'cat-cleanser', name: 'Cleanser', group: 'Skincare' },
    { id: 'cat-toner', name: 'Toner', group: 'Skincare' },
    { id: 'cat-serum', name: 'Serum', group: 'Skincare' },
    { id: 'cat-moisturizer', name: 'Moisturizer', group: 'Skincare' },
    { id: 'cat-sunscreen', name: 'Sunscreen', group: 'Skincare' },
    { id: 'cat-foundation', name: 'Foundation', group: 'Makeup' },
    { id: 'cat-concealer', name: 'Concealer', group: 'Makeup' },
    { id: 'cat-powder', name: 'Powder', group: 'Makeup' },
    { id: 'cat-lip', name: 'Lip Products', group: 'Makeup' }
  ];

  const STUDIO_IMAGE_PRESETS = [
    { label: 'Oat Milk Cleanser', path: './assets/images/product-cleanser.svg' },
    { label: 'Chamomile Toner', path: './assets/images/product-toner.svg' },
    { label: 'Niacinamide Serum', path: './assets/images/product-serum-niacinamide.svg' },
    { label: 'Radiance C Serum', path: './assets/images/product-serum-vitc.svg' },
    { label: 'Aqua Dew Gel Cream', path: './assets/images/product-moisturizer-gel.svg' },
    { label: 'Ceramide Barrier Balm', path: './assets/images/product-moisturizer-barrier.svg' },
    { label: 'Invisible Sunscreen', path: './assets/images/product-sunscreen.svg' },
    { label: 'Silk Veil Foundation', path: './assets/images/product-foundation.svg' },
    { label: 'Soft Focus Concealer', path: './assets/images/product-concealer.svg' },
    { label: 'Velvet Blur Powder', path: './assets/images/product-powder.svg' },
    { label: 'Rosewood Lip Tint', path: './assets/images/product-lip-tint.svg' },
    { label: 'Peptide Lip Balm', path: './assets/images/product-lip-balm.svg' }
  ];

  const BLOG_IMAGE_PRESETS = [
    { label: 'AM & PM Routine', path: './assets/images/blog-routine.svg' },
    { label: 'Skin Types Guide', path: './assets/images/blog-skin-types.svg' },
    { label: 'Sunscreen Guide', path: './assets/images/blog-sunscreen.svg' },
    { label: 'Makeup Tips', path: './assets/images/blog-makeup.svg' },
    { label: 'Skincare Mistakes', path: './assets/images/blog-mistakes.svg' }
  ];

  const INITIAL_PRODUCTS = [
    {
      id: 'prod-01',
      name: 'Oat Milk Cloud Cleanser',
      brand: 'Solène Botanicals',
      type: 'Skincare',
      category: 'Cleanser',
      price: 26,
      image: './assets/images/product-cleanser.svg',
      shortDescription: 'Low-pH creamy oat and centella wash that lifts impurities without stripping moisture.',
      description: 'Formulated with colloidal oat extract, centella asiatica, and gentle amino surfactants. Leaves sensitive, dry, and combination skin calm, soft, and balanced after rinsing.',
      skinTypes: ['Dry', 'Combination', 'Normal'],
      concerns: ['redness', 'dryness_oiliness'],
      finish: 'Natural',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-02',
      name: 'Chamomile Pore-Refining Toner',
      brand: 'Solène Botanicals',
      type: 'Skincare',
      category: 'Toner',
      price: 29,
      image: './assets/images/product-toner.svg',
      shortDescription: 'Alcohol-free PHA and chamomile essence that gently smooths texture and hydrates.',
      description: 'Combines 2% gluconolactone (PHA) with soothing chamomile flower water and panthenol to visibly refine pores while keeping the skin barrier comfortable.',
      skinTypes: ['Oily', 'Combination', 'Normal'],
      concerns: ['pores', 'acne', 'uneven_tone'],
      finish: 'Natural',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-03',
      name: 'Niacinamide 10% + Zinc Balancing Serum',
      brand: 'Maison Clara',
      type: 'Skincare',
      category: 'Serum',
      price: 38,
      image: './assets/images/product-serum-niacinamide.svg',
      shortDescription: 'Featherlight clarifying serum designed to reduce excess shine and minimize pore look.',
      description: 'Powered by 10% niacinamide, 1% zinc PCA, and green tea polyphenols to help balance T-zone oiliness, calm blemish-prone areas, and support a smoother skin tone.',
      skinTypes: ['Oily', 'Combination'],
      concerns: ['acne', 'pores', 'dryness_oiliness', 'redness'],
      finish: 'Matte',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-04',
      name: 'Radiance C + Ferulic Brightening Drops',
      brand: 'Lumina Apothecary',
      type: 'Skincare',
      category: 'Serum',
      price: 48,
      image: './assets/images/product-serum-vitc.svg',
      shortDescription: 'Stabilized 12% vitamin C serum targeting dullness, dark spots, and early fine lines.',
      description: 'An antioxidant-rich daily serum blending ethylated ascorbic acid, ferulic acid, and squalane to visibly brighten post-blemish marks and promote even luminosity.',
      skinTypes: ['Dry', 'Combination', 'Normal'],
      concerns: ['dark_spots', 'uneven_tone', 'fine_lines'],
      finish: 'Dewy',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-05',
      name: 'Aqua Dew Oil-Free Gel Moisturizer',
      brand: 'Solène Botanicals',
      type: 'Skincare',
      category: 'Moisturizer',
      price: 34,
      image: './assets/images/product-moisturizer-gel.svg',
      shortDescription: 'Cooling hyaluronic acid and birch sap gel cream for weightless all-day hydration.',
      description: 'Absorbs cleanly with zero greasy residue. Ideal for oily and combination skin seeking bounce, moisture retention, and shine control underneath makeup.',
      skinTypes: ['Oily', 'Combination', 'Normal'],
      concerns: ['dryness_oiliness', 'pores', 'acne'],
      finish: 'Satin',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-06',
      name: 'Ceramide Cloud Barrier Cream',
      brand: 'Solène Botanicals',
      type: 'Skincare',
      category: 'Moisturizer',
      price: 42,
      image: './assets/images/product-moisturizer-barrier.svg',
      shortDescription: 'Cushiony triple-ceramide moisturizer that comforts dryness, redness, and fine lines.',
      description: 'Enriched with skin-identical ceramides NP/AP/EOP, shea esters, and peptides to replenish moisture barriers and soften tight or flaky skin overnight.',
      skinTypes: ['Dry', 'Normal', 'Combination'],
      concerns: ['dryness_oiliness', 'redness', 'fine_lines'],
      finish: 'Dewy',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-07',
      name: 'Invisible Botanical Fluid SPF 50+ PA++++',
      brand: 'Soleil Studio',
      type: 'Skincare',
      category: 'Sunscreen',
      price: 32,
      image: './assets/images/product-sunscreen.svg',
      shortDescription: 'Zero white-cast daily UV serum-milk that layers effortlessly under foundation.',
      description: 'Broad-spectrum chemical-hybrid UV protection infused with niacinamide and ectoin. Helps defend against dark spots and premature fine lines across every skin tone.',
      skinTypes: ['Oily', 'Dry', 'Combination', 'Normal'],
      concerns: ['dark_spots', 'fine_lines', 'uneven_tone', 'redness'],
      finish: 'Satin',
      tones: ['All'],
      recommended: true
    },
    {
      id: 'prod-08',
      name: 'Silk Veil Breathable Skin Foundation',
      brand: 'Atelier Velours',
      type: 'Makeup',
      category: 'Foundation',
      price: 46,
      image: './assets/images/product-foundation.svg',
      shortDescription: 'Buildable medium-coverage foundation with squalane for a natural second-skin finish.',
      description: 'Available in 28 undertone-balanced shades (Warm, Neutral, Cool). Evens out redness and discoloration without settling into fine lines or clinging to dry patches.',
      skinTypes: ['Dry', 'Combination', 'Normal'],
      concerns: ['uneven_tone', 'redness', 'dark_spots', 'fine_lines'],
      finish: 'Satin',
      tones: ['Fair', 'Light', 'Medium', 'Tan', 'Deep'],
      undertones: ['Warm', 'Neutral', 'Cool'],
      recommended: true
    },
    {
      id: 'prod-09',
      name: 'Soft Focus Serum Concealer',
      brand: 'Atelier Velours',
      type: 'Makeup',
      category: 'Concealer',
      price: 28,
      image: './assets/images/product-concealer.svg',
      shortDescription: 'Crease-resistant botanical concealer for dark spots, under-eyes, and blemishes.',
      description: 'Infused with caffeine and arnica to brighten shadowed areas and seamlessly blur blemishes without caking. Self-setting formula suited to all skin types.',
      skinTypes: ['Oily', 'Dry', 'Combination', 'Normal'],
      concerns: ['dark_spots', 'acne', 'uneven_tone', 'redness'],
      finish: 'Natural',
      tones: ['Fair', 'Light', 'Medium', 'Tan', 'Deep'],
      undertones: ['Warm', 'Neutral', 'Cool'],
      recommended: true
    },
    {
      id: 'prod-10',
      name: 'Velvet Blur Translucent Loose Powder',
      brand: 'Maison Clara',
      type: 'Makeup',
      category: 'Powder',
      price: 36,
      image: './assets/images/product-powder.svg',
      shortDescription: 'Talc-free silk-milled setting powder that softens visible pores and tames T-zone shine.',
      description: 'Finely milled rice starch and micro-silica veil sets makeup smoothly for up to 10 hours with zero flashback and a soft-matte editorial finish.',
      skinTypes: ['Oily', 'Combination', 'Normal'],
      concerns: ['pores', 'dryness_oiliness', 'acne'],
      finish: 'Matte',
      tones: ['Fair', 'Light', 'Medium', 'Tan', 'Deep'],
      undertones: ['Warm', 'Neutral', 'Cool'],
      recommended: true
    },
    {
      id: 'prod-11',
      name: 'Rosewood Velvet Serum Lip Tint',
      brand: 'Atelier Velours',
      type: 'Makeup',
      category: 'Lip Products',
      price: 24,
      image: './assets/images/product-lip-tint.svg',
      shortDescription: 'Weightless terracotta-rose lip tint enriched with camellia oil for softly blurred color.',
      description: 'Delivers a flattering, buildable wash of dusty rose and warm terracotta tones that complement warm, neutral, and cool undertones alike.',
      skinTypes: ['Oily', 'Dry', 'Combination', 'Normal'],
      concerns: ['uneven_tone', 'dryness_oiliness'],
      finish: 'Satin',
      tones: ['Fair', 'Light', 'Medium', 'Tan', 'Deep'],
      undertones: ['Warm', 'Neutral', 'Cool'],
      recommended: true
    },
    {
      id: 'prod-12',
      name: 'Peptide Dew Conditioning Lip Balm',
      brand: 'Solène Botanicals',
      type: 'Makeup',
      category: 'Lip Products',
      price: 20,
      image: './assets/images/product-lip-balm.svg',
      shortDescription: 'Cushiony sheer-tinted peptide balm that smooths dry lips with subtle glass-like sheen.',
      description: 'Formulated with tri-peptides, cupuaçu butter, and vitamin E to restore dry lips while giving a fresh, everyday dewy finish.',
      skinTypes: ['Dry', 'Normal', 'Combination'],
      concerns: ['dryness_oiliness', 'fine_lines'],
      finish: 'Dewy',
      tones: ['Fair', 'Light', 'Medium', 'Tan', 'Deep'],
      undertones: ['Warm', 'Neutral', 'Cool'],
      recommended: false
    }
  ];

  const INITIAL_ARTICLES = [
    {
      id: 'art-01',
      title: 'How to Build a Calm AM & PM Skincare Routine',
      category: 'Skincare Routines',
      author: 'Claire Moreau, Beauty Editor',
      readTime: '4 min read',
      date: '2026-11-28',
      status: 'Published',
      image: './assets/images/blog-routine.svg',
      excerpt: 'A gentle four-step ritual beats an overcrowded shelf every time. Learn how to layer cleanser, treatment, moisturizer, and SPF without overwhelming your barrier.',
      content: [
        'Great skincare does not require ten complicated bottles. Starting with a focused routine helps your skin stay calm and lets you observe what actually works.',
        'In the morning, focus on protection: cleanse lightly (or rinse with lukewarm water if your skin is dry), apply a targeted antioxidant or balancing serum, seal with moisturizer, and finish with broad-spectrum SPF 30 or higher.',
        'In the evening, focus on recovery: thoroughly remove sunscreen and makeup, treat one primary concern at a time, and replenish hydration with a barrier-supporting cream.',
        'Introduce only one new product every two weeks so you can easily spot what agrees with your skin.'
      ]
    },
    {
      id: 'art-02',
      title: 'Understanding Different Skin Types: Oily, Dry, Combination & Normal',
      category: 'Skin Basics',
      author: 'Nadia Tan, Cosmetic Formulator',
      readTime: '5 min read',
      date: '2026-11-19',
      status: 'Published',
      image: './assets/images/blog-skin-types.svg',
      excerpt: 'Not sure whether your skin is dehydrated or truly dry? Use this straightforward observation guide to identify your baseline skin type.',
      content: [
        'Your skin type is primarily determined by how much natural sebum your skin produces—and it can shift subtly across seasons, stress levels, and humidity.',
        'Oily skin tends to show midday shine across the forehead, nose, and cheeks, often accompanied by enlarged-looking pores. Lightweight gels and niacinamide help maintain comfort without heaviness.',
        'Dry skin feels tight shortly after cleansing and may show flaky texture. Cream cleansers, ceramides, and rich emollients help restore suppleness.',
        'Combination skin features an oilier T-zone alongside normal or dry cheeks—meaning zone-friendly layering (like gel hydration plus targeted barrier cream) works wonders. Normal skin feels balanced overall and thrives on gentle maintenance and daily sun protection.'
      ]
    },
    {
      id: 'art-03',
      title: 'How to Choose the Right Daily Sunscreen for Your Skin',
      category: 'Sun Care',
      author: 'Claire Moreau, Beauty Editor',
      readTime: '4 min read',
      date: '2026-11-10',
      status: 'Published',
      image: './assets/images/blog-sunscreen.svg',
      excerpt: 'The best sunscreen is the one you genuinely enjoy wearing every morning. Here is how to pick textures and finishes that fit seamlessly under makeup.',
      content: [
        'Daily broad-spectrum sunscreen is the single most effective step for preventing uneven tone, dark spots, and premature fine lines.',
        'For oily or blemish-prone skin, look for non-comedogenic fluid milks or gel-creams with a natural satin or soft-matte finish.',
        'For dry or redness-prone skin, moisturizing cream sunscreens with ceramides, centella, or mineral filters offer added comfort.',
        'Apply roughly two finger-lengths for the face and neck, allow two minutes to set before foundation, and reapply when spending extended time outdoors.'
      ]
    },
    {
      id: 'art-04',
      title: 'Makeup Tips Tailored to Different Skin Types',
      category: 'Makeup Guide',
      author: 'Elena Park, Pro Makeup Artist',
      readTime: '5 min read',
      date: '2026-10-30',
      status: 'Published',
      image: './assets/images/blog-makeup.svg',
      excerpt: 'Skin prep shapes 80% of how foundation wears. Discover finish pairings and application tweaks for oily, dry, and combination complexions.',
      content: [
        'Before reaching for foundation, match your skin prep to how your skin behaves four hours into the day.',
        'If your skin leans oily, apply a lightweight gel moisturizer, press a thin veil of translucent loose powder onto the T-zone before foundation, and choose satin or soft-matte formulas.',
        'If your skin leans dry, layer hydrating essence and ceramide cream, apply serum-infused foundation with a damp sponge, and skip heavy powder except where concealer creases.',
        'For combination skin, treat zones separately—keep cheeks luminous while softly blotting and setting only the center of the forehead, nose, and chin.'
      ]
    },
    {
      id: 'art-05',
      title: 'Five Common Skincare Mistakes (and Easy Fixes)',
      category: 'Skincare Essentials',
      author: 'Nadia Tan, Cosmetic Formulator',
      readTime: '3 min read',
      date: '2026-10-18',
      status: 'Published',
      image: './assets/images/blog-mistakes.svg',
      excerpt: 'Over-exfoliating, skipping moisturizer on oily skin, and chasing too many actives at once are easy traps. Here is how to reset gently.',
      content: [
        '1. Over-exfoliating: Using strong acids or scrubs daily weakens your moisture barrier and increases redness. Limit exfoliation to one to three times per week.',
        '2. Skipping moisturizer on oily skin: Dehydrated skin often compensates by feeling even greasier. Switch to an oil-free gel moisturizer instead of skipping hydration.',
        '3. Mixing too many new actives at once: Layering strong retinoids, vitamin C, and exfoliants simultaneously can trigger irritation. Keep your routine balanced and gradual.',
        '4. Forgetting sunscreen on cloudy days: UVA rays pass through clouds and windows year-round. Make SPF a non-negotiable final morning step.',
        '5. Expecting overnight results: Gentle skincare typically takes four to eight weeks of consistent care to reveal steady visual improvements.'
      ]
    },
    {
      id: 'art-06',
      title: 'Draft: Seasonal Transition Checklist for Humid Climates',
      category: 'Skincare Routines',
      author: 'Claire Moreau, Beauty Editor',
      readTime: '4 min read',
      date: '2026-12-05',
      status: 'Draft',
      image: './assets/images/blog-routine.svg',
      excerpt: 'Internal editorial draft exploring lightweight layering tips when humidity rises.',
      content: [
        'When humidity climbs, heavy occlusive balms can start feeling suffocating during daytime hours.',
        'Swap rich daytime creams for breathable gel-emulsions, keep blotting papers on hand, and reserve thicker barrier creams for air-conditioned evenings.'
      ]
    }
  ];

  const INITIAL_DEMO_STATS = {
    totalAnalyses: 148,
    skinTypeCounts: {
      Oily: 38,
      Dry: 31,
      Combination: 56,
      Normal: 23
    },
    concernCounts: {
      acne: 44,
      dark_spots: 39,
      pores: 62,
      uneven_tone: 51,
      fine_lines: 27,
      redness: 34,
      dryness_oiliness: 58
    }
  };

  global.SoleneData = {
    SKIN_TYPES,
    SKIN_CONCERNS,
    INITIAL_CATEGORIES,
    STUDIO_IMAGE_PRESETS,
    BLOG_IMAGE_PRESETS,
    INITIAL_PRODUCTS,
    INITIAL_ARTICLES,
    INITIAL_DEMO_STATS
  };
})(window);
