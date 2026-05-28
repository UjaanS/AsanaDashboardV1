export type TaskStatus = "not_started" | "in_progress" | "completed" | "blocked" | "unknown";

export type Severity = "low" | "medium" | "high" | "critical";

export interface NormalizedTask {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
  priority: string;
  dueDate: Date | null;
  eta: string | null;
  project: string;
  completed: boolean;
  blocked: boolean;
  tags: string[];
  lastUpdated: Date;
}

export interface TaskRiskResult {
  score: number;
  severity: Severity;
  reasons: string[];
}

export interface HealthResponse {
  status: "ok" | "degraded";
  lastSyncAt: string | null;
  message: string;
}
