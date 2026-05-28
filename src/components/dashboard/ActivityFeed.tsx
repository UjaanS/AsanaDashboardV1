import { motion } from "framer-motion";
import { CheckCircle2, GitBranch, ShieldAlert, TimerReset } from "lucide-react";

interface Activity {
  id: string;
  type: string;
  title: string;
  createdAt: string;
}

function activityIcon(type: string) {
  const normalized = type.toLowerCase();
  if (normalized.includes("completed")) return CheckCircle2;
  if (normalized.includes("blocked")) return ShieldAlert;
  if (normalized.includes("assign") || normalized.includes("updated")) return GitBranch;
  return TimerReset;
}

export function ActivityFeed({ items }: { items: Activity[] }) {
  if (!items.length) {
    return <p className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">No recent activity yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item, index) => {
        const Icon = activityIcon(item.type);
        return (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-3"
          >
            <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-200">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-[0.15em] text-slate-500">{item.type}</p>
              <p className="truncate text-sm text-slate-200">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
