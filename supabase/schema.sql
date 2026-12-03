-- ============================================================================
-- NEXGG — Schema Completo do Supabase (Tabelas, RLS, Realtime e RPCs Admin)
-- Execute este script no SQL Editor do projeto Supabase.
-- ============================================================================

-- 1. Tabela privada para validação da senha administrativa no servidor SQL
CREATE TABLE IF NOT EXISTS public.nexgg_admin_config (
  key TEXT PRIMARY KEY,
  value_hash TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.nexgg_admin_config ENABLE ROW LEVEL SECURITY;
-- Nenhuma policy SELECT/WRITE para anon/authenticated: inacessível pela API pública.

-- Digest SHA-256 com salt para validar a senha administrativa configurada
INSERT INTO public.nexgg_admin_config (key, value_hash)
VALUES (
  'admin_passcode_hash',
  'ff0cb7e7f3f0d3fe428d1deab2672ee82fbd3f858fd76ac13fd7ecd18a962e49'
)
ON CONFLICT (key) DO NOTHING;

-- 2. Função auxiliar de verificação administrativa (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.nexgg_verify_admin(p_passcode TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expected_hash TEXT;
  v_computed_hash TEXT;
BEGIN
  SELECT value_hash INTO v_expected_hash
  FROM public.nexgg_admin_config
  WHERE key = 'admin_passcode_hash';

  IF v_expected_hash IS NULL THEN
    RETURN FALSE;
  END IF;

  v_computed_hash := encode(
    sha256(convert_to('7c9a2e4b1d8f603a' || COALESCE(p_passcode, ''), 'UTF8')),
    'hex'
  );

  RETURN v_computed_hash = v_expected_hash;
END;
$$;

-- 3. Tabela de Jogos
CREATE TABLE IF NOT EXISTS public.nexgg_games (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  developer TEXT NOT NULL,
  publisher TEXT NOT NULL,
  release_date TEXT NOT NULL,
  release_year INTEGER NOT NULL,
  platforms JSONB NOT NULL DEFAULT '[]'::jsonb,
  genres JSONB NOT NULL DEFAULT '[]'::jsonb,
  model TEXT NOT NULL DEFAULT 'Pago',
  age_rating TEXT NOT NULL DEFAULT '12+',
  cover_image TEXT,
  accent_color TEXT NOT NULL DEFAULT '#9D4EDD',
  secondary_color TEXT NOT NULL DEFAULT '#151526',
  home_sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  similar_game_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_upcoming BOOLEAN NOT NULL DEFAULT FALSE,
  is_custom BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabela de Notícias
CREATE TABLE IF NOT EXISTS public.nexgg_news (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL,
  related_game_title TEXT,
  source TEXT NOT NULL,
  published_at TEXT NOT NULL,
  is_custom BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabela de Transferências e Rumores (Mercado Esports)
CREATE TABLE IF NOT EXISTS public.nexgg_esports_market (
  id TEXT PRIMARY KEY,
  game_title TEXT NOT NULL,
  movement_type TEXT NOT NULL,
  player_or_coach TEXT NOT NULL,
  from_team TEXT NOT NULL,
  to_team TEXT NOT NULL,
  role_or_note TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL,
  date TEXT NOT NULL,
  is_custom BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabela de Campeonatos / Agenda
CREATE TABLE IF NOT EXISTS public.nexgg_agenda_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  date_label TEXT NOT NULL,
  iso_sort_date TEXT NOT NULL,
  game_or_circuit TEXT NOT NULL,
  summary TEXT NOT NULL,
  platforms_or_region TEXT NOT NULL,
  verified_status TEXT NOT NULL,
  related_game_id TEXT,
  is_custom BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabela de Jogadores Profissionais
CREATE TABLE IF NOT EXISTS public.nexgg_pro_players (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  nickname TEXT NOT NULL,
  country TEXT NOT NULL,
  game_title TEXT NOT NULL,
  role TEXT NOT NULL,
  current_team_id TEXT,
  current_team_name TEXT NOT NULL,
  team_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  titles JSONB NOT NULL DEFAULT '[]'::jsonb,
  stats JSONB NOT NULL DEFAULT '[]'::jsonb,
  ranking_points INTEGER NOT NULL DEFAULT 2000,
  is_custom BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Tabela de Organizações / Equipes
CREATE TABLE IF NOT EXISTS public.nexgg_organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tag TEXT NOT NULL,
  country TEXT NOT NULL,
  accent_color TEXT NOT NULL DEFAULT '#9D4EDD',
  games JSONB NOT NULL DEFAULT '[]'::jsonb,
  current_roster_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  former_players JSONB NOT NULL DEFAULT '[]'::jsonb,
  achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
  history_summary TEXT NOT NULL DEFAULT '',
  ranking_score INTEGER NOT NULL DEFAULT 80,
  is_custom BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Habilitar RLS e liberar leitura pública para todos os usuários
ALTER TABLE public.nexgg_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nexgg_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nexgg_esports_market ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nexgg_agenda_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nexgg_pro_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nexgg_organizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read nexgg_games" ON public.nexgg_games;
CREATE POLICY "Public read nexgg_games" ON public.nexgg_games FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read nexgg_news" ON public.nexgg_news;
CREATE POLICY "Public read nexgg_news" ON public.nexgg_news FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read nexgg_esports_market" ON public.nexgg_esports_market;
CREATE POLICY "Public read nexgg_esports_market" ON public.nexgg_esports_market FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read nexgg_agenda_events" ON public.nexgg_agenda_events;
CREATE POLICY "Public read nexgg_agenda_events" ON public.nexgg_agenda_events FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read nexgg_pro_players" ON public.nexgg_pro_players;
CREATE POLICY "Public read nexgg_pro_players" ON public.nexgg_pro_players FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read nexgg_organizations" ON public.nexgg_organizations;
CREATE POLICY "Public read nexgg_organizations" ON public.nexgg_organizations FOR SELECT USING (TRUE);

-- 10. Replica Identity Full + Publicação Realtime para sincronização instantânea
ALTER TABLE public.nexgg_games REPLICA IDENTITY FULL;
ALTER TABLE public.nexgg_news REPLICA IDENTITY FULL;
ALTER TABLE public.nexgg_esports_market REPLICA IDENTITY FULL;
ALTER TABLE public.nexgg_agenda_events REPLICA IDENTITY FULL;
ALTER TABLE public.nexgg_pro_players REPLICA IDENTITY FULL;
ALTER TABLE public.nexgg_organizations REPLICA IDENTITY FULL;

DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'nexgg_games',
    'nexgg_news',
    'nexgg_esports_market',
    'nexgg_agenda_events',
    'nexgg_pro_players',
    'nexgg_organizations'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END;
$$;

-- 11. RPCs seguras (SECURITY DEFINER) para criar, editar e excluir pelo Painel Admin
CREATE OR REPLACE FUNCTION public.nexgg_admin_upsert_game(p_passcode TEXT, p_record JSONB)
RETURNS public.nexgg_games
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.nexgg_games;
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.nexgg_games (
    id, name, description, developer, publisher, release_date, release_year,
    platforms, genres, model, age_rating, cover_image, accent_color, secondary_color,
    home_sections, similar_game_ids, is_upcoming, is_custom, is_deleted, updated_at
  ) VALUES (
    p_record->>'id',
    p_record->>'name',
    p_record->>'description',
    p_record->>'developer',
    p_record->>'publisher',
    p_record->>'releaseDate',
    COALESCE((p_record->>'releaseYear')::INTEGER, 2026),
    COALESCE(p_record->'platforms', '[]'::jsonb),
    COALESCE(p_record->'genres', '[]'::jsonb),
    COALESCE(p_record->>'model', 'Pago'),
    COALESCE(p_record->>'ageRating', '12+'),
    p_record->>'coverImage',
    COALESCE(p_record->>'accentColor', '#9D4EDD'),
    COALESCE(p_record->>'secondaryColor', '#151526'),
    COALESCE(p_record->'homeSections', '[]'::jsonb),
    COALESCE(p_record->'similarGameIds', '[]'::jsonb),
    COALESCE((p_record->>'isUpcoming')::BOOLEAN, FALSE),
    COALESCE((p_record->>'isCustom')::BOOLEAN, TRUE),
    FALSE,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    developer = EXCLUDED.developer,
    publisher = EXCLUDED.publisher,
    release_date = EXCLUDED.release_date,
    release_year = EXCLUDED.release_year,
    platforms = EXCLUDED.platforms,
    genres = EXCLUDED.genres,
    model = EXCLUDED.model,
    age_rating = EXCLUDED.age_rating,
    cover_image = EXCLUDED.cover_image,
    accent_color = EXCLUDED.accent_color,
    secondary_color = EXCLUDED.secondary_color,
    home_sections = EXCLUDED.home_sections,
    similar_game_ids = EXCLUDED.similar_game_ids,
    is_upcoming = EXCLUDED.is_upcoming,
    is_custom = EXCLUDED.is_custom,
    is_deleted = FALSE,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_delete_game(
  p_passcode TEXT,
  p_id TEXT,
  p_is_base BOOLEAN DEFAULT FALSE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_is_base THEN
    INSERT INTO public.nexgg_games (
      id, name, description, developer, publisher, release_date, release_year,
      is_custom, is_deleted, updated_at
    ) VALUES (
      p_id, p_id, '', '', '', '', 2026, FALSE, TRUE, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_deleted = TRUE,
      updated_at = NOW();
  ELSE
    DELETE FROM public.nexgg_games WHERE id = p_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_upsert_news(p_passcode TEXT, p_record JSONB)
RETURNS public.nexgg_news
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.nexgg_news;
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.nexgg_news (
    id, title, summary, category, related_game_title, source, published_at, is_custom, updated_at
  ) VALUES (
    p_record->>'id',
    p_record->>'title',
    p_record->>'summary',
    COALESCE(p_record->>'category', 'Esports'),
    p_record->>'relatedGameTitle',
    p_record->>'source',
    COALESCE(p_record->>'publishedAt', to_char(NOW(), 'DD/MM/YYYY')),
    TRUE,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    summary = EXCLUDED.summary,
    category = EXCLUDED.category,
    related_game_title = EXCLUDED.related_game_title,
    source = EXCLUDED.source,
    published_at = EXCLUDED.published_at,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_delete_news(p_passcode TEXT, p_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  DELETE FROM public.nexgg_news WHERE id = p_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_upsert_market(p_passcode TEXT, p_record JSONB)
RETURNS public.nexgg_esports_market
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.nexgg_esports_market;
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.nexgg_esports_market (
    id, game_title, movement_type, player_or_coach, from_team, to_team,
    role_or_note, source, date, is_custom, updated_at
  ) VALUES (
    p_record->>'id',
    p_record->>'gameTitle',
    p_record->>'movementType',
    p_record->>'playerOrCoach',
    p_record->>'fromTeam',
    p_record->>'toTeam',
    COALESCE(p_record->>'roleOrNote', ''),
    p_record->>'source',
    p_record->>'date',
    TRUE,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    game_title = EXCLUDED.game_title,
    movement_type = EXCLUDED.movement_type,
    player_or_coach = EXCLUDED.player_or_coach,
    from_team = EXCLUDED.from_team,
    to_team = EXCLUDED.to_team,
    role_or_note = EXCLUDED.role_or_note,
    source = EXCLUDED.source,
    date = EXCLUDED.date,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_delete_market(p_passcode TEXT, p_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  DELETE FROM public.nexgg_esports_market WHERE id = p_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_upsert_agenda(p_passcode TEXT, p_record JSONB)
RETURNS public.nexgg_agenda_events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.nexgg_agenda_events;
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.nexgg_agenda_events (
    id, title, category, date_label, iso_sort_date, game_or_circuit,
    summary, platforms_or_region, verified_status, related_game_id,
    is_custom, is_deleted, updated_at
  ) VALUES (
    p_record->>'id',
    p_record->>'title',
    COALESCE(p_record->>'category', 'Campeonatos'),
    p_record->>'dateLabel',
    p_record->>'isoSortDate',
    p_record->>'gameOrCircuit',
    p_record->>'summary',
    p_record->>'platformsOrRegion',
    p_record->>'verifiedStatus',
    p_record->>'relatedGameId',
    COALESCE((p_record->>'isCustom')::BOOLEAN, TRUE),
    FALSE,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    category = EXCLUDED.category,
    date_label = EXCLUDED.date_label,
    iso_sort_date = EXCLUDED.iso_sort_date,
    game_or_circuit = EXCLUDED.game_or_circuit,
    summary = EXCLUDED.summary,
    platforms_or_region = EXCLUDED.platforms_or_region,
    verified_status = EXCLUDED.verified_status,
    related_game_id = EXCLUDED.related_game_id,
    is_custom = EXCLUDED.is_custom,
    is_deleted = FALSE,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_delete_agenda(
  p_passcode TEXT,
  p_id TEXT,
  p_is_base BOOLEAN DEFAULT FALSE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_is_base THEN
    INSERT INTO public.nexgg_agenda_events (
      id, title, category, date_label, iso_sort_date, game_or_circuit,
      summary, platforms_or_region, verified_status, is_custom, is_deleted, updated_at
    ) VALUES (
      p_id, p_id, 'Campeonatos', '', '2099-12-31', '', '', '', '', FALSE, TRUE, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_deleted = TRUE,
      updated_at = NOW();
  ELSE
    DELETE FROM public.nexgg_agenda_events WHERE id = p_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_upsert_player(p_passcode TEXT, p_record JSONB)
RETURNS public.nexgg_pro_players
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.nexgg_pro_players;
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.nexgg_pro_players (
    id, full_name, nickname, country, game_title, role, current_team_id,
    current_team_name, team_history, titles, stats, ranking_points, is_custom, is_deleted, updated_at
  ) VALUES (
    p_record->>'id',
    p_record->>'fullName',
    p_record->>'nickname',
    p_record->>'country',
    p_record->>'gameTitle',
    p_record->>'role',
    p_record->>'currentTeamId',
    p_record->>'currentTeamName',
    COALESCE(p_record->'teamHistory', '[]'::jsonb),
    COALESCE(p_record->'titles', '[]'::jsonb),
    COALESCE(p_record->'stats', '[]'::jsonb),
    COALESCE((p_record->>'rankingPoints')::INTEGER, 2000),
    COALESCE((p_record->>'isCustom')::BOOLEAN, TRUE),
    FALSE,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    nickname = EXCLUDED.nickname,
    country = EXCLUDED.country,
    game_title = EXCLUDED.game_title,
    role = EXCLUDED.role,
    current_team_id = EXCLUDED.current_team_id,
    current_team_name = EXCLUDED.current_team_name,
    team_history = EXCLUDED.team_history,
    titles = EXCLUDED.titles,
    stats = EXCLUDED.stats,
    ranking_points = EXCLUDED.ranking_points,
    is_custom = EXCLUDED.is_custom,
    is_deleted = FALSE,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_delete_player(
  p_passcode TEXT,
  p_id TEXT,
  p_is_base BOOLEAN DEFAULT FALSE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_is_base THEN
    INSERT INTO public.nexgg_pro_players (
      id, full_name, nickname, country, game_title, role, current_team_name,
      is_custom, is_deleted, updated_at
    ) VALUES (
      p_id, p_id, p_id, '', 'Rocket League', '', 'Sem equipe', FALSE, TRUE, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_deleted = TRUE,
      updated_at = NOW();
  ELSE
    DELETE FROM public.nexgg_pro_players WHERE id = p_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_upsert_org(p_passcode TEXT, p_record JSONB)
RETURNS public.nexgg_organizations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.nexgg_organizations;
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.nexgg_organizations (
    id, name, tag, country, accent_color, games, current_roster_ids,
    former_players, achievements, history_summary, ranking_score, is_custom, is_deleted, updated_at
  ) VALUES (
    p_record->>'id',
    p_record->>'name',
    p_record->>'tag',
    p_record->>'country',
    COALESCE(p_record->>'accentColor', '#9D4EDD'),
    COALESCE(p_record->'games', '[]'::jsonb),
    COALESCE(p_record->'currentRosterIds', '[]'::jsonb),
    COALESCE(p_record->'formerPlayers', '[]'::jsonb),
    COALESCE(p_record->'achievements', '[]'::jsonb),
    COALESCE(p_record->>'historySummary', ''),
    COALESCE((p_record->>'rankingScore')::INTEGER, 80),
    COALESCE((p_record->>'isCustom')::BOOLEAN, TRUE),
    FALSE,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    tag = EXCLUDED.tag,
    country = EXCLUDED.country,
    accent_color = EXCLUDED.accent_color,
    games = EXCLUDED.games,
    current_roster_ids = EXCLUDED.current_roster_ids,
    former_players = EXCLUDED.former_players,
    achievements = EXCLUDED.achievements,
    history_summary = EXCLUDED.history_summary,
    ranking_score = EXCLUDED.ranking_score,
    is_custom = EXCLUDED.is_custom,
    is_deleted = FALSE,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.nexgg_admin_delete_org(
  p_passcode TEXT,
  p_id TEXT,
  p_is_base BOOLEAN DEFAULT FALSE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.nexgg_verify_admin(p_passcode) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_is_base THEN
    INSERT INTO public.nexgg_organizations (
      id, name, tag, country, is_custom, is_deleted, updated_at
    ) VALUES (
      p_id, p_id, 'DEL', '', FALSE, TRUE, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_deleted = TRUE,
      updated_at = NOW();
  ELSE
    DELETE FROM public.nexgg_organizations WHERE id = p_id;
  END IF;
END;
$$;

-- Permissões de execução das RPCs para os clientes Web (a autorização é validada pela senha dentro das funções)
REVOKE ALL ON FUNCTION public.nexgg_verify_admin(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_verify_admin(TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_upsert_game(TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_upsert_game(TEXT, JSONB) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_delete_game(TEXT, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_delete_game(TEXT, TEXT, BOOLEAN) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_upsert_news(TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_upsert_news(TEXT, JSONB) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_delete_news(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_delete_news(TEXT, TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_upsert_market(TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_upsert_market(TEXT, JSONB) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_delete_market(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_delete_market(TEXT, TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_upsert_agenda(TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_upsert_agenda(TEXT, JSONB) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_delete_agenda(TEXT, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_delete_agenda(TEXT, TEXT, BOOLEAN) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_upsert_player(TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_upsert_player(TEXT, JSONB) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_delete_player(TEXT, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_delete_player(TEXT, TEXT, BOOLEAN) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_upsert_org(TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_upsert_org(TEXT, JSONB) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.nexgg_admin_delete_org(TEXT, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nexgg_admin_delete_org(TEXT, TEXT, BOOLEAN) TO anon, authenticated;
