import type { AIAnalysisResult, FoodCategory, StorageRequirement, VegClassification } from '../types';

const SAFETY_DISCLAIMER =
  'Important: A photograph alone cannot verify food safety, freshness, or internal temperature. Human inspection and applicable local food-safety guidelines remain mandatory before distribution.';

const STORAGE_TIPS: Record<StorageRequirement, string[]> = {
  hot_holding: [
    'Keep hot cooked dishes above 60 °C inside insulated food-grade carriers.',
    'Label preparation time clearly and aim to distribute within 2 hours.',
    'Vent steam briefly before sealing to avoid condensation buildup.',
  ],
  refrigerated: [
    'Maintain chilled dishes at or below 5 °C during holding and transport.',
    'Use insulated bags with ice packs for trips longer than 20 minutes.',
    'Keep meat/poultry items physically separated from vegetarian food.',
  ],
  ambient_cool: [
    'Keep baked goods and whole fruit in clean, dry, breathable kraft boxes.',
    'Store away from direct sunlight, moisture, and warm exhaust.',
    'Visually inspect crusts and soft produce before packing.',
  ],
  frozen: [
    'Maintain frozen stock at or below -18 °C until pickup.',
    'Do not refreeze thawed items; alert receiving NGO if partial thawing occurs.',
  ],
};

export interface PixelStats {
  width: number;
  height: number;
  avgR: number;
  avgG: number;
  avgB: number;
  greenRatio: number;
  goldenRatio: number;
  darkRatio: number;
  unusualSpotRatio: number;
}

export async function extractImageStats(file: File): Promise<{
  dataUrl: string;
  stats: PixelStats;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read uploaded image.'));
    reader.readAsDataURL(file);
  });

  const stats = await new Promise<PixelStats>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const sampleW = 96;
      const sampleH = 96;
      const canvas = document.createElement('canvas');
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          avgR: 128,
          avgG: 128,
          avgB: 128,
          greenRatio: 0,
          goldenRatio: 0,
          darkRatio: 0,
          unusualSpotRatio: 0,
        });
      }
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
      const total = sampleW * sampleH;
      let sumR = 0, sumG = 0, sumB = 0, green = 0, golden = 0, dark = 0, darkSpots = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        sumR += r; sumG += g; sumB += b;
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        if (g > r + 12 && g > b + 12) green++;
        if (r > 135 && g > 95 && b < 110 && r > b + 30) golden++;
        if (luma < 52) dark++;
        if (g < 75 && r < 85 && b > r + 6) darkSpots++;
      }

      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        avgR: sumR / total,
        avgG: sumG / total,
        avgB: sumB / total,
        greenRatio: green / total,
        goldenRatio: golden / total,
        darkRatio: dark / total,
        unusualSpotRatio: darkSpots / total,
      });
    };
    img.onerror = () =>
      resolve({
        width: 0, height: 0, avgR: 128, avgG: 128, avgB: 128,
        greenRatio: 0, goldenRatio: 0, darkRatio: 0, unusualSpotRatio: 0,
      });
    img.src = dataUrl;
  });

  // Produce a lightweight compressed data URL for storage
  const compressedDataUrl = await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 640;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

  return { dataUrl: compressedDataUrl, stats };
}

export function localHeuristicFoodAnalysis(
  fileName: string,
  hint: string,
  stats: PixelStats
): AIAnalysisResult {
  const text = `${fileName} ${hint}`.toLowerCase();
  let category: FoodCategory = 'vegetarian';
  let vegType: VegClassification = 'veg';
  let suggestedTitle = 'Prepared Surplus Meal Trays';
  let recommendedStorage: StorageRequirement = 'hot_holding';
  let suggestedAllergens = ['Dairy (verify)'];
  let estimatedServings = 30;
  let confidence = 0.54;
  const visualNotes: string[] = [];
  const spoilageSignals: string[] = [];

  if (/bread|bakery|loaf|sourdough|croissant|muffin|cake|bun|pastry/.test(text)) {
    category = 'bakery';
    vegType = 'veg';
    suggestedTitle = 'Assorted Bakery Breads & Pastries';
    recommendedStorage = 'ambient_cool';
    suggestedAllergens = ['Gluten', 'Dairy', 'Eggs'];
    estimatedServings = 28;
    confidence = 0.71;
  } else if (/chicken|meat|fish|mutton|prawn|wrap|kebab|beef|pork|non-veg/.test(text)) {
    category = 'meat';
    vegType = 'non-veg';
    suggestedTitle = 'Savory Non-Veg Meal Platters';
    recommendedStorage = 'refrigerated';
    suggestedAllergens = ['Gluten (if wrapped)'];
    estimatedServings = 26;
    confidence = 0.68;
  } else if (/vegan|salad|chickpea|fruit|apple|orange|grape|broccoli|avocado|bowl/.test(text)) {
    category = 'vegan';
    vegType = 'vegan';
    suggestedTitle = 'Fresh Plant-Based Bowls / Produce';
    recommendedStorage = 'refrigerated';
    suggestedAllergens = ['Sesame'];
    estimatedServings = 35;
    confidence = 0.69;
  } else if (/biryani|rice|dal|roti|paneer|curry|soup|idli|sambar|veg|pulao/.test(text)) {
    category = 'vegetarian';
    vegType = 'veg';
    suggestedTitle = 'Cooked Vegetarian Meal Trays';
    recommendedStorage = 'hot_holding';
    suggestedAllergens = ['Dairy', 'Nuts'];
    estimatedServings = 40;
    confidence = 0.66;
  } else if (stats.greenRatio > 0.25) {
    category = 'vegan';
    vegType = 'vegan';
    suggestedTitle = 'Fresh Greens & Plant-Based Dish (Est.)';
    recommendedStorage = 'refrigerated';
    suggestedAllergens = [];
    visualNotes.push(`Green pixel ratio (${Math.round(stats.greenRatio * 100)}%) suggests fresh herbs/greens.`);
    confidence = 0.49;
  } else if (stats.goldenRatio > 0.3 && stats.avgR > stats.avgB + 26) {
    category = 'bakery';
    vegType = 'veg';
    suggestedTitle = 'Golden Baked / Grain Surplus (Est.)';
    recommendedStorage = 'ambient_cool';
    suggestedAllergens = ['Gluten', 'Dairy'];
    visualNotes.push(`Warm golden-brown tone (${Math.round(stats.goldenRatio * 100)}%) resembles baked goods or rice.`);
    confidence = 0.48;
  } else {
    visualNotes.push(`Color profile RGB(${Math.round(stats.avgR)}, ${Math.round(stats.avgG)}, ${Math.round(stats.avgB)}) inspected.`);
  }

  if (stats.width > 0) {
    visualNotes.push(`Image resolution: ${stats.width}×${stats.height} px.`);
    if (Math.min(stats.width, stats.height) < 320) {
      spoilageSignals.push('Low-resolution photo — retake closer with brighter lighting for better inspection.');
    }
  }
  if (stats.darkRatio > 0.38) {
    spoilageSignals.push('High shadowed/dark area detected — surface condition cannot be checked reliably; inspect physically.');
  }
  if (stats.unusualSpotRatio > 0.16) {
    spoilageSignals.push('Localized cool/dark patches detected — could be shadows, char, or spoilage; manual check required.');
  }
  if (spoilageSignals.length === 0) {
    spoilageSignals.push('No obvious visual anomaly flags triggered by basic pixel heuristics. Physical smell & temperature checks remain mandatory.');
  }

  visualNotes.push('Local heuristic fallback active (no backend GEMINI_API_KEY connected). Do not treat as a certified food-safety or AI vision verdict.');

  return {
    engine: 'heuristic-demo',
    engineLabel: 'Local Heuristic Demo Assessment (not live Vision AI)',
    suggestedTitle,
    suggestedCategory: category,
    vegType,
    estimatedServings,
    estimatedWeightKg: Math.round(estimatedServings * 0.42 * 10) / 10,
    confidence,
    spoilageSignals,
    visualNotes,
    storagePrecautions: STORAGE_TIPS[recommendedStorage],
    recommendedStorage,
    suggestedAllergens,
    requiresHumanInspection: true,
    autoApproved: false,
    safetyDisclaimer: SAFETY_DISCLAIMER,
    analyzedAt: new Date().toISOString(),
  };
}

export async function runFoodAnalysis(
  file: File,
  hint: string,
  apiBase: string | null
): Promise<{ dataUrl: string; analysis: AIAnalysisResult }> {
  const { dataUrl, stats } = await extractImageStats(file);

  if (apiBase !== null) {
    try {
      const res = await fetch(`${apiBase}/api/ai/analyze-food`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: dataUrl,
          fileName: file.name,
          hint,
          width: stats.width,
          height: stats.height,
          stats,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.analysis) {
          return { dataUrl, analysis: json.analysis as AIAnalysisResult };
        }
      }
    } catch {
      // Fall through cleanly to local heuristic fallback
    }
  }

  return {
    dataUrl,
    analysis: localHeuristicFoodAnalysis(file.name, hint, stats),
  };
}
