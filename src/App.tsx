import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { HistorySection } from './components/HistorySection';
import { ProductResult } from './components/ProductResult';
import { ScannerCard } from './components/ScannerCard';
import { ToastBanner } from './components/ToastBanner';
import { useBarcodeScanner } from './hooks/useBarcodeScanner';
import { useScanHistory } from './hooks/useScanHistory';
import { fetchProductByBarcode } from './services/openFoodFacts';
import type { OpenFoodFactsProduct, ToastMessage, ToastType } from './types/product';
import { playBeep, triggerScanFeedback } from './utils/feedback';

const READER_ELEMENT_ID = 'reader';

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [loadingBarcode, setLoadingBarcode] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<{
    product: OpenFoodFactsProduct;
    barcode: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const productSectionRef = useRef<HTMLElement | null>(null);

  const { history, addToHistory, clearHistory } = useScanHistory();

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message, type });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  const lookupBarcode = useCallback(
    async (rawBarcode: string) => {
      const code = rawBarcode.trim().replace(/\D/g, '');
      if (!code) {
        setInputError('Please enter a valid numeric barcode.');
        showToast('Please enter a valid numeric barcode.', 'warning');
        return;
      }

      setInputError(null);
      hideToast();

      // Cancel any previous in-flight lookup
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoadingBarcode(code);
      setActiveProduct(null);

      const result = await fetchProductByBarcode(code, controller.signal);

      if (controller.signal.aborted || result.status === 'aborted') {
        return;
      }

      setLoadingBarcode(null);

      if (result.status === 'not_found') {
        showToast(
          `Product not found for barcode ${code}. It may not be in the Open Food Facts database yet.`,
          'warning'
        );
        return;
      }

      if (result.status === 'error') {
        showToast(result.message, 'error');
        return;
      }

      setActiveProduct({ product: result.product, barcode: code });
      addToHistory(result.product, code);
    },
    [addToHistory, hideToast, showToast]
  );

  // Smoothly scroll product result into view when loaded
  useEffect(() => {
    if (!activeProduct || !productSectionRef.current) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    productSectionRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [activeProduct]);

  // Abort pending request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleCameraError = useCallback(
    (msg: string) => {
      showToast(msg, 'error');
    },
    [showToast]
  );

  const handleCameraWarning = useCallback(
    (msg: string) => {
      showToast(msg, 'warning');
    },
    [showToast]
  );

  const scannerRef = useRef<ReturnType<typeof useBarcodeScanner> | null>(null);

  const handleScanSuccess = useCallback(
    (decodedText: string) => {
      triggerScanFeedback(soundEnabled);
      void scannerRef.current?.stopScanner();
      setBarcodeInput(decodedText);
      setInputError(null);
      void lookupBarcode(decodedText);
    },
    [lookupBarcode, soundEnabled]
  );

  const scanner = useBarcodeScanner({
    elementId: READER_ELEMENT_ID,
    onScanSuccess: handleScanSuccess,
    onError: handleCameraError,
    onWarning: handleCameraWarning,
  });

  scannerRef.current = scanner;

  const handleToggleCamera = () => {
    hideToast();
    if (scanner.isScanning) {
      void scanner.stopScanner();
    } else {
      void scanner.startScanner();
    }
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playBeep();
      return next;
    });
  };

  const handleBarcodeInputChange = (value: string) => {
    setBarcodeInput(value);
    if (inputError) {
      setInputError(null);
    }
  };

  const handleClearInput = () => {
    setBarcodeInput('');
    setInputError(null);
  };

  const handleSelectBarcode = (barcode: string) => {
    setBarcodeInput(barcode);
    setInputError(null);
    void lookupBarcode(barcode);
  };

  const handleClearHistory = () => {
    clearHistory();
    showToast('Scan history cleared.', 'info');
  };

  return (
    <div className="min-h-screen pb-16">
      <Header soundEnabled={soundEnabled} onToggleSound={handleToggleSound} />

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-5">
        <ToastBanner toast={toast} onDismiss={hideToast} />

        <ScannerCard
          readerElementId={READER_ELEMENT_ID}
          isScanning={scanner.isScanning}
          isStarting={scanner.isStarting}
          isTorchOn={scanner.isTorchOn}
          torchSupported={scanner.torchSupported}
          camerasCount={scanner.camerasCount}
          barcodeInput={barcodeInput}
          inputError={inputError}
          onToggleCamera={handleToggleCamera}
          onToggleTorch={() => void scanner.toggleTorch()}
          onSwitchCamera={() => void scanner.switchCamera()}
          onBarcodeInputChange={handleBarcodeInputChange}
          onClearInput={handleClearInput}
          onSubmitBarcode={(code) => void lookupBarcode(code)}
          onSelectSample={handleSelectBarcode}
        />

        {loadingBarcode && (
          <section
            aria-label="Loading product"
            className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200/80 flex flex-col items-center justify-center text-center"
          >
            <div
              role="progressbar"
              aria-label="Fetching product data"
              className="w-11 h-11 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin mb-3"
            />
            <p className="text-sm font-semibold text-slate-800">Fetching product data...</p>
            <p className="text-xs text-slate-500 font-mono mt-1">
              Barcode: {loadingBarcode}
            </p>
          </section>
        )}

        {activeProduct && !loadingBarcode && (
          <ProductResult
            ref={productSectionRef}
            product={activeProduct.product}
            barcode={activeProduct.barcode}
          />
        )}

        <HistorySection
          history={history}
          onSelectItem={handleSelectBarcode}
          onClearHistory={handleClearHistory}
        />
      </main>
    </div>
  );
}
