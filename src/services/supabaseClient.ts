import {createClient, RealtimeChannel, SupabaseClient} from '@supabase/supabase-js';
import {
  AgendaCategory,
  AgendaEvent,
  AgeRating,
  EsportsMarketEntry,
  EsportsOrg,
  EsportsTitle,
  Game,
  HomeSectionTag,
  MarketMovementType,
  NewsArticle,
  Platform,
  PlayerStatItem,
  PricingModel,
  ProPlayer,
} from '../types';

export const DEFAULT_SUPABASE_URL = 'https://ikoaonwyszwrfssmqpmb.supabase.co';
export const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_QlgBcDUuHye8kufIKCohtA_kG0rf4VQ';

export type SupabaseConnectionStatus =
  | 'connected'
  | 'missing_key'
  | 'invalid_key';

export function getSupabaseCredentials(): {
  url: string;
  anonKey: string;
  status: SupabaseConnectionStatus;
} {
  const rawUrl = (
    (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
    DEFAULT_SUPABASE_URL
  ).trim();
  const rawKey = (
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY
  ).trim();

  const url = rawUrl.startsWith('https://') ? rawUrl : DEFAULT_SUPABASE_URL;

  if (!rawKey) {
    return {url, anonKey: '', status: 'missing_key'};
  }

  // Catch accidental URL paste in place of the public anon key
  if (
    rawKey.startsWith('http://') ||
    rawKey.startsWith('https://') ||
    rawKey.length < 20
  ) {
    return {url, anonKey: '', status: 'invalid_key'};
  }

  return {url, anonKey: rawKey, status: 'connected'};
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const {url, anonKey, status} = getSupabaseCredentials();
  if (status !== 'connected') return null;
  if (!cachedClient) {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
  }
  return cachedClient;
}

export interface SupabaseGameRow {
  id: string;
  name: string;
  description: string;
  developer: string;
  publisher: string;
  release_date: string;
  release_year: number;
  platforms: Platform[];
  genres: string[];
  model: PricingModel;
  age_rating: AgeRating;
  cover_image?: string | null;
  accent_color: string;
  secondary_color: string;
  home_sections?: HomeSectionTag[];
  similar_game_ids?: string[];
  is_upcoming?: boolean;
  is_custom?: boolean;
  is_deleted?: boolean;
}

export interface SupabaseNewsRow {
  id: string;
  title: string;
  summary: string;
  category: NewsArticle['category'];
  related_game_title?: string | null;
  source: string;
  published_at: string;
  is_custom?: boolean;
}

export interface SupabaseMarketRow {
  id: string;
  game_title: EsportsTitle;
  movement_type: MarketMovementType;
  player_or_coach: string;
  from_team: string;
  to_team: string;
  role_or_note?: string | null;
  source: string;
  date: string;
  is_custom?: boolean;
}

export interface SupabaseAgendaRow {
  id: string;
  title: string;
  category: AgendaCategory;
  date_label: string;
  iso_sort_date: string;
  game_or_circuit: string;
  summary: string;
  platforms_or_region: string;
  verified_status: string;
  related_game_id?: string | null;
  is_custom?: boolean;
  is_deleted?: boolean;
}

export interface SupabasePlayerRow {
  id: string;
  full_name: string;
  nickname: string;
  country: string;
  game_title: EsportsTitle;
  role: string;
  current_team_id?: string | null;
  current_team_name: string;
  team_history: string[];
  titles: string[];
  stats: PlayerStatItem[];
  ranking_points: number;
  is_custom?: boolean;
  is_deleted?: boolean;
}

export interface SupabaseOrgRow {
  id: string;
  name: string;
  tag: string;
  country: string;
  accent_color: string;
  games: EsportsTitle[];
  current_roster_ids: string[];
  former_players: string[];
  achievements: string[];
  history_summary: string;
  ranking_score: number;
  is_custom?: boolean;
  is_deleted?: boolean;
}

export function mapGameRow(row: SupabaseGameRow): Game {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    developer: row.developer,
    publisher: row.publisher,
    releaseDate: row.release_date,
    releaseYear: row.release_year,
    platforms: Array.isArray(row.platforms) ? row.platforms : ['PC'],
    genres: Array.isArray(row.genres) ? row.genres : ['Ação'],
    model: row.model,
    ageRating: row.age_rating,
    coverImage: row.cover_image || undefined,
    accentColor: row.accent_color || '#9D4EDD',
    secondaryColor: row.secondary_color || '#151526',
    homeSections: Array.isArray(row.home_sections) ? row.home_sections : [],
    similarGameIds: Array.isArray(row.similar_game_ids) ? row.similar_game_ids : [],
    isUpcoming: Boolean(row.is_upcoming),
    isCustom: Boolean(row.is_custom),
  };
}

export function mapNewsRow(row: SupabaseNewsRow): NewsArticle {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    category: row.category,
    relatedGameTitle: row.related_game_title || undefined,
    source: row.source,
    publishedAt: row.published_at,
    isCustom: Boolean(row.is_custom ?? true),
  };
}

export function mapMarketRow(row: SupabaseMarketRow): EsportsMarketEntry {
  return {
    id: row.id,
    gameTitle: row.game_title,
    movementType: row.movement_type,
    playerOrCoach: row.player_or_coach,
    fromTeam: row.from_team,
    toTeam: row.to_team,
    roleOrNote: row.role_or_note || '',
    source: row.source,
    date: row.date,
    isCustom: Boolean(row.is_custom ?? true),
  };
}

export function mapAgendaRow(row: SupabaseAgendaRow): AgendaEvent {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    dateLabel: row.date_label,
    isoSortDate: row.iso_sort_date,
    gameOrCircuit: row.game_or_circuit,
    summary: row.summary,
    platformsOrRegion: row.platforms_or_region,
    verifiedStatus: row.verified_status,
    relatedGameId: row.related_game_id || undefined,
    isCustom: Boolean(row.is_custom ?? true),
  };
}

export function mapPlayerRow(row: SupabasePlayerRow): ProPlayer {
  return {
    id: row.id,
    fullName: row.full_name,
    nickname: row.nickname,
    country: row.country,
    gameTitle: row.game_title,
    role: row.role,
    currentTeamId: row.current_team_id || null,
    currentTeamName: row.current_team_name,
    teamHistory: Array.isArray(row.team_history) ? row.team_history : [],
    titles: Array.isArray(row.titles) ? row.titles : [],
    stats: Array.isArray(row.stats) ? row.stats : [],
    rankingPoints: Number(row.ranking_points) || 2000,
    isCustom: Boolean(row.is_custom ?? true),
  };
}

export function mapOrgRow(row: SupabaseOrgRow): EsportsOrg {
  return {
    id: row.id,
    name: row.name,
    tag: row.tag,
    country: row.country,
    accentColor: row.accent_color || '#9D4EDD',
    games: Array.isArray(row.games) ? row.games : ['Counter-Strike 2'],
    currentRosterIds: Array.isArray(row.current_roster_ids)
      ? row.current_roster_ids
      : [],
    formerPlayers: Array.isArray(row.former_players) ? row.former_players : [],
    achievements: Array.isArray(row.achievements) ? row.achievements : [],
    historySummary: row.history_summary || '',
    rankingScore: Number(row.ranking_score) || 80,
    isCustom: Boolean(row.is_custom ?? true),
  };
}

export interface SupabaseInitialSnapshot {
  games: SupabaseGameRow[];
  news: SupabaseNewsRow[];
  market: SupabaseMarketRow[];
  agenda: SupabaseAgendaRow[];
  players: SupabasePlayerRow[];
  orgs: SupabaseOrgRow[];
}

export async function fetchSupabaseSnapshot(): Promise<SupabaseInitialSnapshot | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const [gamesRes, newsRes, marketRes, agendaRes, playersRes, orgsRes] =
    await Promise.all([
      client.from('nexgg_games').select('*').order('updated_at', {ascending: false}),
      client.from('nexgg_news').select('*').order('updated_at', {ascending: false}),
      client
        .from('nexgg_esports_market')
        .select('*')
        .order('updated_at', {ascending: false}),
      client
        .from('nexgg_agenda_events')
        .select('*')
        .order('updated_at', {ascending: false}),
      client
        .from('nexgg_pro_players')
        .select('*')
        .order('updated_at', {ascending: false}),
      client
        .from('nexgg_organizations')
        .select('*')
        .order('updated_at', {ascending: false}),
    ]);

  if (
    gamesRes.error &&
    newsRes.error &&
    marketRes.error &&
    agendaRes.error
  ) {
    throw new Error(
      gamesRes.error.message ||
        'Erro ao consultar tabelas do Supabase.'
    );
  }

  return {
    games: (gamesRes.data as SupabaseGameRow[]) || [],
    news: (newsRes.data as SupabaseNewsRow[]) || [],
    market: (marketRes.data as SupabaseMarketRow[]) || [],
    agenda: (agendaRes.data as SupabaseAgendaRow[]) || [],
    players: (playersRes.data as SupabasePlayerRow[]) || [],
    orgs: (orgsRes.data as SupabaseOrgRow[]) || [],
  };
}

export function subscribeSupabaseRealtime(
  onAnyChange: () => void
): (() => void) | null {
  const client = getSupabaseClient();
  if (!client) return null;

  const channel: RealtimeChannel = client
    .channel('nexgg-live-sync')
    .on(
      'postgres_changes',
      {event: '*', schema: 'public', table: 'nexgg_games'},
      onAnyChange
    )
    .on(
      'postgres_changes',
      {event: '*', schema: 'public', table: 'nexgg_news'},
      onAnyChange
    )
    .on(
      'postgres_changes',
      {event: '*', schema: 'public', table: 'nexgg_esports_market'},
      onAnyChange
    )
    .on(
      'postgres_changes',
      {event: '*', schema: 'public', table: 'nexgg_agenda_events'},
      onAnyChange
    )
    .on(
      'postgres_changes',
      {event: '*', schema: 'public', table: 'nexgg_pro_players'},
      onAnyChange
    )
    .on(
      'postgres_changes',
      {event: '*', schema: 'public', table: 'nexgg_organizations'},
      onAnyChange
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export async function verifyAdminInSupabase(passcode: string): Promise<boolean | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const {data, error} = await client.rpc('nexgg_verify_admin', {
    p_passcode: passcode,
  });
  if (error) return null;
  return Boolean(data);
}

export async function supabaseAdminUpsertGame(passcode: string, game: Game) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_upsert_game', {
    p_passcode: passcode,
    p_record: game,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminDeleteGame(
  passcode: string,
  id: string,
  isBase: boolean
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_delete_game', {
    p_passcode: passcode,
    p_id: id,
    p_is_base: isBase,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminUpsertNews(
  passcode: string,
  article: NewsArticle
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_upsert_news', {
    p_passcode: passcode,
    p_record: article,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminDeleteNews(passcode: string, id: string) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_delete_news', {
    p_passcode: passcode,
    p_id: id,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminUpsertMarket(
  passcode: string,
  entry: EsportsMarketEntry
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_upsert_market', {
    p_passcode: passcode,
    p_record: entry,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminDeleteMarket(passcode: string, id: string) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_delete_market', {
    p_passcode: passcode,
    p_id: id,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminUpsertAgenda(
  passcode: string,
  event: AgendaEvent
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_upsert_agenda', {
    p_passcode: passcode,
    p_record: event,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminDeleteAgenda(
  passcode: string,
  id: string,
  isBase: boolean
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_delete_agenda', {
    p_passcode: passcode,
    p_id: id,
    p_is_base: isBase,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminUpsertPlayer(
  passcode: string,
  player: ProPlayer
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_upsert_player', {
    p_passcode: passcode,
    p_record: player,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminDeletePlayer(
  passcode: string,
  id: string,
  isBase: boolean
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_delete_player', {
    p_passcode: passcode,
    p_id: id,
    p_is_base: isBase,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminUpsertOrg(
  passcode: string,
  org: EsportsOrg
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_upsert_org', {
    p_passcode: passcode,
    p_record: org,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}

export async function supabaseAdminDeleteOrg(
  passcode: string,
  id: string,
  isBase: boolean
) {
  const client = getSupabaseClient();
  if (!client) return {ok: false, skipped: true as const};
  const {error} = await client.rpc('nexgg_admin_delete_org', {
    p_passcode: passcode,
    p_id: id,
    p_is_base: isBase,
  });
  return error ? {ok: false, error: error.message} : {ok: true};
}
