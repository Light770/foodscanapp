import type {
  OpenFoodFactsApiResponse,
  OpenFoodFactsProduct,
  SampleProduct,
} from '../types/product';

export const SAMPLE_PRODUCTS: readonly SampleProduct[] = [
  { barcode: '3017620422003', emoji: '🍫', label: 'Nutella' },
  { barcode: '5449000000996', emoji: '🥤', label: 'Coca-Cola' },
  { barcode: '8076800195057', emoji: '🍝', label: 'Barilla Pasta' },
] as const;

export type FetchProductResult =
  | { status: 'found'; product: OpenFoodFactsProduct }
  | { status: 'not_found' }
  | { status: 'error'; message: string }
  | { status: 'aborted' };

/**
 * Fetches product metadata and nutrition facts from Open Food Facts API v2.
 */
export async function fetchProductByBarcode(
  barcode: string,
  signal?: AbortSignal
): Promise<FetchProductResult> {
  try {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const data = (await response.json()) as OpenFoodFactsApiResponse;
    if (data.status === 0 || !data.product) {
      return { status: 'not_found' };
    }

    return { status: 'found', product: data.product };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { status: 'aborted' };
    }
    return {
      status: 'error',
      message:
        'Network error while contacting Open Food Facts. Please check your connection and try again.',
    };
  }
}
