// Server-side AI Food Recognition proxy (Gemini Vision when GEMINI_API_KEY is configured,
// transparent heuristic fallback otherwise). Never exposes secret keys to the frontend.

const SAFETY_DISCLAIMER =
  'Important: A photograph alone cannot verify food safety, freshness, or internal temperature. Human inspection and applicable local food-safety guidelines remain mandatory before distribution.';

const STORAGE_TIPS = {
  hot_holding: [
    'Keep hot cooked dishes above 60 °C inside insulated food-grade carriers.',
    'Label preparation time clearly and aim to distribute within 2 hours of hot holding.',
    'Avoid re-sealing steaming lids tightly if condensation causes sogginess; vent briefly before transport.',
  ],
  refrigerated: [
    'Maintain chilled items at or below 5 °C during holding and transport.',
    'Use insulated cooler bags with ice packs for pickups longer than 20 minutes.',
    'Keep raw or meat-containing items strictly separated from ready-to-eat vegetarian dishes.',
  ],
  ambient_cool: [
    'Store baked goods and whole fruits in clean, dry, covered kraft or breathable boxes.',
    'Keep away from direct sunlight, moisture, and warm kitchen exhaust.',
    'Inspect crusts and soft fruit pieces visually before packing for distribution.',
  ],
  frozen: [
    'Keep frozen packages below -18 °C until pickup.',
    'Do not refreeze thawed items; inform the receiving NGO immediately if partial thawing occurs.',
  ],
};

function heuristicAnalyze({ fileName = '', hint = '', width = 0, height = 0, stats = null }) {
  const text = `${fileName} ${hint}`.toLowerCase();

  let category = 'vegetarian';
  let vegType = 'veg';
  let title = 'Prepared Surplus Meal Trays';
  let recommendedStorage = 'hot_holding';
  let suggestedAllergens = ['Check dairy / spices'];
  let estServings = 30;
  let visualNotes = [];
  let spoilageSignals = [];
  let confidence = 0.56;

  if (/bread|bakery|loaf|sourdough|croissant|muffin|cake|bun|pastry/.test(text)) {
    category = 'bakery';
    vegType = 'veg';
    title = 'Assorted Bakery Breads & Pastries';
    recommendedStorage = 'ambient_cool';
    suggestedAllergens = ['Gluten', 'Dairy', 'Eggs (possible)'];
    estServings = 28;
    confidence = 0.72;
  } else if (/chicken|meat|fish|mutton|prawn|wrap|kebab|biryani.*non|beef|pork/.test(text)) {
    category = 'meat';
    vegType = 'non-veg';
    title = 'Savory Non-Veg Meal Platters';
    recommendedStorage = 'refrigerated';
    suggestedAllergens = ['Meat / Poultry', 'Gluten (if wrapped)'];
    estServings = 26;
    confidence = 0.68;
  } else if (/vegan|salad|chickpea|fruit|apple|orange|grape|broccoli|avocado|bowl/.test(text)) {
    category = 'vegan';
    vegType = 'vegan';
    title = 'Fresh Plant-Based Bowls / Produce';
    recommendedStorage = 'refrigerated';
    suggestedAllergens = ['None expected — verify dressing'];
    estServings = 35;
    confidence = 0.7;
  } else if (/biryani|rice|dal|roti|paneer|curry|soup|idli|sambar|veg|pulao/.test(text)) {
    category = 'vegetarian';
    vegType = 'veg';
    title = 'Cooked Vegetarian Meal Trays';
    recommendedStorage = 'hot_holding';
    suggestedAllergens = ['Dairy (possible)', 'Nuts (verify garnish)'];
    estServings = 40;
    confidence = 0.67;
  } else if (stats) {
    // Infer cautiously from dominant color channel ratios extracted from uploaded canvas
    const { avgR = 128, avgG = 128, avgB = 128, greenRatio = 0, goldenRatio = 0 } = stats;
    if (greenRatio > 0.28) {
      category = 'vegan';
      vegType = 'vegan';
      title = 'Fresh Greens & Plant-Based Dish (Estimated)';
      recommendedStorage = 'refrigerated';
      suggestedAllergens = ['Verify dressing / seeds'];
      visualNotes.push(`Elevated green pixel ratio (${Math.round(greenRatio * 100)}%) suggests fresh greens or herbs.`);
    } else if (goldenRatio > 0.34 && avgR > avgB + 28) {
      category = 'bakery';
      vegType = 'veg';
      title = 'Golden Baked / Grain Surplus (Estimated)';
      recommendedStorage = 'ambient_cool';
      suggestedAllergens = ['Gluten', 'Dairy (possible)'];
      visualNotes.push(`Warm golden-brown tone profile (${Math.round(goldenRatio * 100)}%) resembles baked goods or rice.`);
    } else {
      visualNotes.push(`Average color balance RGB(${Math.round(avgR)}, ${Math.round(avgG)}, ${Math.round(avgB)}) inspected.`);
    }
    confidence = 0.48;
  }

  if (width > 0 && height > 0) {
    visualNotes.push(`Uploaded image dimensions: ${width}×${height} px.`);
    if (Math.min(width, height) < 320) {
      spoilageSignals.push('Low-resolution image — upload a closer, well-lit photo so visual cues are clearer.');
    }
  }

  if (stats?.darkRatio > 0.38) {
    spoilageSignals.push('High share of dark/shadowed pixels detected — cannot reliably inspect surface quality; check lighting or inspect physically.');
  }
  if (stats?.unusualSpotRatio > 0.16) {
    spoilageSignals.push('High localized color-variance patches detected (could be herbs, char, or discoloration) — manual inspection required.');
  }
  if (spoilageSignals.length === 0) {
    spoilageSignals.push('No obvious visual anomaly flags detected by basic heuristics. Physical smell, taste, and temperature checks are still required.');
  }

  const estimatedWeightKg = Math.round(estServings * 0.42 * 10) / 10;

  return {
    engine: 'heuristic-demo',
    engineLabel: 'Heuristic Demo Fallback (GEMINI_API_KEY not configured)',
    suggestedTitle: title,
    suggestedCategory: category,
    vegType,
    estimatedServings: estServings,
    estimatedWeightKg,
    confidence,
    spoilageSignals,
    visualNotes: [
      ...visualNotes,
      'This fallback combines filename cues and basic pixel color/contrast checks. Configure GEMINI_API_KEY on the backend to enable live multimodal vision AI.',
    ],
    storagePrecautions: STORAGE_TIPS[recommendedStorage] || STORAGE_TIPS.hot_holding,
    recommendedStorage,
    suggestedAllergens,
    requiresHumanInspection: true,
    autoApproved: false,
    safetyDisclaimer: SAFETY_DISCLAIMER,
    analyzedAt: new Date().toISOString(),
  };
}

export async function analyzeFoodPhoto(payload) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
  const dataUrl = typeof payload.imageDataUrl === 'string' ? payload.imageDataUrl : '';

  if (!apiKey || !dataUrl.startsWith('data:image/')) {
    return heuristicAnalyze(payload);
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    return heuristicAnalyze(payload);
  }

  const [, mimeType, base64Data] = match;
  const prompt = [
    'You are assisting a surplus food donation platform called FoodBridge.',
    'Analyze the uploaded food photograph carefully and return ONLY valid JSON with these exact keys:',
    '{',
    '  "suggestedTitle": string (short 3-7 word dish name),',
    '  "suggestedCategory": "vegetarian" | "vegan" | "meat" | "bakery",',
    '  "vegType": "veg" | "vegan" | "non-veg" | "mixed",',
    '  "estimatedServings": integer (conservative estimate, allow manual edit),',
    '  "estimatedWeightKg": number (rough kg estimate),',
    '  "confidence": number (0 to 1),',
    '  "spoilageSignals": string[] (visible signs of discoloration, wilting, damaged packaging, or state none visibly detected; NEVER claim food is guaranteed safe),',
    '  "visualNotes": string[] (concise notes on dish contents and container type),',
    '  "storagePrecautions": string[] (2-4 practical food handling/temperature steps),',
    '  "recommendedStorage": "hot_holding" | "refrigerated" | "ambient_cool" | "frozen",',
    '  "suggestedAllergens": string[] (common possible allergens)',
    '}',
    `Optional donor hint: "${(payload.hint || '').slice(0, 200)}".`,
    'Never declare food safe to eat from a photo alone.',
  ].join('\n');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Data } },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!res.ok) {
      const fb = heuristicAnalyze(payload);
      fb.visualNotes.unshift(`Live Gemini API returned HTTP ${res.status}; fell back to heuristic estimation.`);
      return fb;
    }

    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);

    const validCategories = ['vegetarian', 'vegan', 'meat', 'bakery'];
    const validVeg = ['veg', 'vegan', 'non-veg', 'mixed'];
    const validStorage = ['hot_holding', 'refrigerated', 'ambient_cool', 'frozen'];

    return {
      engine: 'gemini-vision',
      engineLabel: `Live Vision AI (${model})`,
      suggestedTitle: String(parsed.suggestedTitle || 'Surplus Food Donation').slice(0, 90),
      suggestedCategory: validCategories.includes(parsed.suggestedCategory)
        ? parsed.suggestedCategory
        : 'vegetarian',
      vegType: validVeg.includes(parsed.vegType) ? parsed.vegType : 'veg',
      estimatedServings: Math.max(1, Math.min(2000, Math.round(Number(parsed.estimatedServings) || 25))),
      estimatedWeightKg: Math.max(0.5, Math.min(1000, Math.round((Number(parsed.estimatedWeightKg) || 10) * 10) / 10)),
      confidence: Math.max(0.1, Math.min(0.99, Number(parsed.confidence) || 0.7)),
      spoilageSignals: Array.isArray(parsed.spoilageSignals)
        ? parsed.spoilageSignals.slice(0, 5).map(String)
        : ['Physical inspection required before distribution.'],
      visualNotes: Array.isArray(parsed.visualNotes)
        ? parsed.visualNotes.slice(0, 5).map(String)
        : [],
      storagePrecautions: Array.isArray(parsed.storagePrecautions)
        ? parsed.storagePrecautions.slice(0, 5).map(String)
        : STORAGE_TIPS.hot_holding,
      recommendedStorage: validStorage.includes(parsed.recommendedStorage)
        ? parsed.recommendedStorage
        : 'hot_holding',
      suggestedAllergens: Array.isArray(parsed.suggestedAllergens)
        ? parsed.suggestedAllergens.slice(0, 6).map(String)
        : [],
      requiresHumanInspection: true,
      autoApproved: false,
      safetyDisclaimer: SAFETY_DISCLAIMER,
      analyzedAt: new Date().toISOString(),
    };
  } catch (err) {
    const fb = heuristicAnalyze(payload);
    fb.visualNotes.unshift(`Live AI call unavailable (${err instanceof Error ? err.message : 'network error'}); used heuristic estimation.`);
    return fb;
  }
}
