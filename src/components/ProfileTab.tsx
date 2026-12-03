import {FormEvent, useEffect, useState} from 'react';
import {
  Bell,
  Building2,
  Database,
  Heart,
  LogIn,
  LogOut,
  MessageSquare,
  Radar,
  Save,
  Smartphone,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {PLATFORMS} from '../data/categories';
import {getSupabaseConfig} from '../services/supabaseReady';
import {
  CommunityReview,
  EsportsOrg,
  Game,
  NotificationPreferences,
  Platform,
  ProPlayer,
  UserProfile,
} from '../types';
import {CommunitySection} from './CommunitySection';
import {GameCard} from './GameCard';
import {OrgEmblem} from './OrgEmblem';
import {PWAInstallButton} from './PWAInstallButton';

export type ProfileSubView = 'perfil' | 'comunidade';

interface ProfileTabProps {
  profile: UserProfile;
  isSignedIn: boolean;
  onRegisterLocalAccount: (data: {
    name: string;
    nickname: string;
    email: string;
    password: string;
  }) => Promise<{ok: boolean; error?: string}>;
  onLoginLocalAccount: (data: {
    email: string;
    password: string;
  }) => Promise<{ok: boolean; error?: string}>;
  onLogoutLocalAccount: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  games: Game[];
  players: ProPlayer[];
  orgs: EsportsOrg[];
  favorites: string[];
  favoritePlayerIds: string[];
  favoriteOrgIds: string[];
  radarGameIds: string[];
  reviews: CommunityReview[];
  initialSubView?: ProfileSubView;
  onSelectGame: (gameId: string) => void;
  onSelectPlayer: (playerId: string) => void;
  onSelectOrg: (orgId: string) => void;
  onToggleFavorite: (gameId: string) => void;
  onToggleFavoritePlayer: (playerId: string) => void;
  onToggleFavoriteOrg: (orgId: string) => void;
  onToggleRadar: (gameId: string) => void;
  onAddReview: (review: CommunityReview) => void;
  onReportReview: (reviewId: string, reason: string) => void;
}

export function ProfileTab({
  profile,
  isSignedIn,
  onRegisterLocalAccount,
  onLoginLocalAccount,
  onLogoutLocalAccount,
  onUpdateProfile,
  games,
  players,
  orgs,
  favorites,
  favoritePlayerIds,
  favoriteOrgIds,
  radarGameIds,
  reviews,
  initialSubView = 'perfil',
  onSelectGame,
  onSelectPlayer,
  onSelectOrg,
  onToggleFavorite,
  onToggleFavoritePlayer,
  onToggleFavoriteOrg,
  onToggleRadar,
  onAddReview,
  onReportReview,
}: ProfileTabProps) {
  const [subView, setSubView] = useState<ProfileSubView>(initialSubView);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authNick, setAuthNick] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const [nickname, setNickname] = useState(profile.nickname);
  const [bio, setBio] = useState(profile.bio);
  const [primaryPlatforms, setPrimaryPlatforms] = useState<Platform[]>(
    profile.primaryPlatforms
  );
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(
    profile.notificationPrefs
  );
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    setNickname(profile.nickname);
    setBio(profile.bio);
    setPrimaryPlatforms(profile.primaryPlatforms);
    setNotifPrefs(profile.notificationPrefs);
  }, [profile]);

  const supabaseConfig = getSupabaseConfig();
  const favoriteGames = games.filter((g) => favorites.includes(g.id));
  const favoritePlayers = players.filter((p) => favoritePlayerIds.includes(p.id));
  const favoriteOrgs = orgs.filter((o) => favoriteOrgIds.includes(o.id));

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (authMode === 'signup') {
      const res = await onRegisterLocalAccount({
        name: authName,
        nickname: authNick,
        email: authEmail,
        password: authPassword,
      });
      if (!res.ok) {
        setAuthError(res.error || 'Erro ao criar conta.');
      } else {
        setAuthPassword('');
        setAuthSuccess('Conta local criada e conectada.');
      }
    } else {
      const res = await onLoginLocalAccount({
        email: authEmail,
        password: authPassword,
      });
      if (!res.ok) {
        setAuthError(res.error || 'E-mail ou senha inválidos.');
      } else {
        setAuthPassword('');
        setAuthSuccess('Sessão iniciada.');
      }
    }
  }

  function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      nickname: nickname.trim() || 'Player NEXGG',
      handle: `@${(nickname.trim() || 'nexgg_player')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_')}`,
      bio: bio.trim(),
      primaryPlatforms,
      notificationPrefs: notifPrefs,
    });
    setProfileSavedMsg('Preferências salvas.');
    window.setTimeout(() => setProfileSavedMsg(''), 3000);
  }

  return (
    <div className="space-y-7 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Perfil &amp; Comunidade
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Gerencie sua conta, favoritos (jogos, equipes e jogadores), notificações e participe da comunidade.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0F0F1A] p-1">
          <button
            type="button"
            onClick={() => setSubView('perfil')}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'perfil'
                ? 'bg-[#9D4EDD] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Conta e Favoritos</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('comunidade')}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'comunidade'
                ? 'bg-[#9D4EDD] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Comunidade ({reviews.length})</span>
          </button>
        </div>
      </div>

      {subView === 'perfil' ? (
        <div className="space-y-8">
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {!isSignedIn ? (
              <form
                onSubmit={handleAuthSubmit}
                className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-white">
                    {authMode === 'login' ? 'Entrar na Conta NEXGG' : 'Criar Conta Local'}
                  </h2>
                  <div className="flex rounded-xl border border-white/10 bg-[#141424] p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        authMode === 'login' ? 'bg-[#9D4EDD] text-white' : 'text-slate-300'
                      }`}
                    >
                      Entrar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthError('');
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        authMode === 'signup' ? 'bg-[#9D4EDD] text-white' : 'text-slate-300'
                      }`}
                    >
                      Cadastrar
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}
                {authSuccess && (
                  <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                    {authSuccess}
                  </p>
                )}

                {authMode === 'signup' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs text-slate-400">Nome *</span>
                      <input
                        required
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs text-slate-400">Nickname *</span>
                      <input
                        required
                        type="text"
                        value={authNick}
                        onChange={(e) => setAuthNick(e.target.value)}
                        className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                      />
                    </label>
                  </div>
                )}

                <label className="block">
                  <span className="mb-1 block text-xs text-slate-400">E-mail *</span>
                  <input
                    required
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs text-slate-400">Senha *</span>
                  <input
                    required
                    minLength={4}
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#9D4EDD] px-4 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
                >
                  {authMode === 'login' ? (
                    <LogIn className="h-4 w-4" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  <span>
                    {authMode === 'login' ? 'Entrar na conta' : 'Criar conta local'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#9D4EDD]/35 bg-[#0E0E1A] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#C77DFF]">
                      Conta Conectada
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                      {profile.nickname}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {profile.name} · {profile.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onLogoutLocalAccount}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/12 bg-[#141424] px-3 text-xs font-semibold text-slate-200 hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sair</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-white/8 bg-[#141424] p-3">
                    <p className="text-[11px] text-slate-400">Jogos</p>
                    <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                      {favorites.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-[#141424] p-3">
                    <p className="text-[11px] text-slate-400">Equipes</p>
                    <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                      {favoriteOrgIds.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-[#141424] p-3">
                    <p className="text-[11px] text-slate-400">Jogadores</p>
                    <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                      {favoritePlayerIds.length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSaveProfile}
              className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-white">
                  Preferências e Notificações
                </h2>
                {profileSavedMsg && (
                  <span className="text-xs font-semibold text-emerald-400">
                    {profileSavedMsg}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs text-slate-400">Nickname exibido</span>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-slate-400">Bio curta</span>
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-slate-400">
                  Plataformas favoritas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORMS.map((p) => {
                    const active = primaryPlatforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() =>
                          setPrimaryPlatforms((prev) =>
                            prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
                          )
                        }
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                          active
                            ? 'border-[#9D4EDD] bg-[#9D4EDD]/25 text-[#E0AAFF]'
                            : 'border-white/10 bg-[#141424] text-slate-300'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 border-t border-white/8 pt-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Bell className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                  <span>Alertas Personalizados</span>
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      {key: 'releases', label: 'Novos lançamentos'},
                      {key: 'esportsMarket', label: 'Mercado Esports'},
                      {key: 'radarAlerts', label: 'Lembretes do Radar'},
                      {key: 'community', label: 'Atividade da Comunidade'},
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between rounded-xl border border-white/8 bg-[#141424] px-3 py-2 text-xs text-slate-200"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={notifPrefs[item.key]}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#9D4EDD]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
              >
                <Save className="h-4 w-4" />
                <span>Salvar preferências</span>
              </button>
            </form>
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[#0D0D18] p-4">
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-white">
                    NEXGG Aplicativo Instalável (PWA)
                  </p>
                  <p className="text-xs text-slate-400">
                    Manifesto e Service Worker configurados para uso offline e instalação.
                  </p>
                </div>
              </div>
              <PWAInstallButton />
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#0D0D18] p-4">
              <Database className="h-5 w-5 shrink-0 text-[#C77DFF]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-white">
                  Persistência Local &amp; Estrutura Supabase
                </p>
                <p className="text-xs text-slate-400">
                  {supabaseConfig.enabled
                    ? 'Sincronização Supabase ativa.'
                    : 'Operando em persistência local com esquema pronto para nuvem.'}
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-white/8 bg-[#0E0E1A] p-5">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-white">
                <Building2 className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
                <span>Equipes Favoritas ({favoriteOrgs.length})</span>
              </h2>
              {favoriteOrgs.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Favorite equipes na aba Esports para acessá-las rapidamente aqui.
                </p>
              ) : (
                <div className="space-y-2">
                  {favoriteOrgs.map((org) => (
                    <div
                      key={org.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#141424] p-3"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectOrg(org.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <OrgEmblem org={org} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-white">{org.name}</p>
                          <p className="truncate text-xs text-slate-400">
                            {org.country} · {org.games.slice(0, 2).join(', ')}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteOrg(org.id)}
                        aria-label={`Remover ${org.name}`}
                        className="p-2 text-rose-300 hover:text-rose-200"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-white/8 bg-[#0E0E1A] p-5">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-white">
                <UserCheck className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
                <span>Jogadores Favoritos ({favoritePlayers.length})</span>
              </h2>
              {favoritePlayers.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Favorite jogadores profissionais na Central Esports para acompanhá-los aqui.
                </p>
              ) : (
                <div className="space-y-2">
                  {favoritePlayers.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#141424] p-3"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPlayer(p.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-bold text-white">
                          {p.nickname} · {p.gameTitle}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {p.fullName} · {p.currentTeamName}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoritePlayer(p.id)}
                        aria-label={`Remover ${p.nickname}`}
                        className="p-2 text-rose-300 hover:text-rose-200"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section aria-labelledby="favorites-heading">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-400" aria-hidden="true" />
                <h2 id="favorites-heading" className="font-display text-xl font-bold text-white">
                  Jogos Favoritos ({favoriteGames.length})
                </h2>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
                <Radar className="h-3.5 w-3.5 text-[#C77DFF]" />
                {radarGameIds.length} no Radar
              </span>
            </div>

            {favoriteGames.length === 0 ? (
              <div className="rounded-3xl border border-white/8 bg-[#0E0E1A] p-8 text-center">
                <p className="text-sm font-semibold text-white">
                  Sua lista de jogos favoritos está vazia
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Toque no ícone de coração em qualquer jogo na tela inicial ou no Catálogo.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {favoriteGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorite={favorites.includes(game.id)}
                    isOnRadar={radarGameIds.includes(game.id)}
                    onSelect={onSelectGame}
                    onToggleFavorite={onToggleFavorite}
                    onToggleRadar={onToggleRadar}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <CommunitySection
          games={games}
          reviews={reviews}
          authorAccountId={profile.accountId}
          authorNickname={profile.nickname}
          onAddReview={onAddReview}
          onReportReview={onReportReview}
          onSelectGame={onSelectGame}
        />
      )}
    </div>
  );
}
