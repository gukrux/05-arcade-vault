const WINDOW_MS = 60 * 60 * 1000;
const DEFAULT_LIMIT = 5;

/**
 * In-memory sliding window rate limiter, keyed by request IP.
 *
 * Resets on every deploy and does not coordinate across multiple server
 * instances — mitigation, not a guarantee. Distributed rate limiting
 * (Redis/Upstash) is out of scope for this spec.
 */
const requestLog = new Map<string, number[]>();

function getLimit(): number {
  const raw = process.env.CONTACT_RATE_LIMIT_PER_HOUR;
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_LIMIT;
}

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const limit = getLimit();
  const timestamps = (requestLog.get(key) ?? []).filter((at) => now - at < WINDOW_MS);

  if (timestamps.length >= limit) {
    requestLog.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  requestLog.set(key, timestamps);
  return true;
}
