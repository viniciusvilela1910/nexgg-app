import {FormEvent, useEffect, useState} from 'react';
import {Lock, Shield, X} from 'lucide-react';
import {
  AgendaEvent,
  CommunityReview,
  EsportsMarketEntry,
  EsportsOrg,
  Game,
  NewsArticle,
  ProPlayer,
} from '../types';
import {verifyAdminInSupabase} from '../services/supabaseClient';
import {AdminWorkspace} from './AdminWorkspace';

interface SecretAdminModalProps {
  open: boolean;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onSetAdminPasscode: (passcode: string | null) => void;
  supabaseSyncError?: string;
  games: Game[];
  news: NewsArticle[];
  players: ProPlayer[];
  orgs: EsportsOrg[];
  agendaEvents: AgendaEvent[];
  marketEntries: EsportsMarketEntry[];
  reviews: CommunityReview[];
  onClose: () => void;
  onSaveGame: (game: Game) => void;
  onDeleteGame: (gameId: string) => void;
  onSaveNews: (article: NewsArticle) => void;
  onDeleteNews: (newsId: string) => void;
  onSavePlayer: (player: ProPlayer) => void;
  onDeletePlayer: (playerId: string) => void;
  onSaveOrg: (org: EsportsOrg) => void;
  onDeleteOrg: (orgId: string) => void;
  onSaveAgendaEvent: (event: AgendaEvent) => void;
  onDeleteAgendaEvent: (eventId: string) => void;
  onSaveMarketEntry: (entry: EsportsMarketEntry) => void;
  onDeleteMarketEntry: (entryId: string) => void;
  onApproveReview: (reviewId: string) => void;
  onDeleteReview: (reviewId: string) => void;
  onResetAllData: () => void;
}

const STATIC_ADMIN_SALT = 'f4b8c2a19d3e7054a2b6c8e0f1d3a597';
const STATIC_ADMIN_HASH = 'd3fcaaa056bd094b23ca4f9351f04580fa28c8dc72b05261d558c4de8646eb24';

async function verifyStaticPasscode(passcode: string): Promise<boolean> {
  if (!window.crypto?.subtle) return false;
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passcode),
    {name: 'PBKDF2'},
    false,
    ['deriveBits']
  );
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(STATIC_ADMIN_SALT),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  const hex = Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  if (hex.length !== STATIC_ADMIN_HASH.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) {
    diff |= hex.charCodeAt(i) ^ STATIC_ADMIN_HASH.charCodeAt(i);
  }
  return diff === 0;
}

export function SecretAdminModal({
  open,
  adminToken,
  onSetAdminToken,
  onSetAdminPasscode,
  supabaseSyncError,
  onClose,
  games,
  news,
  players,
  orgs,
  agendaEvents,
  marketEntries,
  reviews,
  onSaveGame,
  onDeleteGame,
  onSaveNews,
  onDeleteNews,
  onSavePlayer,
  onDeletePlayer,
  onSaveOrg,
  onDeleteOrg,
  onSaveAgendaEvent,
  onDeleteAgendaEvent,
  onSaveMarketEntry,
  onDeleteMarketEntry,
  onApproveReview,
  onDeleteReview,
  onResetAllData,
}: SecretAdminModalProps) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setPasscode('');
      setError('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmitPassword(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const trimmed = passcode.trim();
    try {
      let useStaticFallback = false;
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({passcode: trimmed}),
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
          useStaticFallback = true;
        } else {
          const data = (await res.json()) as {token?: string; error?: string};
          if (!res.ok || !data.token) {
            setError(data.error || 'Senha inválida.');
          } else {
            onSetAdminToken(data.token);
            onSetAdminPasscode(trimmed);
            setPasscode('');
          }
          return;
        }
      } catch {
        useStaticFallback = true;
      }

      if (useStaticFallback) {
        const dbValid = await verifyAdminInSupabase(trimmed);
        const valid = dbValid !== null ? dbValid : await verifyStaticPasscode(trimmed);
        if (!valid) {
          setError('Senha inválida.');
        } else {
          onSetAdminToken('static-session-' + Date.now());
          onSetAdminPasscode(trimmed);
          setPasscode('');
        }
      }
    } catch {
      setError('Não foi possível validar o acesso.');
    } finally {
      setBusy(false);
    }
  }

  // Discreet Password Prompt Modal
  if (!adminToken) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="secret-admin-prompt-title"
        onClick={onClose}
      >
        <div
          className="w-full max-w-sm rounded-3xl border border-white/12 bg-[#0B0B14] p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#9D4EDD]/40 bg-[#9D4EDD]/15">
                <Lock className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
              </span>
              <h2
                id="secret-admin-prompt-title"
                className="font-display text-base font-bold text-white"
              >
                Acesso Restrito
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmitPassword} className="mt-4 space-y-3.5">
            {error && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200">
                {error}
              </p>
            )}
            <label className="block">
              <span className="mb-1.5 block text-xs text-slate-400">
                Senha de administrador
              </span>
              <input
                required
                autoFocus
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Digite a senha"
                className="h-11 w-full rounded-xl border border-white/12 bg-[#141424] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#9D4EDD] focus:outline-none"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-xl border border-white/10 bg-[#141424] px-4 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[40px] rounded-xl bg-[#9D4EDD] px-4 text-xs font-semibold text-white hover:bg-[#8B3FD0] disabled:opacity-60"
              >
                {busy ? 'Verificando...' : 'Confirmar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Unlocked Full Admin Panel Modal
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="secret-admin-panel-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-[#9D4EDD]/35 bg-[#0A0A13] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
            <div>
              <h2
                id="secret-admin-panel-title"
                className="font-display text-lg font-extrabold text-white"
              >
                Painel Administrativo NEXGG
              </h2>
              <p className="text-xs text-slate-400">
                Gerenciamento em tempo real de jogos, notícias, jogadores, equipes e mercado
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Painel Administrativo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/4 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <AdminWorkspace
            adminToken={adminToken}
            onSetAdminToken={(nextToken) => {
              onSetAdminToken(nextToken);
              if (!nextToken) {
                onSetAdminPasscode(null);
                onClose();
              }
            }}
            supabaseSyncError={supabaseSyncError}
            games={games}
            news={news}
            players={players}
            orgs={orgs}
            agendaEvents={agendaEvents}
            marketEntries={marketEntries}
            reviews={reviews}
            onSaveGame={onSaveGame}
            onDeleteGame={onDeleteGame}
            onSaveNews={onSaveNews}
            onDeleteNews={onDeleteNews}
            onSavePlayer={onSavePlayer}
            onDeletePlayer={onDeletePlayer}
            onSaveOrg={onSaveOrg}
            onDeleteOrg={onDeleteOrg}
            onSaveAgendaEvent={onSaveAgendaEvent}
            onDeleteAgendaEvent={onDeleteAgendaEvent}
            onSaveMarketEntry={onSaveMarketEntry}
            onDeleteMarketEntry={onDeleteMarketEntry}
            onApproveReview={onApproveReview}
            onDeleteReview={onDeleteReview}
            onResetAllData={onResetAllData}
          />
        </div>
      </div>
    </div>
  );
}
