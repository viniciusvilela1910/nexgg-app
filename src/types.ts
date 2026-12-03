export type MainTab = 'inicio' | 'esports' | 'jogos' | 'agenda' | 'perfil';

export type Platform = 'PC' | 'PlayStation' | 'Xbox' | 'Nintendo' | 'Android' | 'iOS';

export type PricingModel = 'Gratuito' | 'Pago';

export type AgeRating = 'Livre' | '10+' | '12+' | '14+' | '16+' | '18+';

export type HomeSectionTag = 'destaque' | 'popular' | 'lancamento';

export interface Game {
  id: string;
  name: string;
  description: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  releaseYear: number;
  platforms: Platform[];
  genres: string[];
  model: PricingModel;
  ageRating: AgeRating;
  coverImage?: string;
  accentColor: string;
  secondaryColor: string;
  homeSections?: HomeSectionTag[];
  similarGameIds: string[];
  isUpcoming?: boolean;
  isCustom?: boolean;
}

export type EsportsTitle =
  | 'Rocket League'
  | 'Counter-Strike 2'
  | 'Valorant'
  | 'League of Legends'
  | 'Fortnite'
  | 'Rainbow Six Siege'
  | 'Dota 2'
  | 'Overwatch 2'
  | 'Apex Legends'
  | 'Call of Duty';

export interface EsportsCircuit {
  title: EsportsTitle;
  gameId: string;
  developer: string;
  officialCircuit: string;
  circuitOrganizer: string;
  formatSummary: string;
  regions: string[];
  accentColor: string;
}

export type MarketMovementType =
  | 'Transferência confirmada'
  | 'Rumor'
  | 'Jogador contratado'
  | 'Dispensado'
  | 'Emprestado'
  | 'Sem equipe'
  | 'Aposentado'
  | 'Retornando';

export interface EsportsMarketEntry {
  id: string;
  gameTitle: EsportsTitle;
  movementType: MarketMovementType;
  playerOrCoach: string;
  fromTeam: string;
  toTeam: string;
  roleOrNote: string;
  source: string;
  date: string;
  isCustom?: boolean;
}

export interface PlayerStatItem {
  key: string;
  label: string;
  value: number;
  unit?: string;
}

export interface ProPlayer {
  id: string;
  fullName: string;
  nickname: string;
  country: string;
  gameTitle: EsportsTitle;
  role: string;
  currentTeamId: string | null;
  currentTeamName: string;
  teamHistory: string[];
  titles: string[];
  stats: PlayerStatItem[];
  rankingPoints: number;
  isCustom?: boolean;
}

export interface EsportsOrg {
  id: string;
  name: string;
  tag: string;
  country: string;
  accentColor: string;
  games: EsportsTitle[];
  currentRosterIds: string[];
  formerPlayers: string[];
  achievements: string[];
  historySummary: string;
  rankingScore: number;
  isCustom?: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: 'Jogos' | 'Esports' | 'Atualizações';
  relatedGameTitle?: string;
  source: string;
  publishedAt: string;
  isCustom?: boolean;
}

export type AgendaCategory = 'Lançamentos' | 'Campeonatos' | 'Atualizações';

export interface AgendaEvent {
  id: string;
  title: string;
  category: AgendaCategory;
  dateLabel: string;
  isoSortDate: string;
  gameOrCircuit: string;
  summary: string;
  platformsOrRegion: string;
  verifiedStatus: string;
  relatedGameId?: string;
  isCustom?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  category: 'radar' | 'agenda' | 'mercado' | 'comunidade' | 'sistema';
  read: boolean;
  targetTab?: MainTab;
  targetGameId?: string;
}

export interface NotificationPreferences {
  releases: boolean;
  esportsMarket: boolean;
  community: boolean;
  radarAlerts: boolean;
}

export interface LocalAccount {
  id: string;
  name: string;
  nickname: string;
  email: string;
  passwordHash: string;
  salt: string;
  bio: string;
  primaryPlatforms: Platform[];
  notificationPrefs: NotificationPreferences;
  createdAt: string;
}

export interface UserProfile {
  accountId: string | null;
  name: string;
  nickname: string;
  handle: string;
  email: string;
  bio: string;
  primaryPlatforms: Platform[];
  notificationPrefs: NotificationPreferences;
}

export interface CommunityReview {
  id: string;
  gameId: string;
  authorAccountId: string | null;
  authorNickname: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
  reported: boolean;
  reportReason?: string;
}
