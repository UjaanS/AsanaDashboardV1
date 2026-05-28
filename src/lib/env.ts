const required = ["DATABASE_URL", "APP_SECRET"] as const;

export function assertEnv() {
  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}

export function getSyncIntervalMs() {
  const raw = process.env.SYNC_INTERVAL_MS;
  const parsed = raw ? Number(raw) : 300_000;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 300_000;
}
