import { calculateTaskRisk } from "@/lib/insights/etaRisk";
import { staleSeverity } from "@/lib/insights/staleDetection";
import { shouldEscalate } from "@/lib/insights/escalation";

export function serializeTask(task: {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: Date | null;
  eta: string | null;
  completed: boolean;
  blocked: boolean;
  tags: string;
  lastUpdated: Date;
  assignee?: { name: string } | null;
  project?: { name: string } | null;
}) {
  const risk = calculateTaskRisk(task);
  const stale = staleSeverity(task.lastUpdated);
  const overdueDays = task.dueDate ? Math.max(0, Math.floor((Date.now() - task.dueDate.getTime()) / (1000 * 60 * 60 * 24))) : 0;
  const staleDays = Math.floor((Date.now() - task.lastUpdated.getTime()) / (1000 * 60 * 60 * 24));

  return {
    id: task.id,
    title: task.title,
    assignee: task.assignee?.name ?? "Unassigned",
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    eta: task.eta,
    project: task.project?.name ?? "No Project",
    completed: task.completed,
    blocked: task.blocked,
    tags: JSON.parse(task.tags || "[]"),
    lastUpdated: task.lastUpdated,
    risk,
    stale,
    escalation: shouldEscalate({
      blockedDays: task.blocked ? staleDays : 0,
      overdueDays,
      priority: task.priority,
      staleDays,
    }),
  };
}
