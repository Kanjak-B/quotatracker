/** Timestamps are epoch milliseconds; amounts are in MB. */
export type Plan = {
  start: number;
  end: number;
  lot1Initial: number;
  lot2Initial: number;
};

export type ReadingSource = 'manual' | 'sms' | 'clipboard';

export type Reading = {
  at: number;
  lot1Remaining: number;
  lot2Remaining: number;
  source: ReadingSource;
};

export type LotAmounts = {
  lot1: number;
  lot2: number;
  total: number;
};

export type Gap = {
  /** Actual total remaining − theoretical total remaining. Positive = ahead. */
  mb: number;
  /** Same gap expressed in days of daily cap. */
  days: number;
};

export type QuotaStatus = 'ahead' | 'onTrack' | 'behind';

export type ForecastRow = {
  /** 1-based slice number. */
  index: number;
  /** End of the 24 h slice (or the plan end for the last one). */
  at: number;
  consumption: number;
  lot1: number;
  lot2: number;
};

export type Projection = {
  /** Observed average consumption, MB per day. */
  ratePerDay: number;
  /** When the quota runs out at this rate, or null if nothing is consumed. */
  exhaustionAt: number | null;
  /** Estimated MB left at the plan end. */
  remainingAtEnd: number;
  runsOutBeforeEnd: boolean;
};
