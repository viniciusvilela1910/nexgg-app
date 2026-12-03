import {Bell, CheckCheck, Trash2, X} from 'lucide-react';
import {MainTab, NotificationItem} from '../types';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onDeleteNotification: (id: string) => void;
  onOpenGame: (gameId: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

const CATEGORY_LABELS: Record<NotificationItem['category'], string> = {
  radar: 'NEXGG Radar',
  agenda: 'Agenda',
  mercado: 'Mercado Esports',
  comunidade: 'Comunidade',
  sistema: 'Catálogo',
};

export function NotificationsDrawer({
  open,
  onClose,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onDeleteNotification,
  onOpenGame,
  onNavigateTab,
}: NotificationsDrawerProps) {
  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#0D0D18]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
            <div>
              <h2 id="notifications-title" className="font-display text-base font-bold text-white">
                Notificações
              </h2>
              <p className="text-xs text-slate-400 tabular-nums">
                {unreadCount > 0 ? `${unreadCount} não lida(s)` : 'Tudo atualizado'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                <CheckCheck className="h-3.5 w-3.5 text-[#C77DFF]" />
                <span>Ler tudo</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar notificações"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/4 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {notifications.length === 0 ? (
            <div className="rounded-2xl border border-white/8 bg-[#121222] p-6 text-center">
              <p className="text-sm font-medium text-white">Nenhuma notificação no momento</p>
              <p className="mt-1 text-xs text-slate-400">
                Novos itens adicionados ao Radar ou à Agenda aparecem aqui.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  item.read
                    ? 'border-white/6 bg-[#10101B]'
                    : 'border-[#9D4EDD]/40 bg-[#161329]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead(item.id);
                      if (item.targetGameId) {
                        onClose();
                        onOpenGame(item.targetGameId);
                      } else if (item.targetTab) {
                        onClose();
                        onNavigateTab(item.targetTab);
                      }
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="text-[11px] font-medium text-[#C77DFF]">
                      {CATEGORY_LABELS[item.category]} · {item.timestamp}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.detail}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNotification(item.id)}
                    aria-label="Remover notificação"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-white/8 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
