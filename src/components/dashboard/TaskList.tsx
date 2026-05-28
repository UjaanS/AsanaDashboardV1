import { motion } from "framer-motion";
import { AlertOctagon, CalendarClock, ShieldAlert } from "lucide-react";

interface TaskLike {
  id: string;
  title: string;
  assignee: string;
  project: string;
  dueDate: string | Date | null;
  risk?: { severity: string; reasons: string[] };
  blocked?: boolean;
  escalation?: boolean;
}

function severityClasses(severity?: string) {
  const normalized = severity?.toLowerCase();
  if (normalized === "critical") return "bg-rose-500/20 text-rose-200 border-rose-400/30";
  if (normalized === "high") return "bg-orange-500/20 text-orange-200 border-orange-400/30";
  return "bg-amber-500/20 text-amber-200 border-amber-300/30";
}

export function TaskList({ tasks }: { tasks: TaskLike[] }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-6 text-center text-sm text-slate-400">
        No operational risks right now.
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {tasks.map((task, index) => (
        <motion.li
          key={task.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.03 }}
          className="group rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 transition-all duration-200 hover:border-white/20 hover:bg-slate-950/80"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-slate-100">{task.title}</p>
                {task.escalation ? <ShieldAlert className="h-3.5 w-3.5 text-rose-300" /> : null}
              </div>
              <p className="mt-1 text-xs text-slate-400">{task.assignee} - {task.project}</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 text-slate-400">
                <CalendarClock className="h-3.5 w-3.5" />
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
              </span>
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${severityClasses(task.risk?.severity)}`}>
                {task.risk?.severity ?? "Medium"}
              </span>
            </div>
          </div>
          {task.blocked ? (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-200">
              <AlertOctagon className="h-3 w-3" />
              Blocked
            </div>
          ) : null}
        </motion.li>
      ))}
    </ul>
  );
}
