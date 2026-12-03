import {useEffect, useMemo, useState} from 'react';
import {AgendaTab} from './components/AgendaTab';
import {BottomNav} from './components/BottomNav';
import {CatalogFilters, CatalogTab} from './components/CatalogTab';
import {EsportsSubSection, EsportsTab} from './components/EsportsTab';
import {GameDetailModal} from './components/GameDetailModal';
import {HomeTab} from './components/HomeTab';
import {NotificationsDrawer} from './components/NotificationsDrawer';
import {OfflineIndicator} from './components/OfflineIndicator';
import {OrgDetailModal} from './components/OrgDetailModal';
import {PlayerDetailModal} from './components/PlayerDetailModal';
import {ProfileSubView, ProfileTab} from './components/ProfileTab';
import {RadarModal} from './components/RadarModal';
import {SecretAdminModal} from './components/SecretAdminModal';
import {TopHeader} from './components/TopHeader';
import {INITIAL_AGENDA_EVENTS} from './data/agenda';
import {ESPORTS_CIRCUITS, INITIAL_MARKET_ENTRIES} from './data/esports';
import {
  INITIAL_ESPORTS_ORGS,
  INITIAL_NEWS_ARTICLES,
  INITIAL_PRO_PLAYERS,
} from './data/esportsProData';
import {INITIAL_GAMES} from './data/games';
import {
  getActiveAccountId,
  hashUserPassword,
  loadLocalAccounts,
  saveLocalAccounts,
  setActiveAccountId,
} from './services/supabaseReady';
import {
  fetchSupabaseSnapshot,
  getSupabaseCredentials,
  mapAgendaRow,
  mapGameRow,
  mapMarketRow,
  mapNewsRow,
  mapOrgRow,
  mapPlayerRow,
  subscribeSupabaseRealtime,
  SupabaseInitialSnapshot,
  supabaseAdminDeleteAgenda,
  supabaseAdminDeleteGame,
  supabaseAdminDeleteMarket,
  supabaseAdminDeleteNews,
  supabaseAdminDeleteOrg,
  supabaseAdminDeletePlayer,
  supabaseAdminUpsertAgenda,
  supabaseAdminUpsertGame,
  supabaseAdminUpsertMarket,
  supabaseAdminUpsertNews,
  supabaseAdminUpsertOrg,
  supabaseAdminUpsertPlayer,
} from './services/supabaseClient';
import {
  AgendaEvent,
  CommunityReview,
  EsportsMarketEntry,
  EsportsOrg,
  EsportsTitle,
  Game,
  LocalAccount,
  MainTab,
  NewsArticle,
  NotificationItem,
  ProPlayer,
  UserProfile,
} from './types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_PROFILE: UserProfile = {
  accountId: null,
  name: 'Visitante NEXGG',
  nickname: 'Player NEXGG',
  handle: '@nexgg_member',
  email: '',
  bio: 'Conectado ao catálogo mundial de jogos, cenário competitivo e lançamentos.',
  primaryPlatforms: ['PC', 'PlayStation'],
  notificationPrefs: {
    releases: true,
    esportsMarket: true,
    community: true,
    radarAlerts: true,
  },
};

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-welcome',
    title: 'NEXGG Radar conectado',
    detail:
      'Ative o acompanhamento em qualquer jogo ou evento da Agenda para receber lembretes aqui.',
    timestamp: 'Agora',
    category: 'radar',
    read: false,
    targetTab: 'agenda',
  },
  {
    id: 'notif-esports',
    title: 'Central Esports expandida',
    detail:
      'Confira perfis de jogadores profissionais, páginas de equipes, rankings e comparação lado a lado.',
    timestamp: 'Hoje',
    category: 'mercado',
    read: false,
    targetTab: 'esports',
  },
];

const DEFAULT_REVIEWS: CommunityReview[] = [
  {
    id: 'rev-seed-1',
    gameId: 'elden-ring',
    authorAccountId: null,
    authorNickname: 'Curadoria NEXGG',
    rating: 5,
    comment:
      'Exploração não linear de referência e combate com altíssima variedade de builds nas Terras Intermédias.',
    createdAt: '02/12/2026',
    reported: false,
  },
  {
    id: 'rev-seed-2',
    gameId: 'counter-strike-2',
    authorAccountId: null,
    authorNickname: 'Curadoria NEXGG',
    rating: 5,
    comment:
      'Fumaças volumétricas na Source 2 trouxeram nova profundidade tática ao cenário competitivo.',
    createdAt: '02/12/2026',
    reported: false,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('inicio');
  const [globalSearch, setGlobalSearch] = useState('');

  // Secret Admin state (token & passcode kept strictly in React memory; modal opens only on 5 rapid logo taps)
  const [secretAdminOpen, setSecretAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminPasscode, setAdminPasscode] = useState<string | null>(null);
  const [supabaseSyncError, setSupabaseSyncError] = useState('');

  // Local accounts & active profile
  const [accounts, setAccounts] = useState<LocalAccount[]>(() => loadLocalAccounts());
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>('nexgg_profile_v2', DEFAULT_PROFILE)
  );

  // Editable & custom datasets + tombstones for deleted base records
  const [gameOverrides, setGameOverrides] = useState<Record<string, Game>>(() =>
    readStorage<Record<string, Game>>('nexgg_game_overrides', {})
  );
  const [customGames, setCustomGames] = useState<Game[]>(() =>
    readStorage<Game[]>('nexgg_custom_games', [])
  );
  const [deletedGameIds, setDeletedGameIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_deleted_games', [])
  );
  const [playerOverrides, setPlayerOverrides] = useState<Record<string, ProPlayer>>(() =>
    readStorage<Record<string, ProPlayer>>('nexgg_player_overrides_v2', {})
  );
  const [customPlayers, setCustomPlayers] = useState<ProPlayer[]>(() =>
    readStorage<ProPlayer[]>('nexgg_custom_players', [])
  );
  const [deletedPlayerIds, setDeletedPlayerIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_deleted_players', [])
  );
  const [orgOverrides, setOrgOverrides] = useState<Record<string, EsportsOrg>>(() =>
    readStorage<Record<string, EsportsOrg>>('nexgg_org_overrides_v2', {})
  );
  const [customOrgs, setCustomOrgs] = useState<EsportsOrg[]>(() =>
    readStorage<EsportsOrg[]>('nexgg_custom_orgs', [])
  );
  const [deletedOrgIds, setDeletedOrgIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_deleted_orgs', [])
  );
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>(() =>
    readStorage<NewsArticle[]>('nexgg_news', INITIAL_NEWS_ARTICLES)
  );
  const [marketEntries, setMarketEntries] = useState<EsportsMarketEntry[]>(() =>
    readStorage<EsportsMarketEntry[]>('nexgg_market_entries_v3', INITIAL_MARKET_ENTRIES)
  );
  const [agendaOverrides, setAgendaOverrides] = useState<Record<string, AgendaEvent>>(() =>
    readStorage<Record<string, AgendaEvent>>('nexgg_agenda_overrides', {})
  );
  const [customAgenda, setCustomAgenda] = useState<AgendaEvent[]>(() =>
    readStorage<AgendaEvent[]>('nexgg_custom_agenda', [])
  );
  const [deletedAgendaIds, setDeletedAgendaIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_deleted_agenda', [])
  );

  // User Favorites & Radar
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_favorites', ['elden-ring', 'counter-strike-2'])
  );
  const [favoritePlayerIds, setFavoritePlayerIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_fav_players', ['player-zen', 'player-zywoo'])
  );
  const [favoriteOrgIds, setFavoriteOrgIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_fav_orgs', ['org-gentle-mates', 'org-team-vitality', 'org-furia'])
  );
  const [radarGameIds, setRadarGameIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_radar_games', ['gta-vi', 'subnautica-2'])
  );
  const [radarAgendaIds, setRadarAgendaIds] = useState<string[]>(() =>
    readStorage<string[]>('nexgg_radar_agenda', [
      'agenda-rlcs-2027-england-kickoff',
      'agenda-vct-circuit',
    ])
  );

  // Community & Notifications
  const [reviews, setReviews] = useState<CommunityReview[]>(() =>
    readStorage<CommunityReview[]>('nexgg_community_reviews', DEFAULT_REVIEWS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>('nexgg_notifications', DEFAULT_NOTIFICATIONS)
  );

  // Navigation & Modal states
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [selectedEsportsTitle, setSelectedEsportsTitle] =
    useState<EsportsTitle>('Rocket League');
  const [esportsSubSection, setEsportsSubSection] =
    useState<EsportsSubSection>('central');
  const [comparePlayerId, setComparePlayerId] = useState<string | null>(null);

  const [radarOpen, setRadarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [catalogFilters, setCatalogFilters] = useState<CatalogFilters>({
    query: '',
    genre: 'Todos',
    platform: 'Todas',
    yearRange: 'Todos',
    model: 'Todos',
  });

  const [profileSubView, setProfileSubView] = useState<ProfileSubView>('perfil');

  useEffect(() => {
    const activeId = getActiveAccountId();
    if (activeId) {
      const matched = accounts.find((a) => a.id === activeId);
      if (matched) {
        setProfile({
          accountId: matched.id,
          name: matched.name,
          nickname: matched.nickname,
          handle: `@${matched.nickname.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`,
          email: matched.email,
          bio: matched.bio,
          primaryPlatforms: matched.primaryPlatforms,
          notificationPrefs: matched.notificationPrefs,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    window.localStorage.setItem('nexgg_profile_v2', JSON.stringify(profile));
  }, [profile]);
  useEffect(() => {
    saveLocalAccounts(accounts);
  }, [accounts]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_game_overrides', JSON.stringify(gameOverrides));
  }, [gameOverrides]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_custom_games', JSON.stringify(customGames));
  }, [customGames]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_player_overrides_v2', JSON.stringify(playerOverrides));
  }, [playerOverrides]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_custom_players', JSON.stringify(customPlayers));
  }, [customPlayers]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_org_overrides_v2', JSON.stringify(orgOverrides));
  }, [orgOverrides]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_custom_orgs', JSON.stringify(customOrgs));
  }, [customOrgs]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_news', JSON.stringify(newsArticles));
  }, [newsArticles]);
  useEffect(() => {
    window.localStorage.setItem(
      'nexgg_market_entries_v3',
      JSON.stringify(marketEntries)
    );
  }, [marketEntries]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_deleted_games', JSON.stringify(deletedGameIds));
  }, [deletedGameIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_deleted_players', JSON.stringify(deletedPlayerIds));
  }, [deletedPlayerIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_deleted_orgs', JSON.stringify(deletedOrgIds));
  }, [deletedOrgIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_agenda_overrides', JSON.stringify(agendaOverrides));
  }, [agendaOverrides]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_custom_agenda', JSON.stringify(customAgenda));
  }, [customAgenda]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_deleted_agenda', JSON.stringify(deletedAgendaIds));
  }, [deletedAgendaIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_favorites', JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    window.localStorage.setItem(
      'nexgg_fav_players',
      JSON.stringify(favoritePlayerIds)
    );
  }, [favoritePlayerIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_fav_orgs', JSON.stringify(favoriteOrgIds));
  }, [favoriteOrgIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_radar_games', JSON.stringify(radarGameIds));
  }, [radarGameIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_radar_agenda', JSON.stringify(radarAgendaIds));
  }, [radarAgendaIds]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_community_reviews', JSON.stringify(reviews));
  }, [reviews]);
  useEffect(() => {
    window.localStorage.setItem('nexgg_notifications', JSON.stringify(notifications));
  }, [notifications]);

  function applySupabaseSnapshot(snapshot: SupabaseInitialSnapshot) {
    const baseGameIds = new Set(INITIAL_GAMES.map((g) => g.id));
    const nextGameOverrides: Record<string, Game> = {};
    const nextCustomGames: Game[] = [];
    const nextDeletedGames: string[] = [];
    for (const row of snapshot.games) {
      if (row.is_deleted) {
        nextDeletedGames.push(row.id);
      } else {
        const mapped = mapGameRow(row);
        if (baseGameIds.has(mapped.id)) {
          nextGameOverrides[mapped.id] = mapped;
        } else {
          nextCustomGames.push(mapped);
        }
      }
    }
    setGameOverrides(nextGameOverrides);
    setCustomGames(nextCustomGames);
    setDeletedGameIds(nextDeletedGames);

    const basePlayerIds = new Set(INITIAL_PRO_PLAYERS.map((p) => p.id));
    const nextPlayerOverrides: Record<string, ProPlayer> = {};
    const nextCustomPlayers: ProPlayer[] = [];
    const nextDeletedPlayers: string[] = [];
    for (const row of snapshot.players) {
      if (row.is_deleted) {
        nextDeletedPlayers.push(row.id);
      } else {
        const mapped = mapPlayerRow(row);
        if (basePlayerIds.has(mapped.id)) {
          nextPlayerOverrides[mapped.id] = mapped;
        } else {
          nextCustomPlayers.push(mapped);
        }
      }
    }
    setPlayerOverrides(nextPlayerOverrides);
    setCustomPlayers(nextCustomPlayers);
    setDeletedPlayerIds(nextDeletedPlayers);

    const baseOrgIds = new Set(INITIAL_ESPORTS_ORGS.map((o) => o.id));
    const nextOrgOverrides: Record<string, EsportsOrg> = {};
    const nextCustomOrgs: EsportsOrg[] = [];
    const nextDeletedOrgs: string[] = [];
    for (const row of snapshot.orgs) {
      if (row.is_deleted) {
        nextDeletedOrgs.push(row.id);
      } else {
        const mapped = mapOrgRow(row);
        if (baseOrgIds.has(mapped.id)) {
          nextOrgOverrides[mapped.id] = mapped;
        } else {
          nextCustomOrgs.push(mapped);
        }
      }
    }
    setOrgOverrides(nextOrgOverrides);
    setCustomOrgs(nextCustomOrgs);
    setDeletedOrgIds(nextDeletedOrgs);

    const baseAgendaIds = new Set(INITIAL_AGENDA_EVENTS.map((e) => e.id));
    const nextAgendaOverrides: Record<string, AgendaEvent> = {};
    const nextCustomAgenda: AgendaEvent[] = [];
    const nextDeletedAgenda: string[] = [];
    for (const row of snapshot.agenda) {
      if (row.is_deleted) {
        nextDeletedAgenda.push(row.id);
      } else {
        const mapped = mapAgendaRow(row);
        if (baseAgendaIds.has(mapped.id)) {
          nextAgendaOverrides[mapped.id] = mapped;
        } else {
          nextCustomAgenda.push(mapped);
        }
      }
    }
    setAgendaOverrides(nextAgendaOverrides);
    setCustomAgenda(nextCustomAgenda);
    setDeletedAgendaIds(nextDeletedAgenda);

    setNewsArticles(snapshot.news.map(mapNewsRow));

    const supabaseMarket = snapshot.market.map(mapMarketRow);
    const supabaseMarketMap = new Map(supabaseMarket.map((m) => [m.id, m]));
    const baseMarketIds = new Set(INITIAL_MARKET_ENTRIES.map((m) => m.id));
    const customMarketFromSupabase = supabaseMarket.filter(
      (m) => !baseMarketIds.has(m.id)
    );
    const mergedBaseMarket = INITIAL_MARKET_ENTRIES.map(
      (base) => supabaseMarketMap.get(base.id) || base
    );
    setMarketEntries([...customMarketFromSupabase, ...mergedBaseMarket]);

    setSupabaseSyncError('');
  }

  useEffect(() => {
    const creds = getSupabaseCredentials();
    if (creds.status !== 'connected') return;

    let active = true;
    let reloadTimer: number | null = null;

    async function loadFromSupabase() {
      try {
        const snapshot = await fetchSupabaseSnapshot();
        if (active && snapshot) {
          applySupabaseSnapshot(snapshot);
        }
      } catch (err) {
        if (active) {
          setSupabaseSyncError(
            err instanceof Error
              ? err.message
              : 'Execute o script SQL no Supabase para criar as tabelas.'
          );
        }
      }
    }

    void loadFromSupabase();

    const unsubscribe = subscribeSupabaseRealtime(() => {
      if (reloadTimer !== null) {
        window.clearTimeout(reloadTimer);
      }
      reloadTimer = window.setTimeout(() => {
        void loadFromSupabase();
      }, 250);
    });

    return () => {
      active = false;
      if (reloadTimer !== null) window.clearTimeout(reloadTimer);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const allGames = useMemo(() => {
    const deletedSet = new Set(deletedGameIds);
    const mergedBase = INITIAL_GAMES.filter((g) => !deletedSet.has(g.id)).map(
      (g) => gameOverrides[g.id] || g
    );
    return [...customGames.filter((g) => !deletedSet.has(g.id)), ...mergedBase];
  }, [customGames, gameOverrides, deletedGameIds]);

  const allPlayers = useMemo(() => {
    const deletedSet = new Set(deletedPlayerIds);
    const mergedBase = INITIAL_PRO_PLAYERS.filter((p) => !deletedSet.has(p.id)).map(
      (p) => playerOverrides[p.id] || p
    );
    return [...customPlayers.filter((p) => !deletedSet.has(p.id)), ...mergedBase];
  }, [customPlayers, playerOverrides, deletedPlayerIds]);

  const allOrgs = useMemo(() => {
    const deletedSet = new Set(deletedOrgIds);
    const mergedBase = INITIAL_ESPORTS_ORGS.filter((o) => !deletedSet.has(o.id)).map(
      (o) => orgOverrides[o.id] || o
    );
    return [...customOrgs.filter((o) => !deletedSet.has(o.id)), ...mergedBase];
  }, [customOrgs, orgOverrides, deletedOrgIds]);

  const allAgendaEvents = useMemo(() => {
    const deletedSet = new Set(deletedAgendaIds);
    const mergedBase = INITIAL_AGENDA_EVENTS.filter((ev) => !deletedSet.has(ev.id)).map(
      (ev) => agendaOverrides[ev.id] || ev
    );
    return [...customAgenda.filter((ev) => !deletedSet.has(ev.id)), ...mergedBase];
  }, [customAgenda, agendaOverrides, deletedAgendaIds]);

  const allCircuits = useMemo(() => Object.values(ESPORTS_CIRCUITS), []);

  const selectedGame = useMemo(
    () => allGames.find((g) => g.id === selectedGameId) ?? null,
    [allGames, selectedGameId]
  );
  const selectedPlayer = useMemo(
    () => allPlayers.find((p) => p.id === selectedPlayerId) ?? null,
    [allPlayers, selectedPlayerId]
  );
  const selectedOrg = useMemo(
    () => allOrgs.find((o) => o.id === selectedOrgId) ?? null,
    [allOrgs, selectedOrgId]
  );

  const matchingEsportsTitle = useMemo(() => {
    if (!selectedGame) return undefined;
    return allCircuits.find((c) => c.gameId === selectedGame.id)?.title;
  }, [selectedGame, allCircuits]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalRadarCount = radarGameIds.length + radarAgendaIds.length;

  function pushNotification(
    notif: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>
  ) {
    if (notif.category === 'radar' && !profile.notificationPrefs.radarAlerts) return;
    if (notif.category === 'mercado' && !profile.notificationPrefs.esportsMarket) return;
    if (notif.category === 'comunidade' && !profile.notificationPrefs.community) return;
    if (notif.category === 'agenda' && !profile.notificationPrefs.releases) return;

    setNotifications((prev) => [
      {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: 'Agora',
        read: false,
      },
      ...prev,
    ]);
  }

  async function handleRegisterLocalAccount(data: {
    name: string;
    nickname: string;
    email: string;
    password: string;
  }) {
    const cleanEmail = data.email.trim().toLowerCase();
    if (accounts.some((a) => a.email === cleanEmail)) {
      return {ok: false, error: 'Este e-mail já está cadastrado.'};
    }
    const {salt, hash} = await hashUserPassword(data.password);
    const newAccount: LocalAccount = {
      id: `acc-${Date.now()}`,
      name: data.name.trim(),
      nickname: data.nickname.trim(),
      email: cleanEmail,
      passwordHash: hash,
      salt,
      bio: profile.bio,
      primaryPlatforms: profile.primaryPlatforms,
      notificationPrefs: profile.notificationPrefs,
      createdAt: new Date().toISOString(),
    };
    setAccounts((prev) => [...prev, newAccount]);
    setActiveAccountId(newAccount.id);
    setProfile({
      accountId: newAccount.id,
      name: newAccount.name,
      nickname: newAccount.nickname,
      handle: `@${newAccount.nickname.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`,
      email: newAccount.email,
      bio: newAccount.bio,
      primaryPlatforms: newAccount.primaryPlatforms,
      notificationPrefs: newAccount.notificationPrefs,
    });
    return {ok: true};
  }

  async function handleLoginLocalAccount(data: {email: string; password: string}) {
    const cleanEmail = data.email.trim().toLowerCase();
    const matched = accounts.find((a) => a.email === cleanEmail);
    if (!matched) {
      return {ok: false, error: 'Conta não encontrada para este e-mail.'};
    }
    const {hash} = await hashUserPassword(data.password, matched.salt);
    if (hash !== matched.passwordHash) {
      return {ok: false, error: 'Senha incorreta.'};
    }
    setActiveAccountId(matched.id);
    setProfile({
      accountId: matched.id,
      name: matched.name,
      nickname: matched.nickname,
      handle: `@${matched.nickname.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`,
      email: matched.email,
      bio: matched.bio,
      primaryPlatforms: matched.primaryPlatforms,
      notificationPrefs: matched.notificationPrefs,
    });
    return {ok: true};
  }

  function handleLogoutLocalAccount() {
    setActiveAccountId(null);
    setProfile(DEFAULT_PROFILE);
  }

  function handleUpdateProfile(next: UserProfile) {
    setProfile(next);
    if (next.accountId) {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === next.accountId
            ? {
                ...acc,
                nickname: next.nickname,
                bio: next.bio,
                primaryPlatforms: next.primaryPlatforms,
                notificationPrefs: next.notificationPrefs,
              }
            : acc
        )
      );
    }
  }

  function handleToggleFavorite(gameId: string) {
    const game = allGames.find((g) => g.id === gameId);
    setFavorites((prev) => {
      const exists = prev.includes(gameId);
      if (!exists && game) {
        pushNotification({
          title: `${game.name} salvo nos Favoritos`,
          detail: 'Acesse sua coleção completa na aba Perfil.',
          category: 'sistema',
          targetGameId: game.id,
        });
      }
      return exists ? prev.filter((id) => id !== gameId) : [gameId, ...prev];
    });
  }

  function handleToggleFavoritePlayer(playerId: string) {
    setFavoritePlayerIds((prev) =>
      prev.includes(playerId)
        ? prev.filter((id) => id !== playerId)
        : [playerId, ...prev]
    );
  }

  function handleToggleFavoriteOrg(orgId: string) {
    setFavoriteOrgIds((prev) =>
      prev.includes(orgId) ? prev.filter((id) => id !== orgId) : [orgId, ...prev]
    );
  }

  function handleToggleRadarGame(gameId: string) {
    const game = allGames.find((g) => g.id === gameId);
    setRadarGameIds((prev) => {
      const exists = prev.includes(gameId);
      if (!exists && game) {
        pushNotification({
          title: `${game.name} adicionado ao NEXGG Radar`,
          detail: `Monitoramento ativo para ${game.releaseDate}.`,
          category: 'radar',
          targetGameId: game.id,
        });
      }
      return exists ? prev.filter((id) => id !== gameId) : [gameId, ...prev];
    });
  }

  function handleToggleRadarAgenda(eventId: string) {
    const ev = allAgendaEvents.find((e) => e.id === eventId);
    setRadarAgendaIds((prev) => {
      const exists = prev.includes(eventId);
      if (!exists && ev) {
        pushNotification({
          title: `Lembrete ativado: ${ev.title}`,
          detail: `${ev.category} · ${ev.dateLabel}`,
          category: 'agenda',
          targetTab: 'agenda',
        });
      }
      return exists ? prev.filter((id) => id !== eventId) : [eventId, ...prev];
    });
  }

  function handleNavigateTab(tab: MainTab, esportsTitle?: EsportsTitle) {
    setActiveTab(tab);
    if (tab === 'esports' && esportsTitle) {
      setSelectedEsportsTitle(esportsTitle);
    }
    if (tab === 'perfil') {
      setProfileSubView('perfil');
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleExploreCategoryInCatalog(category: string) {
    setCatalogFilters({
      query: '',
      genre: category,
      platform: 'Todas',
      yearRange: 'Todos',
      model: 'Todos',
    });
    setActiveTab('jogos');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function syncErrorCheck(res: {ok: boolean; skipped?: boolean; error?: string}) {
    if (res.skipped) return;
    if (!res.ok) {
      setSupabaseSyncError(res.error || 'Falha ao salvar alteração no Supabase.');
    } else {
      setSupabaseSyncError('');
    }
  }

  function handleSaveGame(game: Game) {
    const isBase = INITIAL_GAMES.some((g) => g.id === game.id);
    setDeletedGameIds((prev) => prev.filter((id) => id !== game.id));
    if (isBase) {
      setGameOverrides((prev) => ({...prev, [game.id]: game}));
    } else {
      setCustomGames((prev) => {
        const exists = prev.some((g) => g.id === game.id);
        return exists
          ? prev.map((g) => (g.id === game.id ? game : g))
          : [game, ...prev];
      });
    }
    pushNotification({
      title: `Catálogo atualizado: ${game.name}`,
      detail: `${game.developer} · ${game.releaseDate}`,
      category: 'sistema',
      targetGameId: game.id,
    });
    if (adminPasscode) {
      void supabaseAdminUpsertGame(adminPasscode, game).then(syncErrorCheck);
    }
  }

  function handleDeleteGame(gameId: string) {
    const isBase = INITIAL_GAMES.some((g) => g.id === gameId);
    if (isBase) {
      setDeletedGameIds((prev) => (prev.includes(gameId) ? prev : [...prev, gameId]));
      setGameOverrides((prev) => {
        const next = {...prev};
        delete next[gameId];
        return next;
      });
    } else {
      setCustomGames((prev) => prev.filter((g) => g.id !== gameId));
    }
    if (selectedGameId === gameId) setSelectedGameId(null);
    if (adminPasscode) {
      void supabaseAdminDeleteGame(adminPasscode, gameId, isBase).then(syncErrorCheck);
    }
  }

  function handleSavePlayer(player: ProPlayer) {
    const isBase = INITIAL_PRO_PLAYERS.some((p) => p.id === player.id);
    setDeletedPlayerIds((prev) => prev.filter((id) => id !== player.id));
    if (isBase) {
      setPlayerOverrides((prev) => ({...prev, [player.id]: player}));
    } else {
      setCustomPlayers((prev) => {
        const exists = prev.some((p) => p.id === player.id);
        return exists
          ? prev.map((p) => (p.id === player.id ? player : p))
          : [player, ...prev];
      });
    }
    if (adminPasscode) {
      void supabaseAdminUpsertPlayer(adminPasscode, player).then(syncErrorCheck);
    }
  }

  function handleDeletePlayer(playerId: string) {
    const isBase = INITIAL_PRO_PLAYERS.some((p) => p.id === playerId);
    if (isBase) {
      setDeletedPlayerIds((prev) =>
        prev.includes(playerId) ? prev : [...prev, playerId]
      );
      setPlayerOverrides((prev) => {
        const next = {...prev};
        delete next[playerId];
        return next;
      });
    } else {
      setCustomPlayers((prev) => prev.filter((p) => p.id !== playerId));
    }
    if (selectedPlayerId === playerId) setSelectedPlayerId(null);
    if (adminPasscode) {
      void supabaseAdminDeletePlayer(adminPasscode, playerId, isBase).then(
        syncErrorCheck
      );
    }
  }

  function handleSaveOrg(org: EsportsOrg) {
    const isBase = INITIAL_ESPORTS_ORGS.some((o) => o.id === org.id);
    setDeletedOrgIds((prev) => prev.filter((id) => id !== org.id));
    if (isBase) {
      setOrgOverrides((prev) => ({...prev, [org.id]: org}));
    } else {
      setCustomOrgs((prev) => {
        const exists = prev.some((o) => o.id === org.id);
        return exists
          ? prev.map((o) => (o.id === org.id ? org : o))
          : [org, ...prev];
      });
    }
    if (adminPasscode) {
      void supabaseAdminUpsertOrg(adminPasscode, org).then(syncErrorCheck);
    }
  }

  function handleDeleteOrg(orgId: string) {
    const isBase = INITIAL_ESPORTS_ORGS.some((o) => o.id === orgId);
    if (isBase) {
      setDeletedOrgIds((prev) => (prev.includes(orgId) ? prev : [...prev, orgId]));
      setOrgOverrides((prev) => {
        const next = {...prev};
        delete next[orgId];
        return next;
      });
    } else {
      setCustomOrgs((prev) => prev.filter((o) => o.id !== orgId));
    }
    if (selectedOrgId === orgId) setSelectedOrgId(null);
    if (adminPasscode) {
      void supabaseAdminDeleteOrg(adminPasscode, orgId, isBase).then(syncErrorCheck);
    }
  }

  function handleSaveNews(article: NewsArticle) {
    setNewsArticles((prev) => {
      const exists = prev.some((n) => n.id === article.id);
      return exists
        ? prev.map((n) => (n.id === article.id ? article : n))
        : [article, ...prev];
    });
    pushNotification({
      title: article.title,
      detail: `${article.category} · Fonte: ${article.source}`,
      category: 'sistema',
      targetTab: 'inicio',
    });
    if (adminPasscode) {
      void supabaseAdminUpsertNews(adminPasscode, article).then(syncErrorCheck);
    }
  }

  function handleDeleteNews(newsId: string) {
    setNewsArticles((prev) => prev.filter((n) => n.id !== newsId));
    if (adminPasscode) {
      void supabaseAdminDeleteNews(adminPasscode, newsId).then(syncErrorCheck);
    }
  }

  function handleSaveMarketEntry(entry: EsportsMarketEntry) {
    setMarketEntries((prev) => {
      const exists = prev.some((m) => m.id === entry.id);
      return exists
        ? prev.map((m) => (m.id === entry.id ? entry : m))
        : [entry, ...prev];
    });
    pushNotification({
      title: `${entry.gameTitle}: ${entry.movementType}`,
      detail: `${entry.playerOrCoach} (${entry.fromTeam} → ${entry.toTeam})`,
      category: 'mercado',
      targetTab: 'esports',
    });
    if (adminPasscode) {
      void supabaseAdminUpsertMarket(adminPasscode, entry).then(syncErrorCheck);
    }
  }

  function handleDeleteMarketEntry(entryId: string) {
    setMarketEntries((prev) => prev.filter((m) => m.id !== entryId));
    if (adminPasscode) {
      void supabaseAdminDeleteMarket(adminPasscode, entryId).then(syncErrorCheck);
    }
  }

  function handleSaveAgendaEvent(ev: AgendaEvent) {
    const isBase = INITIAL_AGENDA_EVENTS.some((e) => e.id === ev.id);
    setDeletedAgendaIds((prev) => prev.filter((id) => id !== ev.id));
    if (isBase) {
      setAgendaOverrides((prev) => ({...prev, [ev.id]: ev}));
    } else {
      setCustomAgenda((prev) => {
        const exists = prev.some((item) => item.id === ev.id);
        return exists
          ? prev.map((item) => (item.id === ev.id ? ev : item))
          : [ev, ...prev];
      });
    }
    pushNotification({
      title: `Agenda atualizada: ${ev.title}`,
      detail: `${ev.category} · ${ev.dateLabel}`,
      category: 'agenda',
      targetTab: 'agenda',
    });
    if (adminPasscode) {
      void supabaseAdminUpsertAgenda(adminPasscode, ev).then(syncErrorCheck);
    }
  }

  function handleDeleteAgendaEvent(eventId: string) {
    const isBase = INITIAL_AGENDA_EVENTS.some((e) => e.id === eventId);
    if (isBase) {
      setDeletedAgendaIds((prev) =>
        prev.includes(eventId) ? prev : [...prev, eventId]
      );
      setAgendaOverrides((prev) => {
        const next = {...prev};
        delete next[eventId];
        return next;
      });
    } else {
      setCustomAgenda((prev) => prev.filter((e) => e.id !== eventId));
    }
    if (adminPasscode) {
      void supabaseAdminDeleteAgenda(adminPasscode, eventId, isBase).then(
        syncErrorCheck
      );
    }
  }

  function handleAddReview(review: CommunityReview) {
    setReviews((prev) => [review, ...prev]);
    pushNotification({
      title: `Nova avaliação de ${review.authorNickname}`,
      detail: `Nota ${review.rating}/5 publicada na Comunidade.`,
      category: 'comunidade',
      targetTab: 'perfil',
    });
  }

  function handleReportReview(reviewId: string, reason: string) {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? {...r, reported: true, reportReason: reason} : r
      )
    );
  }

  function handleResetAllData() {
    setGameOverrides({});
    setCustomGames([]);
    setDeletedGameIds([]);
    setPlayerOverrides({});
    setCustomPlayers([]);
    setDeletedPlayerIds([]);
    setOrgOverrides({});
    setCustomOrgs([]);
    setDeletedOrgIds([]);
    setNewsArticles(INITIAL_NEWS_ARTICLES);
    setMarketEntries(INITIAL_MARKET_ENTRIES);
    setAgendaOverrides({});
    setCustomAgenda([]);
    setDeletedAgendaIds([]);
    setFavorites(['elden-ring', 'counter-strike-2']);
    setFavoritePlayerIds(['player-zen', 'player-zywoo']);
    setFavoriteOrgIds(['org-gentle-mates', 'org-team-vitality', 'org-furia']);
    setRadarGameIds(['gta-vi', 'subnautica-2']);
    setRadarAgendaIds(['agenda-rlcs-2027-england-kickoff', 'agenda-vct-circuit']);
    setReviews(DEFAULT_REVIEWS);
    setNotifications(DEFAULT_NOTIFICATIONS);
    if (getSupabaseCredentials().status === 'connected') {
      void fetchSupabaseSnapshot().then((snapshot) => {
        if (snapshot) applySupabaseSnapshot(snapshot);
      });
    }
  }

  return (
    <div className="min-h-screen bg-[#07070E] text-[#F4F4F8]">
      <TopHeader
        searchQuery={globalSearch}
        onSearchChange={setGlobalSearch}
        games={allGames}
        players={allPlayers}
        orgs={allOrgs}
        esportsCircuits={allCircuits}
        agendaEvents={allAgendaEvents}
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenRadar={() => setRadarOpen(true)}
        onSelectGame={(id) => setSelectedGameId(id)}
        onSelectPlayer={(id) => setSelectedPlayerId(id)}
        onSelectOrg={(id) => setSelectedOrgId(id)}
        onNavigateTab={handleNavigateTab}
        onSecretAdminTrigger={() => setSecretAdminOpen(true)}
        radarCount={totalRadarCount}
      />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
        {activeTab === 'inicio' && (
          <HomeTab
            games={allGames}
            news={newsArticles}
            favorites={favorites}
            radarGameIds={radarGameIds}
            onSelectGame={(id) => setSelectedGameId(id)}
            onToggleFavorite={handleToggleFavorite}
            onToggleRadar={handleToggleRadarGame}
            onOpenRadar={() => setRadarOpen(true)}
            onExploreCategoryInCatalog={handleExploreCategoryInCatalog}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'esports' && (
          <EsportsTab
            selectedTitle={selectedEsportsTitle}
            onSelectTitle={setSelectedEsportsTitle}
            marketEntries={marketEntries}
            players={allPlayers}
            orgs={allOrgs}
            games={allGames}
            favoritePlayerIds={favoritePlayerIds}
            favoriteOrgIds={favoriteOrgIds}
            initialSubSection={esportsSubSection}
            initialComparePlayerId={comparePlayerId}
            onSelectGame={(id) => setSelectedGameId(id)}
            onSelectPlayer={(id) => setSelectedPlayerId(id)}
            onSelectOrg={(id) => setSelectedOrgId(id)}
            onToggleFavoritePlayer={handleToggleFavoritePlayer}
            onToggleFavoriteOrg={handleToggleFavoriteOrg}
          />
        )}

        {activeTab === 'jogos' && (
          <CatalogTab
            games={allGames}
            filters={catalogFilters}
            onChangeFilters={setCatalogFilters}
            favorites={favorites}
            radarGameIds={radarGameIds}
            onSelectGame={(id) => setSelectedGameId(id)}
            onToggleFavorite={handleToggleFavorite}
            onToggleRadar={handleToggleRadarGame}
          />
        )}

        {activeTab === 'agenda' && (
          <AgendaTab
            events={allAgendaEvents}
            radarAgendaIds={radarAgendaIds}
            onToggleRadarAgenda={handleToggleRadarAgenda}
            onSelectGame={(id) => setSelectedGameId(id)}
          />
        )}

        {activeTab === 'perfil' && (
          <ProfileTab
            profile={profile}
            isSignedIn={Boolean(profile.accountId)}
            onRegisterLocalAccount={handleRegisterLocalAccount}
            onLoginLocalAccount={handleLoginLocalAccount}
            onLogoutLocalAccount={handleLogoutLocalAccount}
            onUpdateProfile={handleUpdateProfile}
            games={allGames}
            players={allPlayers}
            orgs={allOrgs}
            favorites={favorites}
            favoritePlayerIds={favoritePlayerIds}
            favoriteOrgIds={favoriteOrgIds}
            radarGameIds={radarGameIds}
            reviews={reviews}
            initialSubView={profileSubView}
            onSelectGame={(id) => setSelectedGameId(id)}
            onSelectPlayer={(id) => setSelectedPlayerId(id)}
            onSelectOrg={(id) => setSelectedOrgId(id)}
            onToggleFavorite={handleToggleFavorite}
            onToggleFavoritePlayer={handleToggleFavoritePlayer}
            onToggleFavoriteOrg={handleToggleFavoriteOrg}
            onToggleRadar={handleToggleRadarGame}
            onAddReview={handleAddReview}
            onReportReview={handleReportReview}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={(tab) => handleNavigateTab(tab)} />
      <OfflineIndicator />

      <GameDetailModal
        game={selectedGame}
        allGames={allGames}
        isFavorite={selectedGame ? favorites.includes(selectedGame.id) : false}
        isOnRadar={selectedGame ? radarGameIds.includes(selectedGame.id) : false}
        matchingEsportsTitle={matchingEsportsTitle}
        onClose={() => setSelectedGameId(null)}
        onSelectGame={(id) => setSelectedGameId(id)}
        onToggleFavorite={handleToggleFavorite}
        onToggleRadar={handleToggleRadarGame}
        onOpenEsports={(title) => handleNavigateTab('esports', title)}
      />

      <PlayerDetailModal
        player={selectedPlayer}
        orgs={allOrgs}
        isFavorite={
          selectedPlayer ? favoritePlayerIds.includes(selectedPlayer.id) : false
        }
        onClose={() => setSelectedPlayerId(null)}
        onToggleFavorite={handleToggleFavoritePlayer}
        onSelectOrg={(orgId) => setSelectedOrgId(orgId)}
        onComparePlayer={(playerId) => {
          setComparePlayerId(playerId);
          setEsportsSubSection('comparar');
          setActiveTab('esports');
        }}
      />

      <OrgDetailModal
        org={selectedOrg}
        players={allPlayers}
        isFavorite={selectedOrg ? favoriteOrgIds.includes(selectedOrg.id) : false}
        onClose={() => setSelectedOrgId(null)}
        onToggleFavorite={handleToggleFavoriteOrg}
        onSelectPlayer={(playerId) => setSelectedPlayerId(playerId)}
      />

      <RadarModal
        open={radarOpen}
        onClose={() => setRadarOpen(false)}
        games={allGames}
        radarGameIds={radarGameIds}
        radarAgendaIds={radarAgendaIds}
        esportsCircuits={allCircuits}
        agendaEvents={allAgendaEvents}
        onToggleRadarGame={handleToggleRadarGame}
        onToggleRadarAgenda={handleToggleRadarAgenda}
        onOpenGame={(id) => setSelectedGameId(id)}
        onNavigateTab={handleNavigateTab}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({...n, read: true})))
        }
        onMarkRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? {...n, read: true} : n))
          )
        }
        onDeleteNotification={(id) =>
          setNotifications((prev) => prev.filter((n) => n.id !== id))
        }
        onOpenGame={(id) => setSelectedGameId(id)}
        onNavigateTab={handleNavigateTab}
      />

      <SecretAdminModal
        open={secretAdminOpen}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onSetAdminPasscode={setAdminPasscode}
        supabaseSyncError={supabaseSyncError}
        onClose={() => setSecretAdminOpen(false)}
        games={allGames}
        news={newsArticles}
        players={allPlayers}
        orgs={allOrgs}
        agendaEvents={allAgendaEvents}
        marketEntries={marketEntries}
        reviews={reviews}
        onSaveGame={handleSaveGame}
        onDeleteGame={handleDeleteGame}
        onSaveNews={handleSaveNews}
        onDeleteNews={handleDeleteNews}
        onSavePlayer={handleSavePlayer}
        onDeletePlayer={handleDeletePlayer}
        onSaveOrg={handleSaveOrg}
        onDeleteOrg={handleDeleteOrg}
        onSaveAgendaEvent={handleSaveAgendaEvent}
        onDeleteAgendaEvent={handleDeleteAgendaEvent}
        onSaveMarketEntry={handleSaveMarketEntry}
        onDeleteMarketEntry={handleDeleteMarketEntry}
        onApproveReview={(id) =>
          setReviews((prev) =>
            prev.map((r) =>
              r.id === id ? {...r, reported: false, reportReason: undefined} : r
            )
          )
        }
        onDeleteReview={(id) =>
          setReviews((prev) => prev.filter((r) => r.id !== id))
        }
        onResetAllData={handleResetAllData}
      />
    </div>
  );
}
