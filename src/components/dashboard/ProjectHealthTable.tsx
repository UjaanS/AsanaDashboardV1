import { motion } from "framer-motion";

interface ProjectHealth {
  id: string;
  name: string;
  completionPct: number;
  overdueCount: number;
  blockerCount: number;
  riskScore: number;
  healthStatus: string;
  nextDeadline: string | null;
}

function healthStyles(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === "red" || normalized.includes("critical")) return "bg-rose-400";
  if (normalized === "yellow" || normalized.includes("risk")) return "bg-amber-400";
  return "bg-emerald-400";
}

export function ProjectHealthTable({ projects }: { projects: ProjectHealth[] }) {
  if (!projects.length) {
    return <p className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">No projects synced yet.</p>;
  }

  return (
    <div className="space-y-3">
      {projects.map((project, index) => (
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04 }}
          className="rounded-2xl border border-white/10 bg-slate-950/50 p-3.5"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-medium text-slate-100">{project.name}</p>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 px-2 py-0.5 text-xs text-slate-300">
              <span className={`h-2 w-2 rounded-full ${healthStyles(project.healthStatus)}`} />
              {project.healthStatus}
            </span>
          </div>
          <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.max(0, project.completionPct))}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
            <span>Progress {project.completionPct}%</span>
            <span>Overdue {project.overdueCount}</span>
            <span>At Risk {project.blockerCount}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
