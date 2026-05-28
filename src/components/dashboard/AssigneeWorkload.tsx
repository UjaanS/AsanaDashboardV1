import { motion } from "framer-motion";

interface Workload {
  name: string;
  active: number;
  overdue: number;
  blocked: number;
  stale: number;
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((value) => value.charAt(0).toUpperCase())
    .join("");
}

export function AssigneeWorkload({ workloads }: { workloads: Workload[] }) {
  if (!workloads.length) {
    return <p className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">No workload data yet.</p>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40">
      <div className="grid grid-cols-[1.6fr_repeat(4,minmax(0,1fr))] gap-2 border-b border-white/10 px-3 py-2 text-[11px] uppercase tracking-[0.15em] text-slate-500">
        <span>Person</span>
        <span>Active</span>
        <span>Overdue</span>
        <span>Blockers</span>
        <span>Stale</span>
      </div>
      <div className="divide-y divide-white/5">
        {workloads.map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.03 }}
            className="grid grid-cols-[1.6fr_repeat(4,minmax(0,1fr))] gap-2 px-3 py-2.5 text-sm hover:bg-slate-900/60"
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/70 to-sky-400/70 text-[11px] font-semibold text-white">
                {initials(item.name)}
              </span>
              <span className="truncate text-slate-200">{item.name}</span>
            </div>
            <span className="text-slate-200">{item.active}</span>
            <span className="text-rose-200">{item.overdue}</span>
            <span className="text-amber-200">{item.blocked}</span>
            <span className="text-slate-300">{item.stale}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
