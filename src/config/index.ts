/** Default plan duration, in days (the end date stays editable). */
export const DEFAULT_PERIOD_DAYS = 30;

/** Gap (in days of daily cap) under which the user is considered "on track". */
export const STATUS_TOLERANCE_DAYS = 0.25;

/** Start of an operator quota SMS. */
export const SMS_PREFIX = 'Vous avez';

/** Operator labels of the tracked lots (any other label, e.g. Spotify, is ignored). */
export const SMS_LOT_LABELS = {
  lot1: 'Internet (mois)',
  lot2: 'Internet (bonus RDV)',
};

/**
 * Regex (case-insensitive) an incoming SMS must match to be captured while listening, so that
 * an unrelated "Vous avez…" SMS cannot consume the listening window.
 */
export const SMS_CAPTURE_PATTERN = String.raw`^\s*${SMS_PREFIX}[\s\S]*\d\s*MB[\s\S]*exp:`;

/** Duration of an SMS listening window. */
export const SMS_LISTEN_DURATION_MS = 2 * 60 * 1000;

/** SMS expiration and plan end differing by more than this trigger an update proposal. */
export const EXPIRATION_TOLERANCE_MS = 60 * 1000;

/** Home screen refresh interval while displayed. */
export const REFRESH_INTERVAL_MS = 60 * 1000;

/** Number of readings listed on the Reading screen. */
export const RECENT_READINGS_COUNT = 10;

/** Information shown on the "À propos" screen (the version comes from app.json). */
export const APP_INFO = {
  author: 'Kanjak',
  github: 'kanjak-b',
  githubUrl: 'https://github.com/kanjak-b',
  email: 'kanjak.breniacs@gmail.com',
  repositoryUrl: 'https://github.com/Kanjak-B/quotatracker',
  issuesUrl: 'https://github.com/Kanjak-B/quotatracker/issues',
  /** Release date of the current version (local date). */
  releaseDate: new Date(2026, 11, 6).getTime(),
};
