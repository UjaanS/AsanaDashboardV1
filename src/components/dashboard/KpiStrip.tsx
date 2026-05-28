import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, CircleSlash, Clock8, Siren } from "lucide-react";

interface KpiStripProps {
  completedToday: number;
  overdue: number;
  blockers: number;
  riskyProjects: number;
  dueThisWeek: number;
}

const items = [
  { key: "completedToday", label: "Completed Today", tone: "text-emerald-300", glow: "from-emerald-500/20 to-emerald-400/5", Icon: CheckCircle2 },
  { key: "overdue", label: "Overdue", tone: "text-rose-300", glow: "from-rose-500/20 to-rose-400/5", Icon: AlertTriangle },
  { key: "blockers", label: "Blockers", tone: "text-amber-300", glow: "from-amber-500/20 to-amber-400/5", Icon: CircleSlash },
  { key: "riskyProjects", label: "High Risk Projects", tone: "text-orange-300", glow: "from-orange-500/20 to-orange-400/5", Icon: Siren },
  { key: "dueThisWeek", label: "Due This Week", tone: "text-sky-300", glow: "from-sky-500/20 to-sky-400/5", Icon: Clock8 },
] as const;

function trendText(value: number) {
  if (value === 0) return "No change";
  if (value > 0) return `+${value} vs yesterday`;
  return `${value} vs yesterday`;
}

export function KpiStrip({ completedToday, overdue, blockers, riskyProjects, dueThisWeek }: KpiStripProps) {
  const values = { completedToday, overdue, blockers, riskyProjects, dueThisWeek };

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item, index) => {
        const value = values[item.key];
        const Icon = item.Icon;
        return (
          <motion.div
            key={item.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            whileHover={{ y: -3 }}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${item.glow} p-4 shadow-[0_14px_40px_rgba(2,6,23,0.5)]`}
          >
            <div className="absolute inset-0 bg-slate-900/75" />
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.15em] text-slate-400">{item.label}</span>
                <Icon className={`h-4 w-4 ${item.tone}`} />
              </div>
              <div className="text-3xl font-semibold leading-none text-slate-100">{value}</div>
              <p className="mt-2 text-xs text-slate-400">{trendText(value)}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
