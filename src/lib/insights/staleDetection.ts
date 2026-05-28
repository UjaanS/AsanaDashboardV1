export function staleSeverity(lastUpdated: Date, warningDays = 3, criticalDays = 7) {
  const ageMs = Date.now() - lastUpdated.getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  if (ageDays >= criticalDays) return "critical" as const;
  if (ageDays >= warningDays) return "warning" as const;
  return "fresh" as const;
}
