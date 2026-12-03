import {EsportsCircuit, EsportsMarketEntry, EsportsTitle} from '../types';

export const ESPORTS_TITLES: EsportsTitle[] = [
  'Rocket League',
  'Counter-Strike 2',
  'Valorant',
  'League of Legends',
  'Fortnite',
  'Rainbow Six Siege',
  'Dota 2',
  'Overwatch 2',
  'Apex Legends',
  'Call of Duty',
];

export const ESPORTS_CIRCUITS: Record<EsportsTitle, EsportsCircuit> = {
  'Rocket League': {
    title: 'Rocket League',
    gameId: 'rocket-league',
    developer: 'Psyonix / Epic Games',
    officialCircuit: 'Rocket League Championship Series (RLCS)',
    circuitOrganizer: 'BLAST & Psyonix',
    formatSummary:
      'Temporada anual dividida em Open Qualifiers, Majors presenciais internacionais e Campeonato Mundial 3v3.',
    regions: ['América do Sul', 'América do Norte', 'Europa', 'MENA', 'Oceania', 'APAC'],
    accentColor: '#38BDF8',
  },
  'Counter-Strike 2': {
    title: 'Counter-Strike 2',
    gameId: 'counter-strike-2',
    developer: 'Valve',
    officialCircuit: 'CS2 Majors & Circuito Aberto VRS',
    circuitOrganizer: 'Valve / ESL / BLAST / PGL',
    formatSummary:
      'Ranking Regional da Valve (VRS) define convites para torneios Tier-1 e para os Majors oficiais de duas edições por ano.',
    regions: ['Américas', 'Europa', 'Ásia-Pacífico'],
    accentColor: '#EAB308',
  },
  Valorant: {
    title: 'Valorant',
    gameId: 'valorant',
    developer: 'Riot Games',
    officialCircuit: 'VALORANT Champions Tour (VCT)',
    circuitOrganizer: 'Riot Games',
    formatSummary:
      'Quatro Ligas Internacionais franqueadas com etapas Masters globais e encerramento no VALORANT Champions.',
    regions: ['VCT Americas', 'VCT EMEA', 'VCT Pacific', 'VCT CN'],
    accentColor: '#F43F5E',
  },
  'League of Legends': {
    title: 'League of Legends',
    gameId: 'league-of-legends',
    developer: 'Riot Games',
    officialCircuit: 'LoL Esports Global (First Stand, MSI & Worlds)',
    circuitOrganizer: 'Riot Games',
    formatSummary:
      'Ligas regionais de elite conectadas por três eventos internacionais por temporada, culminando no Campeonato Mundial (Worlds).',
    regions: ['LTA (Américas)', 'LCK', 'LPL', 'LEC', 'LCP'],
    accentColor: '#9D4EDD',
  },
  Fortnite: {
    title: 'Fortnite',
    gameId: 'fortnite',
    developer: 'Epic Games',
    officialCircuit: 'Fortnite Championship Series (FNCS)',
    circuitOrganizer: 'Epic Games',
    formatSummary:
      'Classificatórias online sazonais em trio/duplas levando ao FNCS Global Championship presencial.',
    regions: ['Brasil', 'América do Norte', 'Europa', 'Oriente Médio', 'Ásia', 'Oceania'],
    accentColor: '#3B82F6',
  },
  'Rainbow Six Siege': {
    title: 'Rainbow Six Siege',
    gameId: 'rainbow-six-siege',
    developer: 'Ubisoft',
    officialCircuit: 'BLAST R6 & Six Invitational',
    circuitOrganizer: 'Ubisoft & BLAST',
    formatSummary:
      'Ligas regionais classificam equipes para Majors internacionais e definem os pontos rumo ao Six Invitational.',
    regions: ['Brasil', 'América do Norte', 'Europa', 'Japão', 'Coreia do Sul', 'LATAM'],
    accentColor: '#64748B',
  },
  'Dota 2': {
    title: 'Dota 2',
    gameId: 'dota-2',
    developer: 'Valve',
    officialCircuit: 'The International & Circuito Terceirizado',
    circuitOrganizer: 'Valve / ESL Pro Tour / PGL',
    formatSummary:
      'Ecossistema competitivo aberto com grandes campeonatos LAN ao longo do ano e o mundial anual The International.',
    regions: ['América do Sul', 'América do Norte', 'Europa Ocidental', 'Europa Oriental', 'China', 'Sudeste Asiático'],
    accentColor: '#EF4444',
  },
  'Overwatch 2': {
    title: 'Overwatch 2',
    gameId: 'overwatch-2',
    developer: 'Blizzard Entertainment',
    officialCircuit: 'Overwatch Champions Series (OWCS)',
    circuitOrganizer: 'Blizzard / ESL FACEIT Group / WDG',
    formatSummary:
      'Circuito aberto regional 5v5 em etapas presenciais e finais mundiais integradas ao calendário anual.',
    regions: ['Américas', 'EMEA', 'Ásia'],
    accentColor: '#F97316',
  },
  'Apex Legends': {
    title: 'Apex Legends',
    gameId: 'apex-legends',
    developer: 'Respawn Entertainment / EA',
    officialCircuit: 'Apex Legends Global Series (ALGS)',
    circuitOrganizer: 'Electronic Arts',
    formatSummary:
      'Pro League regional em formato Match Point com Playoffs presenciais e ALGS Championship.',
    regions: ['Américas', 'EMEA', 'APAC North', 'APAC South'],
    accentColor: '#DC2626',
  },
  'Call of Duty': {
    title: 'Call of Duty',
    gameId: 'call-of-duty-bo6',
    developer: 'Activision',
    officialCircuit: 'Call of Duty League (CDL) & World Series of Warzone',
    circuitOrganizer: 'Activision',
    formatSummary:
      'Liga profissional de franquias 4v4 disputada em Majors presenciais até o CDL Championship Weekend.',
    regions: ['América do Norte', 'Europa'],
    accentColor: '#FB923C',
  },
};

// Sem dados fictícios: começa vazio até que transferências ou rumores com fonte verificada sejam registrados no Painel Administrativo.
export const INITIAL_MARKET_ENTRIES: EsportsMarketEntry[] = [];
