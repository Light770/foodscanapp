export type NutrientLevel = 'low' | 'moderate' | 'high';

export interface Nutriments {
  'energy-kcal_100g'?: number;
  fat_100g?: number;
  'saturated-fat_100g'?: number;
  carbohydrates_100g?: number;
  sugars_100g?: number;
  fiber_100g?: number;
  proteins_100g?: number;
  salt_100g?: number;
}

export interface NutrientLevels {
  fat?: NutrientLevel;
  'saturated-fat'?: NutrientLevel;
  sugars?: NutrientLevel;
  salt?: NutrientLevel;
}

export interface OpenFoodFactsProduct {
  product_name?: string;
  product_name_en?: string;
  generic_name?: string;
  brands?: string;
  quantity?: string;
  image_front_url?: string;
  image_front_small_url?: string;
  image_url?: string;
  nutriscore_grade?: string;
  nova_group?: number | string;
  ecoscore_grade?: string;
  nutriments?: Nutriments;
  nutrient_levels?: NutrientLevels;
  allergens_tags?: string[];
  allergens?: string;
  ingredients_text_en?: string;
  ingredients_text?: string;
}

export interface OpenFoodFactsApiResponse {
  status: number;
  product?: OpenFoodFactsProduct;
}

export interface ScanHistoryItem {
  barcode: string;
  name: string;
  brand: string;
  image: string | null;
  nutriscore: string;
  timestamp: number;
}

export type ToastType = 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

export interface SampleProduct {
  barcode: string;
  emoji: string;
  label: string;
}
