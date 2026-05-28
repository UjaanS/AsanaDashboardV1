import type { NormalizedTask, TaskStatus } from "@/types/domain";

interface AsanaTaskShape {
  gid: string;
  name: string;
  assignee?: { name: string } | null;
  completed: boolean;
  due_on?: string | null;
  modified_at: string;
  memberships?: Array<{ project: { name: string } }>;
  tags?: Array<{ name: string }>;
  custom_fields?: Array<{ name: string; display_value?: string | null }>;
}

function normalizeStatus(task: AsanaTaskShape): TaskStatus {
  if (task.completed) return "completed";
  const statusField = task.custom_fields?.find((field) => field.name.toLowerCase().includes("status"));
  const raw = statusField?.display_value?.toLowerCase();
  if (!raw) return "unknown";
  if (raw.includes("not")) return "not_started";
  if (raw.includes("progress") || raw.includes("doing")) return "in_progress";
  if (raw.includes("block")) return "blocked";
  return "unknown";
}

function normalizePriority(task: AsanaTaskShape) {
  const priorityField = task.custom_fields?.find((field) => field.name.toLowerCase().includes("priority"));
  return priorityField?.display_value ?? "medium";
}

export function normalizeTask(task: AsanaTaskShape): NormalizedTask {
  const status = normalizeStatus(task);
  const blockedByTag = task.tags?.some((tag) => tag.name.toLowerCase().includes("blocked")) ?? false;
  return {
    id: task.gid,
    title: task.name,
    assignee: task.assignee?.name ?? "Unassigned",
    status,
    priority: normalizePriority(task),
    dueDate: task.due_on ? new Date(task.due_on) : null,
    eta: null,
    project: task.memberships?.[0]?.project.name ?? "No Project",
    completed: task.completed,
    blocked: status === "blocked" || blockedByTag,
    tags: (task.tags ?? []).map((tag) => tag.name),
    lastUpdated: new Date(task.modified_at),
  };
}
