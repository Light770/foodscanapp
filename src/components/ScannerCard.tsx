import { useId, type FormEvent } from 'react';
import { SAMPLE_PRODUCTS } from '../services/openFoodFacts';
import {
  BoltIcon,
  CameraIcon,
  CloseIcon,
  StopCircleIcon,
  SwitchCameraIcon,
  VideoCameraIcon,
} from './Icons';

interface ScannerCardProps {
  readerElementId: string;
  isScanning: boolean;
  isStarting: boolean;
  isTorchOn: boolean;
  torchSupported: boolean;
  camerasCount: number;
  barcodeInput: string;
  inputError: string | null;
  onToggleCamera: () => void;
  onToggleTorch: () => void;
  onSwitchCamera: () => void;
  onBarcodeInputChange: (value: string) => void;
  onClearInput: () => void;
  onSubmitBarcode: (barcode: string) => void;
  onSelectSample: (barcode: string) => void;
}

export function ScannerCard({
  readerElementId,
  isScanning,
  isStarting,
  isTorchOn,
  torchSupported,
  camerasCount,
  barcodeInput,
  inputError,
  onToggleCamera,
  onToggleTorch,
  onSwitchCamera,
  onBarcodeInputChange,
  onClearInput,
  onSubmitBarcode,
  onSelectSample,
}: ScannerCardProps) {
  const barcodeInputId = useId();
  const errorId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitBarcode(barcodeInput);
  };

  return (
    <section
      aria-labelledby="scanner-heading"
      className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden"
    >
      <h2 id="scanner-heading" className="sr-only">
        Barcode Scanner
      </h2>

      {/* Camera Viewport Wrapper */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-slate-900 overflow-hidden">
        {/* html5-qrcode mount container — must remain empty for DOM isolation */}
        <div id={readerElementId} className="w-full h-full" />

        {/* Idle / Camera Off Placeholder Overlay */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-slate-800 to-slate-900 text-white z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center mb-3 border border-white/15">
              <CameraIcon className="w-7 h-7 text-emerald-400" />
            </div>
            <p className="text-sm font-semibold text-white">Ready to Scan Barcode</p>
            <p className="text-xs text-slate-300 mt-1 max-w-[240px]">
              Tap &ldquo;Start Camera&rdquo; below to scan EAN-13, EAN-8, or UPC food labels.
            </p>
          </div>
        )}

        {/* Active Viewfinder Frame Overlay */}
        {isScanning && (
          <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-center">
            <div className="relative w-64 h-40 sm:w-72 sm:h-44 rounded-2xl shadow-[0_0_0_9999px_rgba(15,23,42,0.48)]">
              <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
              <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
              <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
              <div className="scanner-laser" />
            </div>
            <span className="mt-4 px-3 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-medium backdrop-blur-sm border border-white/10">
              Align barcode inside the frame
            </span>
          </div>
        )}

        {/* Floating Camera Controls (Torch & Switch Camera) */}
        {isScanning && (torchSupported || camerasCount > 1) && (
          <div className="absolute top-3 right-3 z-30 flex items-center gap-2">
            {camerasCount > 1 && (
              <button
                type="button"
                onClick={onSwitchCamera}
                aria-label="Switch camera"
                className="p-2.5 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 backdrop-blur-md border border-white/15 active:scale-95 transition shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <SwitchCameraIcon className="w-5 h-5" />
              </button>
            )}
            {torchSupported && (
              <button
                type="button"
                onClick={onToggleTorch}
                aria-pressed={isTorchOn}
                aria-label="Toggle flashlight"
                className={`p-2.5 rounded-full backdrop-blur-md border border-white/15 active:scale-95 transition shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isTorchOn
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900/70 text-white hover:bg-slate-900'
                }`}
              >
                <BoltIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Camera Controls & Manual Input */}
      <div className="p-4 space-y-3.5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onToggleCamera}
            disabled={isStarting}
            className={`flex-1 py-3 px-4 rounded-2xl active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
              isScanning
                ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
            }`}
          >
            {isScanning ? (
              <StopCircleIcon className="w-5 h-5" />
            ) : (
              <VideoCameraIcon className="w-5 h-5" />
            )}
            <span>
              {isStarting
                ? 'Starting Camera...'
                : isScanning
                  ? 'Stop Camera'
                  : 'Start Camera Scanner'}
            </span>
          </button>
        </div>

        {/* Manual Barcode Lookup */}
        <search>
          <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <label
                htmlFor={barcodeInputId}
                className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 cursor-pointer"
              >
                Or enter barcode
              </label>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  id={barcodeInputId}
                  name="barcode"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="search"
                  value={barcodeInput}
                  onChange={(e) => onBarcodeInputChange(e.target.value)}
                  placeholder="e.g. 3017620422003"
                  aria-invalid={inputError ? 'true' : undefined}
                  aria-describedby={inputError ? errorId : undefined}
                  className={`w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-slate-100 border text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition ${
                    inputError
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200/90 focus:border-emerald-500 focus:ring-emerald-500/20'
                  }`}
                />
                {barcodeInput.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearInput}
                    aria-label="Clear barcode"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md focus-visible:outline-2 focus-visible:outline-emerald-600"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-semibold transition shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                Lookup
              </button>
            </div>

            {inputError && (
              <p id={errorId} role="alert" className="text-xs font-medium text-rose-600">
                {inputError}
              </p>
            )}
          </form>
        </search>

        {/* Sample Barcodes Chips */}
        <div className="pt-0.5">
          <p className="text-[11px] font-medium text-slate-500 mb-2">Try a sample product:</p>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PRODUCTS.map((sample) => (
              <button
                key={sample.barcode}
                type="button"
                onClick={() => onSelectSample(sample.barcode)}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-slate-200/80 text-xs font-medium text-slate-700 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <span aria-hidden="true">{sample.emoji}</span> {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
