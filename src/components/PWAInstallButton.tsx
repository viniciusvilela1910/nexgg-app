import {useState} from 'react';
import {Download, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({compact = false}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#9D4EDD]/50 bg-[#9D4EDD]/20 px-3 text-xs font-semibold text-[#E0AAFF] transition-colors hover:bg-[#9D4EDD]/30 hover:text-white whitespace-nowrap"
      >
        <Download className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
        <span>{compact ? 'Instalar' : 'Instalar App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-white/12 bg-[#10101D] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#9D4EDD]/60 hover:text-white whitespace-nowrap"
        >
          <Smartphone className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
          <span>{compact ? 'iOS App' : 'Instalar no iOS'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-white/12 bg-[#0D0D18] p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Instalar NEXGG no iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fechar instruções"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-slate-300">
                <li>1. Toque no botão Compartilhar na barra do Safari.</li>
                <li>2. Selecione Adicionar à Tela de Início.</li>
                <li>3. Confirme tocando em Adicionar.</li>
              </ol>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
