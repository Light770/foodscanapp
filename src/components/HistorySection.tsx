import type { ScanHistoryItem } from '../types/product';
import { getHistoryBadgeStyle } from '../utils/productFormatters';
import { ProductImage } from './ProductImage';

interface HistorySectionProps {
  history: ScanHistoryItem[];
  onSelectItem: (barcode: string) => void;
  onClearHistory: () => void;
}

export function HistorySection({
  history,
  onSelectItem,
  onClearHistory,
}: HistorySectionProps) {
  return (
    <section
      aria-labelledby="history-heading"
      className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h2 id="history-heading" className="text-sm font-bold text-slate-900">
            Recent Scans
          </h2>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {history.length}
          </span>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 rounded-md px-1.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            Clear
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">
          Your scanned products will appear here.
        </p>
      ) : (
        <ul className="space-y-2">
          {history.map((item) => {
            const { badgeClass, gradeText } = getHistoryBadgeStyle(item.nutriscore);

            return (
              <li key={item.barcode}>
                <button
                  type="button"
                  onClick={() => onSelectItem(item.barcode)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 active:bg-slate-100 border border-slate-100 transition text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-100 p-1 shrink-0 border border-slate-200/60 overflow-hidden">
                    <ProductImage
                      key={item.image ?? 'empty'}
                      src={item.image}
                      alt=""
                      compact
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.brand} • <span className="font-mono">{item.barcode}</span>
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 ${badgeClass}`}
                  >
                    {gradeText}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
