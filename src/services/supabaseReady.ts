import {LocalAccount} from '../types';

export interface SupabaseBackendConfig {
  enabled: boolean;
  url: string;
  anonKey: string;
  tables: {
    profiles: string;
    games: string;
    players: string;
    organizations: string;
    marketEntries: string;
    news: string;
    agenda: string;
    communityReviews: string;
    favorites: string;
  };
}

export function getSupabaseConfig(): SupabaseBackendConfig {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
  const anonKey =
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

  return {
    enabled: Boolean(url && anonKey),
    url,
    anonKey,
    tables: {
      profiles: 'nexgg_profiles',
      games: 'nexgg_games',
      players: 'nexgg_pro_players',
      organizations: 'nexgg_organizations',
      marketEntries: 'nexgg_esports_market',
      news: 'nexgg_news',
      agenda: 'nexgg_agenda_events',
      communityReviews: 'nexgg_community_reviews',
      favorites: 'nexgg_user_favorites',
    },
  };
}

export async function hashUserPassword(
  password: string,
  saltHex?: string
): Promise<{salt: string; hash: string}> {
  const saltBytes = saltHex
    ? new Uint8Array(
        saltHex.match(/.{1,2}/g)?.map((byte) => Number.parseInt(byte, 16)) || []
      )
    : crypto.getRandomValues(new Uint8Array(16));

  const resolvedSalt =
    saltHex ||
    Array.from(saltBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  const hash = Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {salt: resolvedSalt, hash};
}

const ACCOUNTS_KEY = 'nexgg_local_accounts_v1';
const ACTIVE_ACCOUNT_ID_KEY = 'nexgg_active_account_id_v1';

export function loadLocalAccounts(): LocalAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LocalAccount[];
  } catch {
    return [];
  }
}

export function saveLocalAccounts(accounts: LocalAccount[]): void {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getActiveAccountId(): string | null {
  return window.localStorage.getItem(ACTIVE_ACCOUNT_ID_KEY);
}

export function setActiveAccountId(id: string | null): void {
  if (!id) {
    window.localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
  } else {
    window.localStorage.setItem(ACTIVE_ACCOUNT_ID_KEY, id);
  }
}
