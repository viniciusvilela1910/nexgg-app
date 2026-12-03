import {FormEvent, useEffect, useState} from 'react';
import {
  Building2,
  CalendarPlus,
  Check,
  Database,
  Edit3,
  Lock,
  LogOut,
  Newspaper,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Trophy,
  UserPlus,
} from 'lucide-react';
import {GAME_CATEGORIES, PLATFORMS} from '../data/categories';
import {ESPORTS_TITLES} from '../data/esports';
import {getSupabaseCredentials} from '../services/supabaseClient';
import {
  AgeRating,
  AgendaCategory,
  AgendaEvent,
  CommunityReview,
  EsportsMarketEntry,
  EsportsOrg,
  EsportsTitle,
  Game,
  MarketMovementType,
  NewsArticle,
  Platform,
  PricingModel,
  ProPlayer,
} from '../types';

export type AdminSectionTab =
  | 'jogos'
  | 'noticias'
  | 'jogadores'
  | 'equipes'
  | 'campeonatos'
  | 'mercado'
  | 'moderacao';

const MOVEMENT_TYPES: MarketMovementType[] = [
  'Transferência confirmada',
  'Rumor',
  'Jogador contratado',
  'Dispensado',
  'Emprestado',
  'Sem equipe',
  'Aposentado',
  'Retornando',
];

interface AdminWorkspaceProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  supabaseSyncError?: string;
  initialSection?: AdminSectionTab;
  prefillEsportsTitle?: EsportsTitle;
  games: Game[];
  news: NewsArticle[];
  players: ProPlayer[];
  orgs: EsportsOrg[];
  agendaEvents: AgendaEvent[];
  marketEntries: EsportsMarketEntry[];
  reviews: CommunityReview[];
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

export function AdminWorkspace({
  adminToken,
  onSetAdminToken,
  supabaseSyncError,
  initialSection = 'jogos',
  prefillEsportsTitle,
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
}: AdminWorkspaceProps) {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [section, setSection] = useState<AdminSectionTab>(initialSection);
  const [feedback, setFeedback] = useState('');

  // Game form (supports create & edit)
  const [editingGameId, setEditingGameId] = useState<string>('');
  const [gameName, setGameName] = useState('');
  const [gameDev, setGameDev] = useState('');
  const [gamePub, setGamePub] = useState('');
  const [gameReleaseDate, setGameReleaseDate] = useState('');
  const [gameReleaseYear, setGameReleaseYear] = useState('2026');
  const [gameModel, setGameModel] = useState<PricingModel>('Pago');
  const [gameAge, setGameAge] = useState<AgeRating>('12+');
  const [gamePlatforms, setGamePlatforms] = useState<Platform[]>(['PC']);
  const [gameGenres, setGameGenres] = useState<string[]>(['Ação']);
  const [gameDescription, setGameDescription] = useState('');
  const [gameUpcoming, setGameUpcoming] = useState(false);

  // News form (create & edit)
  const [editingNewsId, setEditingNewsId] = useState<string>('');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsArticle['category']>('Esports');
  const [newsGameTitle, setNewsGameTitle] = useState('');
  const [newsSource, setNewsSource] = useState('');
  const [newsSummary, setNewsSummary] = useState('');

  // Player form (create & edit)
  const [editingPlayerId, setEditingPlayerId] = useState<string>('');
  const [playerFullName, setPlayerFullName] = useState('');
  const [playerNick, setPlayerNick] = useState('');
  const [playerCountry, setPlayerCountry] = useState('Brasil');
  const [playerGame, setPlayerGame] = useState<EsportsTitle>('Rocket League');
  const [playerRole, setPlayerRole] = useState('');
  const [playerTeamId, setPlayerTeamId] = useState<string>('');
  const [playerTitlesText, setPlayerTitlesText] = useState('');
  const [playerMatches, setPlayerMatches] = useState('120');
  const [playerWins, setPlayerWins] = useState('80');
  const [playerStat3, setPlayerStat3] = useState('180');
  const [playerStat4, setPlayerStat4] = useState('95');
  const [playerStat5, setPlayerStat5] = useState('210');

  // Org form (create & edit)
  const [editingOrgId, setEditingOrgId] = useState<string>('');
  const [orgName, setOrgName] = useState('');
  const [orgTag, setOrgTag] = useState('');
  const [orgCountry, setOrgCountry] = useState('Brasil');
  const [orgGames, setOrgGames] = useState<EsportsTitle[]>(['Counter-Strike 2']);
  const [orgAchievements, setOrgAchievements] = useState('');
  const [orgFormer, setOrgFormer] = useState('');
  const [orgHistory, setOrgHistory] = useState('');

  // Agenda / Championship form (create & edit)
  const [editingAgendaId, setEditingAgendaId] = useState<string>('');
  const [agendaTitle, setAgendaTitle] = useState('');
  const [agendaCategory, setAgendaCategory] = useState<AgendaCategory>('Campeonatos');
  const [agendaDateLabel, setAgendaDateLabel] = useState('');
  const [agendaIsoDate, setAgendaIsoDate] = useState('2026-12-15');
  const [agendaCircuit, setAgendaCircuit] = useState('');
  const [agendaPlatforms, setAgendaPlatforms] = useState('');
  const [agendaSource, setAgendaSource] = useState('');
  const [agendaSummary, setAgendaSummary] = useState('');

  // Market form (create & edit)
  const [editingMarketId, setEditingMarketId] = useState<string>('');
  const [marketGame, setMarketGame] = useState<EsportsTitle>(
    prefillEsportsTitle || 'Counter-Strike 2'
  );
  const [marketMovementType, setMarketMovementType] = useState<MarketMovementType>(
    'Transferência confirmada'
  );
  const [marketPlayer, setMarketPlayer] = useState('');
  const [marketFrom, setMarketFrom] = useState('');
  const [marketTo, setMarketTo] = useState('');
  const [marketNote, setMarketNote] = useState('');
  const [marketSource, setMarketSource] = useState('');
  const [marketDate, setMarketDate] = useState('2026-12-03');

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (prefillEsportsTitle) {
      setMarketGame(prefillEsportsTitle);
    }
  }, [prefillEsportsTitle]);

  function flash(msg: string) {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3500);
  }

  async function handleLoginAdmin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: passcodeInput.trim()}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Senha incorreta.');
      } else {
        onSetAdminToken(data.token);
        setPasscodeInput('');
      }
    } catch {
      setAuthError('Falha ao validar acesso.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogoutAdmin() {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {Authorization: `Bearer ${adminToken}`},
        });
      } catch {
        // ignore network error
      }
    }
    onSetAdminToken(null);
  }

  // Gate UI when not unlocked
  if (!adminToken) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#9D4EDD]/35 bg-[#0E0E1A] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#9D4EDD]/45 bg-[#9D4EDD]/20">
            <Lock className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">
              Acesso Restrito
            </h2>
            <p className="text-xs text-slate-400">
              Digite a senha administrativa para gerenciar o catálogo, Esports e moderação.
            </p>
          </div>
        </div>

        {authError && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
            {authError}
          </div>
        )}

        <form onSubmit={handleLoginAdmin} className="mt-5 space-y-3.5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">
              Senha administrativa
            </span>
            <input
              required
              type="password"
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder="Digite a senha"
              className="h-11 w-full rounded-xl border border-white/12 bg-[#141424] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#9D4EDD] focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={authBusy}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>{authBusy ? 'Validando...' : 'Desbloquear'}</span>
          </button>
        </form>
      </div>
    );
  }

  function loadGameForEdit(game: Game) {
    setEditingGameId(game.id);
    setGameName(game.name);
    setGameDev(game.developer);
    setGamePub(game.publisher);
    setGameReleaseDate(game.releaseDate);
    setGameReleaseYear(String(game.releaseYear));
    setGameModel(game.model);
    setGameAge(game.ageRating);
    setGamePlatforms(game.platforms);
    setGameGenres(game.genres);
    setGameDescription(game.description);
    setGameUpcoming(Boolean(game.isUpcoming));
  }

  function handleSubmitGame(e: FormEvent) {
    e.preventDefault();
    if (!gameName.trim() || !gameDev.trim() || !gameDescription.trim()) return;
    const existing = games.find((g) => g.id === editingGameId);
    const yearNum = Number.parseInt(gameReleaseYear, 10) || 2026;
    const payload: Game = {
      ...(existing || {}),
      id: existing ? existing.id : `custom-game-${Date.now()}`,
      name: gameName.trim(),
      description: gameDescription.trim(),
      developer: gameDev.trim(),
      publisher: gamePub.trim() || gameDev.trim(),
      releaseDate: gameReleaseDate.trim() || String(yearNum),
      releaseYear: yearNum,
      platforms: gamePlatforms.length > 0 ? gamePlatforms : ['PC'],
      genres: gameGenres.length > 0 ? gameGenres : ['Ação'],
      model: gameModel,
      ageRating: gameAge,
      accentColor: existing?.accentColor || '#9D4EDD',
      secondaryColor: existing?.secondaryColor || '#161629',
      homeSections: gameUpcoming
        ? ['lancamento']
        : existing?.homeSections || ['destaque'],
      similarGameIds: existing?.similarGameIds || [],
      isUpcoming: gameUpcoming,
      isCustom: existing ? existing.isCustom : true,
    };
    onSaveGame(payload);
    setEditingGameId('');
    setGameName('');
    setGameDev('');
    setGamePub('');
    setGameReleaseDate('');
    setGameDescription('');
    setGameUpcoming(false);
    flash(
      existing
        ? `Jogo "${payload.name}" atualizado em tempo real.`
        : `Jogo "${payload.name}" cadastrado no catálogo.`
    );
  }

  function loadNewsForEdit(article: NewsArticle) {
    setEditingNewsId(article.id);
    setNewsTitle(article.title);
    setNewsCategory(article.category);
    setNewsGameTitle(article.relatedGameTitle || '');
    setNewsSource(article.source);
    setNewsSummary(article.summary);
  }

  function handleSubmitNews(e: FormEvent) {
    e.preventDefault();
    if (!newsTitle.trim() || !newsSummary.trim() || !newsSource.trim()) return;
    const existing = news.find((n) => n.id === editingNewsId);
    const article: NewsArticle = {
      id: existing ? existing.id : `news-${Date.now()}`,
      title: newsTitle.trim(),
      summary: newsSummary.trim(),
      category: newsCategory,
      relatedGameTitle: newsGameTitle.trim() || undefined,
      source: newsSource.trim(),
      publishedAt: existing?.publishedAt || new Date().toLocaleDateString('pt-BR'),
      isCustom: true,
    };
    onSaveNews(article);
    setEditingNewsId('');
    setNewsTitle('');
    setNewsGameTitle('');
    setNewsSource('');
    setNewsSummary('');
    flash(
      existing
        ? `Notícia "${article.title}" atualizada.`
        : `Notícia "${article.title}" publicada na Tela Inicial.`
    );
  }

  function loadPlayerForEdit(p: ProPlayer) {
    setEditingPlayerId(p.id);
    setPlayerFullName(p.fullName);
    setPlayerNick(p.nickname);
    setPlayerCountry(p.country);
    setPlayerGame(p.gameTitle);
    setPlayerRole(p.role);
    setPlayerTeamId(p.currentTeamId || '');
    setPlayerTitlesText(p.titles.join(', '));
    setPlayerMatches(String(p.stats[0]?.value ?? 0));
    setPlayerWins(String(p.stats[1]?.value ?? 0));
    setPlayerStat3(String(p.stats[2]?.value ?? 0));
    setPlayerStat4(String(p.stats[3]?.value ?? 0));
    setPlayerStat5(String(p.stats[4]?.value ?? 0));
  }

  function handleSubmitPlayer(e: FormEvent) {
    e.preventDefault();
    if (!playerNick.trim() || !playerFullName.trim()) return;
    const existing = players.find((p) => p.id === editingPlayerId);
    const linkedOrg = orgs.find((o) => o.id === playerTeamId);
    const isRL = playerGame === 'Rocket League';

    const payload: ProPlayer = {
      id: existing ? existing.id : `player-custom-${Date.now()}`,
      fullName: playerFullName.trim(),
      nickname: playerNick.trim(),
      country: playerCountry.trim() || 'Brasil',
      gameTitle: playerGame,
      role: playerRole.trim() || 'Titular',
      currentTeamId: linkedOrg?.id || null,
      currentTeamName: linkedOrg?.name || 'Sem equipe',
      teamHistory: existing?.teamHistory || [linkedOrg?.name || 'Sem equipe'],
      titles: playerTitlesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      stats: [
        {key: 'matches', label: 'Partidas', value: Number(playerMatches) || 0},
        {key: 'wins', label: 'Vitórias', value: Number(playerWins) || 0},
        {
          key: isRL ? 'goals' : 'kills',
          label: isRL ? 'Gols' : 'Abates',
          value: Number(playerStat3) || 0,
        },
        {key: 'assists', label: 'Assistências', value: Number(playerStat4) || 0},
        {
          key: isRL ? 'saves' : 'rating',
          label: isRL ? 'Defesas' : 'Impacto / Clutches',
          value: Number(playerStat5) || 0,
        },
      ],
      rankingPoints: existing?.rankingPoints || 2150,
      isCustom: existing ? existing.isCustom : true,
    };

    onSavePlayer(payload);
    setEditingPlayerId('');
    setPlayerFullName('');
    setPlayerNick('');
    setPlayerRole('');
    setPlayerTitlesText('');
    flash(
      existing
        ? `Jogador "${payload.nickname}" atualizado.`
        : `Jogador "${payload.nickname}" cadastrado na Central Esports.`
    );
  }

  function loadOrgForEdit(org: EsportsOrg) {
    setEditingOrgId(org.id);
    setOrgName(org.name);
    setOrgTag(org.tag);
    setOrgCountry(org.country);
    setOrgGames(org.games);
    setOrgAchievements(org.achievements.join(', '));
    setOrgFormer(org.formerPlayers.join(', '));
    setOrgHistory(org.historySummary);
  }

  function handleSubmitOrg(e: FormEvent) {
    e.preventDefault();
    if (!orgName.trim() || !orgTag.trim()) return;
    const existing = orgs.find((o) => o.id === editingOrgId);
    const payload: EsportsOrg = {
      id: existing ? existing.id : `org-custom-${Date.now()}`,
      name: orgName.trim(),
      tag: orgTag.trim().toUpperCase(),
      country: orgCountry.trim() || 'Brasil',
      accentColor: existing?.accentColor || '#9D4EDD',
      games: orgGames.length > 0 ? orgGames : ['Counter-Strike 2'],
      currentRosterIds: existing?.currentRosterIds || [],
      formerPlayers: orgFormer
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      achievements: orgAchievements
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      historySummary: orgHistory.trim() || 'Organização competitiva cadastrada no NEXGG.',
      rankingScore: existing?.rankingScore || 88,
      isCustom: existing ? existing.isCustom : true,
    };

    onSaveOrg(payload);
    setEditingOrgId('');
    setOrgName('');
    setOrgTag('');
    setOrgAchievements('');
    setOrgFormer('');
    setOrgHistory('');
    flash(
      existing
        ? `Organização "${payload.name}" atualizada.`
        : `Organização "${payload.name}" cadastrada.`
    );
  }

  function loadAgendaForEdit(ev: AgendaEvent) {
    setEditingAgendaId(ev.id);
    setAgendaTitle(ev.title);
    setAgendaCategory(ev.category);
    setAgendaDateLabel(ev.dateLabel);
    setAgendaIsoDate(ev.isoSortDate);
    setAgendaCircuit(ev.gameOrCircuit);
    setAgendaPlatforms(ev.platformsOrRegion);
    setAgendaSource(ev.verifiedStatus);
    setAgendaSummary(ev.summary);
  }

  function handleSubmitAgenda(e: FormEvent) {
    e.preventDefault();
    if (!agendaTitle.trim() || !agendaSummary.trim()) return;
    const existing = agendaEvents.find((ev) => ev.id === editingAgendaId);
    const event: AgendaEvent = {
      ...(existing || {}),
      id: existing ? existing.id : `agenda-custom-${Date.now()}`,
      title: agendaTitle.trim(),
      category: agendaCategory,
      dateLabel: agendaDateLabel.trim() || agendaIsoDate,
      isoSortDate: agendaIsoDate || '2026-12-31',
      gameOrCircuit: agendaCircuit.trim() || 'Circuito Oficial',
      platformsOrRegion: agendaPlatforms.trim() || 'Global',
      verifiedStatus: agendaSource.trim() || 'Registro administrativo',
      summary: agendaSummary.trim(),
      isCustom: existing ? existing.isCustom : true,
    };
    onSaveAgendaEvent(event);
    setEditingAgendaId('');
    setAgendaTitle('');
    setAgendaDateLabel('');
    setAgendaCircuit('');
    setAgendaPlatforms('');
    setAgendaSource('');
    setAgendaSummary('');
    flash(
      existing
        ? `Evento "${event.title}" atualizado na Agenda.`
        : `Evento "${event.title}" publicado na Agenda.`
    );
  }

  function loadMarketForEdit(entry: EsportsMarketEntry) {
    setEditingMarketId(entry.id);
    setMarketGame(entry.gameTitle);
    setMarketMovementType(entry.movementType);
    setMarketPlayer(entry.playerOrCoach);
    setMarketFrom(entry.fromTeam);
    setMarketTo(entry.toTeam);
    setMarketNote(entry.roleOrNote);
    setMarketSource(entry.source);
    setMarketDate(entry.date);
  }

  function handleSubmitMarket(e: FormEvent) {
    e.preventDefault();
    if (!marketPlayer.trim() || !marketTo.trim() || !marketSource.trim()) return;
    const existing = marketEntries.find((m) => m.id === editingMarketId);
    const entry: EsportsMarketEntry = {
      id: existing ? existing.id : `market-${Date.now()}`,
      gameTitle: marketGame,
      movementType: marketMovementType,
      playerOrCoach: marketPlayer.trim(),
      fromTeam: marketFrom.trim() || 'Sem equipe anterior',
      toTeam: marketTo.trim(),
      roleOrNote: marketNote.trim(),
      source: marketSource.trim(),
      date: marketDate || '2026-12-03',
      isCustom: true,
    };
    onSaveMarketEntry(entry);
    setEditingMarketId('');
    setMarketPlayer('');
    setMarketFrom('');
    setMarketTo('');
    setMarketNote('');
    setMarketSource('');
    flash(
      existing
        ? `Movimentação de ${entry.playerOrCoach} atualizada.`
        : `${entry.movementType} registrada para ${entry.playerOrCoach} em ${entry.gameTitle}.`
    );
  }

  const reportedReviews = reviews.filter((r) => r.reported);
  const supabaseCreds = getSupabaseCredentials();

  return (
    <div className="space-y-6">
      {/* Top Admin Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0E0E1A] p-3.5">
        <div className="nex-scroll flex flex-wrap items-center gap-1.5">
          {(
            [
              {id: 'jogos', label: 'Jogos', icon: Plus},
              {id: 'noticias', label: 'Notícias', icon: Newspaper},
              {id: 'jogadores', label: 'Jogadores', icon: UserPlus},
              {id: 'equipes', label: 'Equipes', icon: Building2},
              {id: 'campeonatos', label: 'Campeonatos / Agenda', icon: CalendarPlus},
              {id: 'mercado', label: 'Mercado Esports', icon: Trophy},
              {
                id: 'moderacao',
                label: `Moderação (${reportedReviews.length})`,
                icon: ShieldAlert,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#9D4EDD] text-white'
                    : 'bg-[#141424] text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetAllData}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/4 px-3 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar base</span>
          </button>

          <button
            type="button"
            onClick={handleLogoutAdmin}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Bloquear Admin</span>
          </button>
        </div>
      </div>

      {/* Supabase Real-Time Status */}
      <div
        className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs ${
          supabaseCreds.status === 'connected' && !supabaseSyncError
            ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
            : 'border-amber-400/35 bg-amber-500/10 text-amber-100'
        }`}
      >
        <Database className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="min-w-0">
          {supabaseCreds.status === 'connected' && !supabaseSyncError ? (
            <p className="font-medium">
              Supabase conectado em tempo real ({supabaseCreds.url}). Todas as criações, edições e exclusões sincronizam instantaneamente para todos os usuários.
            </p>
          ) : supabaseCreds.status !== 'connected' ? (
            <p>
              <strong>Configuração pendente do Supabase:</strong>{' '}
              {supabaseCreds.status === 'invalid_key'
                ? 'A chave pública informada é uma URL e não a chave "anon public" do Supabase. '
                : 'A variável VITE_SUPABASE_ANON_KEY ainda não foi configurada. '}
              Defina <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> nos Secrets / <code className="font-mono">.env</code> com a chave <code className="font-mono">anon public</code> do projeto <code className="font-mono">{supabaseCreds.url}</code> para persistir globalmente.
            </p>
          ) : (
            <p>
              <strong>Aviso de sincronização Supabase:</strong> {supabaseSyncError}
            </p>
          )}
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-emerald-200">
          {feedback}
        </div>
      )}

      {/* 1. JOGOS (CADASTRAR E EDITAR) */}
      {section === 'jogos' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmitGame}
            className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                {editingGameId ? 'Editar Jogo Existente' : 'Cadastrar Novo Jogo'}
              </h3>
              <select
                value={editingGameId}
                onChange={(e) => {
                  const id = e.target.value;
                  if (!id) {
                    setEditingGameId('');
                    setGameName('');
                    setGameDev('');
                    setGamePub('');
                    setGameDescription('');
                  } else {
                    const found = games.find((g) => g.id === id);
                    if (found) loadGameForEdit(found);
                  }
                }}
                className="h-10 rounded-xl border border-white/10 bg-[#141424] px-3 text-xs text-white focus:outline-none"
              >
                <option value="">+ Criar novo jogo</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    Editar: {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Nome do jogo *
                </span>
                <input
                  required
                  type="text"
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Desenvolvedora *
                </span>
                <input
                  required
                  type="text"
                  value={gameDev}
                  onChange={(e) => setGameDev(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Distribuidora
                </span>
                <input
                  type="text"
                  value={gamePub}
                  onChange={(e) => setGamePub(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Data de lançamento
                </span>
                <input
                  type="text"
                  value={gameReleaseDate}
                  onChange={(e) => setGameReleaseDate(e.target.value)}
                  placeholder="Ex: 25/05/2026"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Ano
                </span>
                <input
                  type="number"
                  value={gameReleaseYear}
                  onChange={(e) => setGameReleaseYear(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">
                    Modelo
                  </span>
                  <select
                    value={gameModel}
                    onChange={(e) => setGameModel(e.target.value as PricingModel)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
                  >
                    <option value="Pago">Pago</option>
                    <option value="Gratuito">Gratuito</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">
                    Classificação
                  </span>
                  <select
                    value={gameAge}
                    onChange={(e) => setGameAge(e.target.value as AgeRating)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
                  >
                    {(['Livre', '10+', '12+', '14+', '16+', '18+'] as AgeRating[]).map(
                      (r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      )
                    )}
                  </select>
                </label>
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-slate-400">
                Plataformas
              </span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const active = gamePlatforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        setGamePlatforms((prev) =>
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

            <div>
              <span className="mb-2 block text-xs font-medium text-slate-400">
                Gêneros
              </span>
              <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-2xl border border-white/8 bg-[#121220] p-3">
                {GAME_CATEGORIES.map((genre) => {
                  const active = gameGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() =>
                        setGameGenres((prev) =>
                          prev.includes(genre)
                            ? prev.filter((x) => x !== genre)
                            : [...prev, genre]
                        )
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        active
                          ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                          : 'border-white/10 bg-[#17172A] text-slate-300'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Descrição *
              </span>
              <textarea
                required
                rows={3}
                value={gameDescription}
                onChange={(e) => setGameDescription(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#141424] p-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
              />
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={gameUpcoming}
                onChange={(e) => setGameUpcoming(e.target.checked)}
                className="h-4 w-4 accent-[#9D4EDD]"
              />
              <span>Exibir em Próximos Lançamentos</span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
              >
                {editingGameId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{editingGameId ? 'Salvar alterações no jogo' : 'Publicar no Catálogo'}</span>
              </button>

              {editingGameId && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteGame(editingGameId);
                    setEditingGameId('');
                    setGameName('');
                    setGameDev('');
                    setGamePub('');
                    setGameDescription('');
                    flash('Jogo excluído do catálogo.');
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Excluir jogo selecionado</span>
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* 2. NOTÍCIAS */}
      {section === 'noticias' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmitNews}
            className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                {editingNewsId ? 'Editar Notícia Publicada' : 'Publicar Notícia Verificada'}
              </h3>
              {editingNewsId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNewsId('');
                    setNewsTitle('');
                    setNewsGameTitle('');
                    setNewsSource('');
                    setNewsSummary('');
                  }}
                  className="rounded-xl border border-white/10 bg-[#141424] px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  Cancelar edição
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Manchete / Título *
                </span>
                <input
                  required
                  type="text"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Categoria
                </span>
                <select
                  value={newsCategory}
                  onChange={(e) =>
                    setNewsCategory(e.target.value as NewsArticle['category'])
                  }
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
                >
                  <option value="Esports">Esports</option>
                  <option value="Jogos">Jogos</option>
                  <option value="Atualizações">Atualizações</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Jogo relacionado
                </span>
                <input
                  type="text"
                  value={newsGameTitle}
                  onChange={(e) => setNewsGameTitle(e.target.value)}
                  placeholder="Ex: Counter-Strike 2"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Fonte oficial *
                </span>
                <input
                  required
                  type="text"
                  value={newsSource}
                  onChange={(e) => setNewsSource(e.target.value)}
                  placeholder="Ex: Comunicado oficial Riot Games / Valve"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Resumo *
                </span>
                <textarea
                  required
                  rows={3}
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#141424] p-3 text-sm text-white focus:outline-none"
                />
              </label>
            </div>
            <button
              type="submit"
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
            >
              {editingNewsId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{editingNewsId ? 'Salvar alterações na notícia' : 'Publicar notícia'}</span>
            </button>
          </form>

          {news.length > 0 && (
            <div className="space-y-2">
              {news.map((n) => (
                <div
                  key={n.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121220] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{n.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {n.category} · {n.source} · {n.publishedAt}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => loadNewsForEdit(n)}
                      aria-label="Editar notícia"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-[#C77DFF]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNews(n.id)}
                      aria-label="Excluir notícia"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. JOGADORES */}
      {section === 'jogadores' && (
        <form
          onSubmit={handleSubmitPlayer}
          className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-white">
              {editingPlayerId ? 'Editar Jogador Profissional' : 'Cadastrar Jogador Profissional'}
            </h3>
            <select
              value={editingPlayerId}
              onChange={(e) => {
                const id = e.target.value;
                if (!id) {
                  setEditingPlayerId('');
                  setPlayerFullName('');
                  setPlayerNick('');
                } else {
                  const found = players.find((p) => p.id === id);
                  if (found) loadPlayerForEdit(found);
                }
              }}
              className="h-10 rounded-xl border border-white/10 bg-[#141424] px-3 text-xs text-white focus:outline-none"
            >
              <option value="">+ Cadastrar novo jogador</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  Editar: {p.nickname} ({p.gameTitle})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Nickname *
              </span>
              <input
                required
                type="text"
                value={playerNick}
                onChange={(e) => setPlayerNick(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Nome completo *
              </span>
              <input
                required
                type="text"
                value={playerFullName}
                onChange={(e) => setPlayerFullName(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                País
              </span>
              <input
                type="text"
                value={playerCountry}
                onChange={(e) => setPlayerCountry(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Modalidade Esports
              </span>
              <select
                value={playerGame}
                onChange={(e) => setPlayerGame(e.target.value as EsportsTitle)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              >
                {ESPORTS_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Equipe Atual
              </span>
              <select
                value={playerTeamId}
                onChange={(e) => setPlayerTeamId(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              >
                <option value="">Sem equipe</option>
                {orgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Função / Posição
              </span>
              <input
                type="text"
                value={playerRole}
                onChange={(e) => setPlayerRole(e.target.value)}
                placeholder="Ex: Capitão / Striker / AWPer"
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Partidas</span>
              <input
                type="number"
                value={playerMatches}
                onChange={(e) => setPlayerMatches(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Vitórias</span>
              <input
                type="number"
                value={playerWins}
                onChange={(e) => setPlayerWins(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">
                {playerGame === 'Rocket League' ? 'Gols' : 'Abates'}
              </span>
              <input
                type="number"
                value={playerStat3}
                onChange={(e) => setPlayerStat3(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Assistências</span>
              <input
                type="number"
                value={playerStat4}
                onChange={(e) => setPlayerStat4(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">
                {playerGame === 'Rocket League' ? 'Defesas' : 'Clutches/Impacto'}
              </span>
              <input
                type="number"
                value={playerStat5}
                onChange={(e) => setPlayerStat5(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Títulos (separados por vírgula)
            </span>
            <input
              type="text"
              value={playerTitlesText}
              onChange={(e) => setPlayerTitlesText(e.target.value)}
              placeholder="Ex: Campeão Mundial RLCS, MVP Major"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
          >
            {editingPlayerId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{editingPlayerId ? 'Atualizar jogador' : 'Cadastrar jogador'}</span>
          </button>
        </form>
      )}

      {/* 4. EQUIPES / ORGANIZAÇÕES */}
      {section === 'equipes' && (
        <form
          onSubmit={handleSubmitOrg}
          className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-white">
              {editingOrgId ? 'Editar Organização' : 'Cadastrar Organização / Equipe'}
            </h3>
            <select
              value={editingOrgId}
              onChange={(e) => {
                const id = e.target.value;
                if (!id) {
                  setEditingOrgId('');
                  setOrgName('');
                  setOrgTag('');
                  setOrgHistory('');
                } else {
                  const found = orgs.find((o) => o.id === id);
                  if (found) loadOrgForEdit(found);
                }
              }}
              className="h-10 rounded-xl border border-white/10 bg-[#141424] px-3 text-xs text-white focus:outline-none"
            >
              <option value="">+ Nova organização</option>
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  Editar: {o.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Nome da equipe *
              </span>
              <input
                required
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Sigla / Tag *
              </span>
              <input
                required
                maxLength={5}
                type="text"
                value={orgTag}
                onChange={(e) => setOrgTag(e.target.value)}
                placeholder="Ex: MIBR"
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                País
              </span>
              <input
                type="text"
                value={orgCountry}
                onChange={(e) => setOrgCountry(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-400">
              Jogos em que atua
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ESPORTS_TITLES.map((t) => {
                const active = orgGames.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setOrgGames((prev) =>
                        prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
                      )
                    }
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      active
                        ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                        : 'border-white/10 bg-[#141424] text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Conquistas (separadas por vírgula)
            </span>
            <input
              type="text"
              value={orgAchievements}
              onChange={(e) => setOrgAchievements(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Ex-jogadores (separados por vírgula)
            </span>
            <input
              type="text"
              value={orgFormer}
              onChange={(e) => setOrgFormer(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Histórico da organização
            </span>
            <textarea
              rows={3}
              value={orgHistory}
              onChange={(e) => setOrgHistory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#141424] p-3 text-sm text-white focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
          >
            {editingOrgId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{editingOrgId ? 'Salvar equipe' : 'Cadastrar equipe'}</span>
          </button>
        </form>
      )}

      {/* 5. CAMPEONATOS / AGENDA */}
      {section === 'campeonatos' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmitAgenda}
            className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                {editingAgendaId
                  ? 'Editar Campeonato / Evento'
                  : 'Cadastrar Campeonato ou Evento na Agenda'}
              </h3>
              <select
                value={editingAgendaId}
                onChange={(e) => {
                  const id = e.target.value;
                  if (!id) {
                    setEditingAgendaId('');
                    setAgendaTitle('');
                    setAgendaDateLabel('');
                    setAgendaCircuit('');
                    setAgendaPlatforms('');
                    setAgendaSource('');
                    setAgendaSummary('');
                  } else {
                    const found = agendaEvents.find((ev) => ev.id === id);
                    if (found) loadAgendaForEdit(found);
                  }
                }}
                className="h-10 rounded-xl border border-white/10 bg-[#141424] px-3 text-xs text-white focus:outline-none"
              >
                <option value="">+ Criar novo evento</option>
                {agendaEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    Editar: {ev.title}
                  </option>
                ))}
              </select>
            </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Título do campeonato / evento *
              </span>
              <input
                required
                type="text"
                value={agendaTitle}
                onChange={(e) => setAgendaTitle(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Categoria
              </span>
              <select
                value={agendaCategory}
                onChange={(e) => setAgendaCategory(e.target.value as AgendaCategory)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              >
                <option value="Campeonatos">Campeonatos</option>
                <option value="Lançamentos">Lançamentos</option>
                <option value="Atualizações">Atualizações</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Data exibida
              </span>
              <input
                type="text"
                value={agendaDateLabel}
                onChange={(e) => setAgendaDateLabel(e.target.value)}
                placeholder="Ex: 20/12/2026"
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Data para ordenação
              </span>
              <input
                type="date"
                value={agendaIsoDate}
                onChange={(e) => setAgendaIsoDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Jogo / Circuito
              </span>
              <input
                type="text"
                value={agendaCircuit}
                onChange={(e) => setAgendaCircuit(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Região / Plataformas
              </span>
              <input
                type="text"
                value={agendaPlatforms}
                onChange={(e) => setAgendaPlatforms(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Fonte / Confirmação
            </span>
            <input
              type="text"
              value={agendaSource}
              onChange={(e) => setAgendaSource(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Resumo *
            </span>
            <textarea
              required
              rows={3}
              value={agendaSummary}
              onChange={(e) => setAgendaSummary(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#141424] p-3 text-sm text-white focus:outline-none"
            />
          </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
              >
                {editingAgendaId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{editingAgendaId ? 'Salvar alterações' : 'Publicar na Agenda'}</span>
              </button>
              {editingAgendaId && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAgendaEvent(editingAgendaId);
                    setEditingAgendaId('');
                    setAgendaTitle('');
                    setAgendaSummary('');
                    flash('Evento removido da Agenda.');
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Excluir evento</span>
                </button>
              )}
            </div>
          </form>

          {agendaEvents.length > 0 && (
            <div className="space-y-2">
              {agendaEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121220] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{ev.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {ev.category} · {ev.dateLabel} · {ev.gameOrCircuit}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => loadAgendaForEdit(ev)}
                      aria-label={`Editar ${ev.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-[#C77DFF]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAgendaEvent(ev.id)}
                      aria-label={`Excluir ${ev.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. MERCADO ESPORTS */}
      {section === 'mercado' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmitMarket}
            className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                {editingMarketId
                  ? 'Editar Movimentação no Mercado Esports'
                  : 'Registrar Movimentação no Mercado Esports'}
              </h3>
              {editingMarketId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMarketId('');
                    setMarketPlayer('');
                    setMarketFrom('');
                    setMarketTo('');
                    setMarketNote('');
                    setMarketSource('');
                  }}
                  className="rounded-xl border border-white/10 bg-[#141424] px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  Cancelar edição
                </button>
              )}
            </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Modalidade
              </span>
              <select
                value={marketGame}
                onChange={(e) => setMarketGame(e.target.value as EsportsTitle)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              >
                {ESPORTS_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Tipo de movimentação
              </span>
              <select
                value={marketMovementType}
                onChange={(e) =>
                  setMarketMovementType(e.target.value as MarketMovementType)
                }
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:outline-none"
              >
                {MOVEMENT_TYPES.map((mt) => (
                  <option key={mt} value={mt}>
                    {mt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Jogador / Treinador *
              </span>
              <input
                required
                type="text"
                value={marketPlayer}
                onChange={(e) => setMarketPlayer(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Data
              </span>
              <input
                type="date"
                value={marketDate}
                onChange={(e) => setMarketDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Equipe anterior
              </span>
              <input
                type="text"
                value={marketFrom}
                onChange={(e) => setMarketFrom(e.target.value)}
                placeholder="Ex: Sem equipe / Equipe A"
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Nova equipe / Destino *
              </span>
              <input
                required
                type="text"
                value={marketTo}
                onChange={(e) => setMarketTo(e.target.value)}
                placeholder="Ex: Equipe B / Aposentadoria"
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Fonte *
            </span>
            <input
              required
              type="text"
              value={marketSource}
              onChange={(e) => setMarketSource(e.target.value)}
              placeholder="Ex: Comunicado oficial da organização"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Observação
            </span>
            <input
              type="text"
              value={marketNote}
              onChange={(e) => setMarketNote(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3.5 text-sm text-white focus:outline-none"
            />
          </label>

            <button
              type="submit"
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
            >
              {editingMarketId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>
                {editingMarketId ? 'Salvar alterações na movimentação' : 'Publicar no Mercado Esports'}
              </span>
            </button>
          </form>

          {marketEntries.length > 0 && (
            <div className="space-y-2">
              {marketEntries.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121220] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      [{m.movementType}] {m.playerOrCoach} ({m.fromTeam} → {m.toTeam})
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {m.gameTitle} · {m.date} · {m.source}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => loadMarketForEdit(m)}
                      aria-label={`Editar ${m.playerOrCoach}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-[#C77DFF]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMarketEntry(m.id)}
                      aria-label={`Excluir ${m.playerOrCoach}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. MODERAÇÃO DA COMUNIDADE */}
      {section === 'moderacao' && (
        <section className="space-y-3 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5">
          <h3 className="font-display text-lg font-bold text-white">
            Fila de Moderação da Comunidade ({reportedReviews.length})
          </h3>
          {reportedReviews.length === 0 ? (
            <p className="text-sm text-slate-400">
              Nenhum comentário denunciado no momento.
            </p>
          ) : (
            <div className="space-y-3">
              {reportedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-amber-400/30 bg-[#15121E] p-4"
                >
                  <p className="text-xs font-semibold text-amber-300">
                    Denúncia: {rev.reportReason} · Autor: {rev.authorNickname}
                  </p>
                  <p className="mt-2 text-sm text-white">{rev.comment}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onApproveReview(rev.id)}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Manter comentário</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReview(rev.id)}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 text-xs font-semibold text-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remover comentário</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Active Custom Records */}
      {(games.some((g) => g.isCustom) ||
        players.some((p) => p.isCustom) ||
        orgs.some((o) => o.isCustom) ||
        marketEntries.length > 0 ||
        agendaEvents.some((a) => a.isCustom)) && (
        <section className="space-y-2.5 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5">
          <h3 className="font-display text-sm font-bold text-white">
            Registros Personalizados Ativos
          </h3>
          <div className="space-y-2">
            {games
              .filter((g) => g.isCustom)
              .map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#141424] px-3.5 py-2.5 text-xs"
                >
                  <span className="truncate text-white">[Jogo] {g.name}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteGame(g.id)}
                    aria-label={`Excluir ${g.name}`}
                    className="text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            {players
              .filter((p) => p.isCustom)
              .map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#141424] px-3.5 py-2.5 text-xs"
                >
                  <span className="truncate text-white">
                    [Jogador] {p.nickname} ({p.gameTitle})
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePlayer(p.id)}
                    aria-label={`Excluir ${p.nickname}`}
                    className="text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            {orgs
              .filter((o) => o.isCustom)
              .map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#141424] px-3.5 py-2.5 text-xs"
                >
                  <span className="truncate text-white">[Equipe] {o.name}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteOrg(o.id)}
                    aria-label={`Excluir ${o.name}`}
                    className="text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            {marketEntries.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#141424] px-3.5 py-2.5 text-xs"
              >
                <span className="truncate text-white">
                  [Mercado · {m.movementType}] {m.playerOrCoach} ({m.fromTeam} → {m.toTeam})
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteMarketEntry(m.id)}
                  aria-label={`Excluir ${m.playerOrCoach}`}
                  className="text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {agendaEvents
              .filter((e) => e.isCustom)
              .map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#141424] px-3.5 py-2.5 text-xs"
                >
                  <span className="truncate text-white">
                    [Agenda · {ev.category}] {ev.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteAgendaEvent(ev.id)}
                    aria-label={`Excluir ${ev.title}`}
                    className="text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
