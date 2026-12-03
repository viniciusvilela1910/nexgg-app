import {Calendar, Gamepad2, Home, Trophy, User} from 'lucide-react';
import {MainTab} from '../types';

interface BottomNavProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

const NAV_ITEMS: {id: MainTab; label: string; icon: typeof Home}[] = [
  {id: 'inicio', label: 'Início', icon: Home},
  {id: 'esports', label: 'Esports', icon: Trophy},
  {id: 'jogos', label: 'Jogos', icon: Gamepad2},
  {id: 'agenda', label: 'Agenda', icon: Calendar},
  {id: 'perfil', label: 'Perfil', icon: User},
];

export function BottomNav({activeTab, onSelectTab}: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0A0A14]/95 backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-3xl grid-cols-5 items-center px-1 sm:px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD] ${
                isActive ? 'text-[#C77DFF]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-[#9D4EDD]"
                />
              )}
              <Icon
                className={`h-5 w-5 transition-transform duration-150 ${
                  isActive ? 'scale-105 text-[#9D4EDD]' : 'text-current'
                }`}
                strokeWidth={isActive ? 2.25 : 1.85}
                aria-hidden="true"
              />
              <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
