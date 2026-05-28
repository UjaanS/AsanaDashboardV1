import { describe, expect, it } from "vitest";
import { staleSeverity } from "@/lib/insights/staleDetection";
import { calculateTaskRisk } from "@/lib/insights/etaRisk";
import { computeProjectHealth } from "@/lib/insights/projectHealth";
import { shouldEscalate } from "@/lib/insights/escalation";

describe("insights engines", () => {
  it("marks stale thresholds", () => {
    const warning = staleSeverity(new Date(Date.now() - 4 * 86400000));
    const critical = staleSeverity(new Date(Date.now() - 8 * 86400000));
    expect(warning).toBe("warning");
    expect(critical).toBe("critical");
  });

  it("calculates high task risk", () => {
    const result = calculateTaskRisk({
      dueDate: new Date(Date.now() + 86400000),
      blocked: true,
      status: "not_started",
      completed: false,
      lastUpdated: new Date(Date.now() - 8 * 86400000),
    });
    expect(result.severity).toBe("critical");
    expect(result.score).toBeGreaterThan(70);
  });

  it("computes project health", () => {
    const health = computeProjectHealth({ completionPct: 30, overdueCount: 4, blockerCount: 3, totalCount: 8 });
    expect(["red", "yellow", "green"]).toContain(health.status);
  });

  it("triggers escalation for overdue high priority", () => {
    expect(shouldEscalate({ blockedDays: 0, overdueDays: 1, priority: "high", staleDays: 1 })).toBe(true);
  });
});
