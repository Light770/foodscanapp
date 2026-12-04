import type {
  NutrientLevel,
  NutrientLevels,
  Nutriments,
  OpenFoodFactsProduct,
} from '../types/product';

export interface ProductDisplayMeta {
  name: string;
  brand: string;
  quantity: string;
  imageUrl: string | null;
  ingredients: string;
  barcode: string;
}

export interface ScorePresentation {
  cardClasses: string;
  badge: string;
  label: string;
}

export interface NutritionRow {
  id: string;
  label: string;
  formattedValue: string;
  level: NutrientLevel | null;
  bold: boolean;
  indent: boolean;
}

export function getProductDisplayMeta(
  product: OpenFoodFactsProduct,
  barcode: string
): ProductDisplayMeta {
  return {
    name:
      product.product_name ||
      product.product_name_en ||
      product.generic_name ||
      'Unnamed Product',
    brand: product.brands ? product.brands.split(',')[0].trim() : 'Unknown Brand',
    quantity: product.quantity || '',
    imageUrl: product.image_front_url || product.image_url || null,
    ingredients:
      product.ingredients_text_en ||
      product.ingredients_text ||
      'Ingredients information not available for this product.',
    barcode,
  };
}

const NUTRI_SCORE_STYLES: Record<string, { bg: string; label: string }> = {
  a: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-900', label: 'Very Good' },
  b: { bg: 'bg-lime-50 border-lime-200 text-lime-900', label: 'Good' },
  c: { bg: 'bg-amber-50 border-amber-200 text-amber-900', label: 'Average' },
  d: { bg: 'bg-orange-50 border-orange-200 text-orange-900', label: 'Poor' },
  e: { bg: 'bg-rose-50 border-rose-200 text-rose-900', label: 'Unhealthy' },
};

export function getNutriScorePresentation(grade?: string): ScorePresentation {
  const g = (grade || '').toLowerCase();
  const style = NUTRI_SCORE_STYLES[g];
  if (!style) {
    return {
      cardClasses: 'bg-slate-50 border-slate-200 text-slate-600',
      badge: '?',
      label: 'Not Rated',
    };
  }
  return {
    cardClasses: style.bg,
    badge: g.toUpperCase(),
    label: style.label,
  };
}

const NOVA_STYLES: Record<number, { bg: string; label: string }> = {
  1: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-900', label: 'Unprocessed' },
  2: { bg: 'bg-lime-50 border-lime-200 text-lime-900', label: 'Culinary Ing.' },
  3: { bg: 'bg-amber-50 border-amber-200 text-amber-900', label: 'Processed' },
  4: { bg: 'bg-rose-50 border-rose-200 text-rose-900', label: 'Ultra-Processed' },
};

export function getNovaPresentation(group?: number | string): ScorePresentation {
  const n = typeof group === 'number' ? group : parseInt(String(group ?? ''), 10);
  const style = NOVA_STYLES[n];
  if (!style) {
    return {
      cardClasses: 'bg-slate-50 border-slate-200 text-slate-600',
      badge: '?',
      label: 'Unknown',
    };
  }
  return {
    cardClasses: style.bg,
    badge: String(n),
    label: style.label,
  };
}

const ECO_SCORE_STYLES: Record<string, { bg: string; label: string }> = {
  a: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-900', label: 'Very Low Impact' },
  b: { bg: 'bg-lime-50 border-lime-200 text-lime-900', label: 'Low Impact' },
  c: { bg: 'bg-amber-50 border-amber-200 text-amber-900', label: 'Moderate' },
  d: { bg: 'bg-orange-50 border-orange-200 text-orange-900', label: 'High Impact' },
  e: { bg: 'bg-rose-50 border-rose-200 text-rose-900', label: 'Very High' },
};

export function getEcoScorePresentation(grade?: string): ScorePresentation {
  const g = (grade || '').toLowerCase();
  const style = ECO_SCORE_STYLES[g];
  if (!style) {
    return {
      cardClasses: 'bg-slate-50 border-slate-200 text-slate-600',
      badge: '?',
      label: 'Not Rated',
    };
  }
  return {
    cardClasses: style.bg,
    badge: g.toUpperCase(),
    label: style.label,
  };
}

export function getNutritionRows(
  nutriments: Nutriments = {},
  levels: NutrientLevels = {}
): NutritionRow[] {
  const specs: Array<{
    id: string;
    label: string;
    value: number | undefined;
    unit: 'kcal' | 'g';
    levelKey: keyof NutrientLevels | null;
    bold?: boolean;
    indent?: boolean;
  }> = [
    {
      id: 'energy',
      label: 'Energy',
      value: nutriments['energy-kcal_100g'],
      unit: 'kcal',
      levelKey: null,
      bold: true,
    },
    {
      id: 'fat',
      label: 'Fat',
      value: nutriments.fat_100g,
      unit: 'g',
      levelKey: 'fat',
      bold: true,
    },
    {
      id: 'saturated-fat',
      label: 'Saturated Fat',
      value: nutriments['saturated-fat_100g'],
      unit: 'g',
      levelKey: 'saturated-fat',
      indent: true,
    },
    {
      id: 'carbohydrates',
      label: 'Carbohydrates',
      value: nutriments.carbohydrates_100g,
      unit: 'g',
      levelKey: null,
      bold: true,
    },
    {
      id: 'sugars',
      label: 'Sugars',
      value: nutriments.sugars_100g,
      unit: 'g',
      levelKey: 'sugars',
      indent: true,
    },
    {
      id: 'fiber',
      label: 'Fiber',
      value: nutriments.fiber_100g,
      unit: 'g',
      levelKey: null,
    },
    {
      id: 'proteins',
      label: 'Proteins',
      value: nutriments.proteins_100g,
      unit: 'g',
      levelKey: null,
      bold: true,
    },
    {
      id: 'salt',
      label: 'Salt',
      value: nutriments.salt_100g,
      unit: 'g',
      levelKey: 'salt',
      bold: true,
    },
  ];

  return specs.map((spec) => {
    const hasVal =
      spec.value !== undefined && spec.value !== null && !Number.isNaN(Number(spec.value));
    const formattedValue = hasVal
      ? `${Number(spec.value).toFixed(spec.unit === 'kcal' ? 0 : 1)} ${spec.unit}`
      : '—';

    return {
      id: spec.id,
      label: spec.label,
      formattedValue,
      level: spec.levelKey ? (levels[spec.levelKey] ?? null) : null,
      bold: Boolean(spec.bold),
      indent: Boolean(spec.indent),
    };
  });
}

export function extractAllergens(
  allergensTags?: string[],
  allergensRaw?: string
): string[] {
  let cleanAllergens: string[] = [];

  if (Array.isArray(allergensTags) && allergensTags.length > 0) {
    cleanAllergens = allergensTags.map((tag) => {
      const cleaned = tag.replace(/^[a-z]{2}:/i, '').replace(/-/g, ' ');
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    });
  } else if (allergensRaw) {
    cleanAllergens = allergensRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [...new Set(cleanAllergens)];
}

const HISTORY_GRADE_COLORS: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-800',
  B: 'bg-lime-100 text-lime-800',
  C: 'bg-amber-100 text-amber-800',
  D: 'bg-orange-100 text-orange-800',
  E: 'bg-rose-100 text-rose-800',
};

export function getHistoryBadgeStyle(nutriscore: string): {
  badgeClass: string;
  gradeText: string;
} {
  const upper = nutriscore.toUpperCase();
  const badgeClass = HISTORY_GRADE_COLORS[upper];
  if (!badgeClass) {
    return {
      badgeClass: 'bg-slate-100 text-slate-600',
      gradeText: '—',
    };
  }
  return {
    badgeClass,
    gradeText: `Nutri ${upper}`,
  };
}
