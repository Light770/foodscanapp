import { ScanLogoIcon, SoundOffIcon, SoundOnIcon } from './Icons';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function Header({ soundEnabled, onToggleSound }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm shadow-emerald-500/20">
            <ScanLogoIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">
              NutriScan
            </h1>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">
              Open Food Facts Explorer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label="Toggle scan beep"
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 active:scale-95 transition flex items-center gap-1.5 text-xs font-medium border border-slate-200/80 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            {soundEnabled ? (
              <SoundOnIcon className="w-4 h-4 text-emerald-600" />
            ) : (
              <SoundOffIcon className="w-4 h-4 text-slate-400" />
            )}
            <span className="hidden sm:inline">Beep</span>
          </button>
        </div>
      </div>
    </header>
  );
}
