/**
 * Safe persistence utilities for favorites, released lanterns, discovered stars, and language.
 * Uses pure helpers so validation and defaults can be unit-tested without a browser.
 */

const STORAGE_KEY = 'jiya_25_september_keepsake_v1';

export const DEFAULT_LANTERNS = [
  {
    id: 'seed-1',
    text: 'May every 25 September bring warmth, peace, and endless smiles to Jiya.',
    createdAt: '25 September',
    seed: true,
  },
  {
    id: 'seed-2',
    text: 'No matter how far apart we are, you are always my favorite person to remember.',
    createdAt: '25 September',
    seed: true,
  },
];

export function createDefaultState() {
  return {
    lang: 'en',
    favorites: ['mem-1'],
    discoveredStars: [],
    lanterns: [...DEFAULT_LANTERNS],
  };
}

/**
 * Sanitizes and validates a user wish before creating a sky lantern record.
 * @param {string} rawText
 * @returns {{ ok: true, value: string } | { ok: false, error: string }}
 */
export function validateLanternWish(rawText) {
  const cleaned = String(rawText ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return { ok: false, error: 'Please write a short wish or note before releasing a lantern.' };
  }
  if (cleaned.length < 2) {
    return { ok: false, error: 'Write at least 2 characters for your lantern wish.' };
  }
  if (cleaned.length > 140) {
    return { ok: false, error: 'Keep your lantern wish under 140 characters so it floats gracefully.' };
  }
  return { ok: true, value: cleaned };
}

/**
 * Safely parses stored JSON state and reconciles with defaults.
 * @param {string | null} raw
 */
export function parsePersistedState(raw) {
  const fallback = createDefaultState();
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const lang = parsed.lang === 'hi' ? 'hi' : 'en';
    const favorites = Array.isArray(parsed.favorites)
      ? parsed.favorites.filter((id) => typeof id === 'string')
      : fallback.favorites;
    const discoveredStars = Array.isArray(parsed.discoveredStars)
      ? parsed.discoveredStars.filter((id) => typeof id === 'number')
      : [];
    const lanterns = Array.isArray(parsed.lanterns) && parsed.lanterns.length > 0
      ? parsed.lanterns
          .filter((item) => item && typeof item.text === 'string' && item.text.trim())
          .slice(0, 30)
      : fallback.lanterns;
    return { lang, favorites, discoveredStars, lanterns };
  } catch {
    return fallback;
  }
}

export function loadKeepsakeState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultState();
    }
    return parsePersistedState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createDefaultState();
  }
}

export function saveKeepsakeState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
