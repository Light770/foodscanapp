import { useCallback, useState } from 'react';
import type { OpenFoodFactsProduct, ScanHistoryItem } from '../types/product';

const HISTORY_STORAGE_KEY = 'nutriscan_recent_scans_v1';
const MAX_HISTORY_ITEMS = 12;

function readStoredHistory(): ScanHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ScanHistoryItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ScanHistoryItem).barcode === 'string' &&
        typeof (item as ScanHistoryItem).name === 'string'
    );
  } catch {
    return [];
  }
}

function writeStoredHistory(items: ScanHistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function useScanHistory() {
  const [history, setHistory] = useState<ScanHistoryItem[]>(() => readStoredHistory());

  const addToHistory = useCallback((product: OpenFoodFactsProduct, barcode: string) => {
    const entry: ScanHistoryItem = {
      barcode,
      name: product.product_name || product.product_name_en || 'Unnamed Product',
      brand: product.brands ? product.brands.split(',')[0].trim() : 'Unknown Brand',
      image: product.image_front_small_url || product.image_front_url || null,
      nutriscore: (product.nutriscore_grade || '').toUpperCase(),
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const next = [entry, ...prev.filter((item) => item.barcode !== barcode)].slice(
        0,
        MAX_HISTORY_ITEMS
      );
      writeStoredHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    writeStoredHistory([]);
  }, []);

  return { history, addToHistory, clearHistory };
}
