/** Locale used for number and date formatting. */
export const LOCALE = 'fr-FR';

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

/** Duration of an SMS listening window. */
export const SMS_LISTEN_DURATION_MS = 2 * 60 * 1000;
