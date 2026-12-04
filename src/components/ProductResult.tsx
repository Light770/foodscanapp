import { forwardRef } from 'react';
import type { NutrientLevel, OpenFoodFactsProduct } from '../types/product';
import {
  extractAllergens,
  getEcoScorePresentation,
  getNovaPresentation,
  getNutriScorePresentation,
  getNutritionRows,
  getProductDisplayMeta,
} from '../utils/productFormatters';
import { BarcodeIcon, WarningIcon } from './Icons';
import { ProductImage } from './ProductImage';

interface ProductResultProps {
  product: OpenFoodFactsProduct;
  barcode: string;
}

function TrafficLightBadge({ level }: { level: NutrientLevel | null }) {
  if (level === 'low') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
        Low
      </span>
    );
  }
  if (level === 'moderate') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
        Mod
      </span>
    );
  }
  if (level === 'high') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" aria-hidden="true" />
        High
      </span>
    );
  }
  return null;
}

export const ProductResult = forwardRef<HTMLElement, ProductResultProps>(
  function ProductResult({ product, barcode }, ref) {
    const meta = getProductDisplayMeta(product, barcode);
    const nutriScore = getNutriScorePresentation(product.nutriscore_grade);
    const novaGroup = getNovaPresentation(product.nova_group);
    const ecoScore = getEcoScorePresentation(product.ecoscore_grade);
    const nutritionRows = getNutritionRows(product.nutriments, product.nutrient_levels);
    const allergens = extractAllergens(product.allergens_tags, product.allergens);

    return (
      <section ref={ref} aria-labelledby="product-name-heading" className="space-y-4">
        {/* 1. Product Header Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80">
          <div className="flex gap-4 items-start">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center p-1.5">
              <ProductImage
                key={meta.imageUrl ?? 'empty'}
                src={meta.imageUrl}
                alt={meta.name}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md truncate max-w-full">
                  {meta.brand}
                </span>
                {meta.quantity && (
                  <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    {meta.quantity}
                  </span>
                )}
              </div>

              <h2
                id="product-name-heading"
                className="text-lg font-bold text-slate-900 leading-snug mt-1.5 break-words"
              >
                {meta.name}
              </h2>

              <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                <BarcodeIcon className="w-3.5 h-3.5 text-slate-400" />
                <span>{meta.barcode}</span>
              </div>
            </div>
          </div>

          {/* Score Badges Grid */}
          <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-100">
            <div
              className={`rounded-2xl p-2.5 border text-center flex flex-col items-center justify-between ${nutriScore.cardClasses}`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                Nutri-Score
              </span>
              <div className="my-1 text-xl font-extrabold uppercase tracking-tight">
                {nutriScore.badge}
              </div>
              <span className="text-[10px] font-medium leading-tight opacity-90">
                {nutriScore.label}
              </span>
            </div>

            <div
              className={`rounded-2xl p-2.5 border text-center flex flex-col items-center justify-between ${novaGroup.cardClasses}`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                NOVA Group
              </span>
              <div className="my-1 text-xl font-extrabold">{novaGroup.badge}</div>
              <span className="text-[10px] font-medium leading-tight opacity-90">
                {novaGroup.label}
              </span>
            </div>

            <div
              className={`rounded-2xl p-2.5 border text-center flex flex-col items-center justify-between ${ecoScore.cardClasses}`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                Eco-Score
              </span>
              <div className="my-1 text-xl font-extrabold uppercase tracking-tight">
                {ecoScore.badge}
              </div>
              <span className="text-[10px] font-medium leading-tight opacity-90">
                {ecoScore.label}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Nutrition Facts Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Nutrition Facts</h3>
              <p className="text-xs text-slate-500">Typical values per 100g / 100ml</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                Low
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" aria-hidden="true" />
                Med
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" aria-hidden="true" />
                High
              </span>
            </div>
          </div>

          <table className="w-full border-collapse">
            <caption className="sr-only">
              Nutrition facts per 100 grams or 100 milliliters
            </caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Nutrient</th>
                <th scope="col">Level</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {nutritionRows.map((row) => (
                <tr
                  key={row.id}
                  className={`text-sm ${row.indent ? 'text-slate-600' : 'text-slate-800'}`}
                >
                  <th
                    scope="row"
                    className={`py-2.5 text-left ${row.indent ? 'pl-4' : ''} ${
                      row.bold ? 'font-semibold' : 'font-normal'
                    }`}
                  >
                    {row.label}
                  </th>
                  <td className="py-2.5 text-right pr-2.5">
                    <TrafficLightBadge level={row.level} />
                  </td>
                  <td className="py-2.5 font-mono text-xs sm:text-sm font-semibold text-slate-900 w-16 text-right">
                    {row.formattedValue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 3. Ingredients & Allergens Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-2">
              <WarningIcon className="w-4 h-4 text-amber-500" />
              Allergens
            </h3>
            {allergens.length === 0 ? (
              <p className="inline-block text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                No specific allergens flagged
              </p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {allergens.map((allergen) => (
                  <li
                    key={allergen}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/90 text-xs font-semibold"
                  >
                    {allergen}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Ingredients</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {meta.ingredients}
            </p>
          </div>
        </div>
      </section>
    );
  }
);
