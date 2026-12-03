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
    officialCircuit: 'RLCS 2027 — Club Championship',
    circuitOrganizer: 'BLAST & Psyonix',
    formatSummary:
      'Temporada RLCS 2027 com 20 equipes parceiras, abrindo com o England Club Championship Kick-Off em Londres (9 a 13 de dezembro de 2026) rumo aos Majors e ao Mundial.',
    regions: ['Europa', 'América do Norte', 'América do Sul', 'MENA', 'Oceania', 'APAC'],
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

export const INITIAL_MARKET_ENTRIES: EsportsMarketEntry[] = [
  {
    id: 'market-rlcs2027-rise-mcfc',
    gameTitle: 'Rocket League',
    movementType: 'Transferência confirmada',
    playerOrCoach: 'rise',
    fromTeam: 'Elenco anterior',
    toTeam: 'Manchester City Esports',
    roleOrNote:
      'Transferência oficial da janela RLCS 2027 para atuar ao lado de TempoH após a saída de Seikoo.',
    source: 'Anúncio oficial Manchester City Esports (Novembro/2026)',
    date: '2026-11-12',
  },
  {
    id: 'market-rlcs2027-nrg-trio',
    gameTitle: 'Rocket League',
    movementType: 'Jogador contratado',
    playerOrCoach: 'Wahvey, 2Piece e frosty',
    fromTeam: 'Elencos anteriores (NA)',
    toTeam: 'NRG',
    roleOrNote:
      'Novo trio oficial da NRG para a temporada RLCS 2027, sob comando do coach adam_baguette.',
    source: 'Comunicado oficial NRG Esports (Outubro/2026)',
    date: '2026-10-24',
  },
  {
    id: 'market-rlcs2027-atomic-daniel-sr',
    gameTitle: 'Rocket League',
    movementType: 'Transferência confirmada',
    playerOrCoach: 'Atomic e Daniel',
    fromTeam: 'NRG',
    toTeam: 'Shopify Rebellion',
    roleOrNote:
      'Dupla campeã se junta a Firstkiller com o coach Satthew para a temporada RLCS 2027.',
    source: 'Comunicado oficial Shopify Rebellion (Outubro/2026)',
    date: '2026-10-22',
  },
  {
    id: 'market-rlcs2027-vitality-trio',
    gameTitle: 'Rocket League',
    movementType: 'Jogador contratado',
    playerOrCoach: 'diaz, nass e Oski',
    fromTeam: 'Elencos anteriores',
    toTeam: 'Team Vitality',
    roleOrNote:
      'Novo trio oficial da Team Vitality na RLCS 2027, liderado pelo coach Eversax.',
    source: 'Comunicado oficial Team Vitality (Outubro/2026)',
    date: '2026-10-20',
  },
  {
    id: 'market-rlcs2027-atow-m8',
    gameTitle: 'Rocket League',
    movementType: 'Transferência confirmada',
    playerOrCoach: 'Atow. (Tristan Soyez)',
    fromTeam: 'Karmine Corp',
    toTeam: 'Gentle Mates',
    roleOrNote:
      'Transferência oficial confirmada na janela RLCS 2027 para completar o trio europeu com zen e Vatira.',
    source: 'Comunicado oficial Gentle Mates (Outubro/2026)',
    date: '2026-10-18',
  },
  {
    id: 'market-rlcs2027-vatira-m8',
    gameTitle: 'Rocket League',
    movementType: 'Transferência confirmada',
    playerOrCoach: 'Vatira (Axel Touret)',
    fromTeam: 'Karmine Corp',
    toTeam: 'Gentle Mates',
    roleOrNote:
      'Transferência oficial da janela RLCS 2027 para integrar o super-elenco da Gentle Mates.',
    source: 'Comunicado oficial Gentle Mates (Outubro/2026)',
    date: '2026-10-18',
  },
  {
    id: 'market-rlcs2027-zen-m8',
    gameTitle: 'Rocket League',
    movementType: 'Transferência confirmada',
    playerOrCoach: 'zen (Alexis Bernier)',
    fromTeam: 'Team Vitality',
    toTeam: 'Gentle Mates',
    roleOrNote:
      'Transferência oficial de outubro de 2026 após ciclo de 2023–2026 na Vitality; forma trio com Vatira e Atow.',
    source: 'Comunicado oficial Gentle Mates / Team Vitality (Outubro/2026)',
    date: '2026-10-18',
  },
  {
    id: 'market-rlcs2027-kv1-furia',
    gameTitle: 'Rocket League',
    movementType: 'Transferência confirmada',
    playerOrCoach: 'kv1',
    fromTeam: 'Elenco anterior (SAM)',
    toTeam: 'FURIA Esports',
    roleOrNote:
      'Integrado em outubro de 2026 para atuar ao lado de yanxnz e Lostt na divisão sul-americana da RLCS 2027.',
    source: 'Comunicado oficial FURIA Esports (Outubro/2026)',
    date: '2026-10-15',
  },
];
