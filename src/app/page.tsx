"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarClock,
  FolderKanban,
  Home,
  RefreshCcw,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Card } from "@/components/dashboard/Card";
import { KpiStrip } from "@/components/dashboard/KpiStrip";
import { TaskList } from "@/components/dashboard/TaskList";
import { AssigneeWorkload } from "@/components/dashboard/AssigneeWorkload";
import { ProjectHealthTable } from "@/components/dashboard/ProjectHealthTable";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

interface TaskDto {
  id: string;
  title: string;
  assignee: string;
  status: string;
  priority: string;
  dueDate: string | null;
  project: string;
  blocked: boolean;
  stale: string;
  risk: { severity: string; score: number; reasons: string[] };
  escalation: boolean;
}

interface ProjectDto {
  id: string;
  name: string;
  completionPct: number;
  overdueCount: number;
  blockerCount: number;
  riskScore: number;
  healthStatus: string;
  nextDeadline: string | null;
}

interface SummaryDto {
  completedToday: number;
  overdue: number;
  newBlockers: number;
  highRiskProjects: number;
  recentActivity: Array<{ id: string; type: string; title: string; createdAt: string }>;
}

interface UserWorkload {
  name: string;
  active: number;
  overdue: number;
  blocked: number;
  stale: number;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-28 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="h-80 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60 xl:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60 xl:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
      </div>
    </div>
  );
}

type SidebarItem = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  active?: boolean;
  href?: "/" | "/settings";
};

const sidebarItems: SidebarItem[] = [
  { label: "Overview", icon: Home, active: true },
  { label: "Tasks at Risk", icon: AlertTriangle },
  { label: "Projects", icon: FolderKanban },
  { label: "Workload", icon: Users },
  { label: "Activity Feed", icon: Activity },
  { label: "Reports", icon: BarChart3 },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function HomePage() {
  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [summary, setSummary] = useState<SummaryDto | null>(null);
  const [users, setUsers] = useState<UserWorkload[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const [tasksRes, projectsRes, summaryRes, usersRes] = await Promise.all([
        fetch("/api/tasks"),
        fetch("/api/projects"),
        fetch("/api/summary"),
        fetch("/api/users"),
      ]);
      setTasks((await tasksRes.json()).data ?? []);
      setProjects((await projectsRes.json()).data ?? []);
      setSummary((await summaryRes.json()).data ?? null);
      setUsers((await usersRes.json()).data ?? []);
      setIsLoading(false);
    }

    load().catch(() => setIsLoading(false));
  }, []);

  const riskTasks = useMemo(() => tasks.filter((task) => ["critical", "high", "medium"].includes(task.risk.severity)).slice(0, 6), [tasks]);
  const blockedTasks = useMemo(() => tasks.filter((task) => task.blocked).slice(0, 6), [tasks]);
  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.dueDate && new Date(task.dueDate) >= new Date())
        .sort((a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime())
        .slice(0, 6),
    [tasks],
  );

  const dueThisWeek = useMemo(() => {
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setDate(now.getDate() + 7);
    return tasks.filter((task) => task.dueDate && new Date(task.dueDate) <= weekEnd && new Date(task.dueDate) >= now && !task.blocked).length;
  }, [tasks]);

  const syncTimestamp = summary?.recentActivity?.[0]?.createdAt;

  return (
    <div className="min-h-screen text-slate-100">
      <aside className="fixed inset-y-4 left-4 hidden w-64 rounded-3xl border border-white/10 bg-slate-950/75 p-4 backdrop-blur-xl xl:flex xl:flex-col">
        <div className="mb-8">
          <p className="text-lg font-semibold tracking-tight">AsanaOps</p>
          <p className="text-xs text-slate-400">Executive Dashboard</p>
        </div>

        <nav className="space-y-1.5">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const className = `flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${item.active ? "bg-indigo-500/15 text-indigo-100" : "text-slate-300 hover:bg-white/5 hover:text-white"}`;
            if (item.href) {
              return (
                <Link key={item.label} href={item.href} className={className}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            }
            return (
              <button key={item.label} className={`${className} w-full text-left`} type="button">
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-slate-900/70 p-3 text-xs text-slate-400">
          <p className="mb-1">Last sync</p>
          <p className="text-sm text-slate-200">{syncTimestamp ? new Date(syncTimestamp).toLocaleTimeString() : "Not synced"}</p>
        </div>
      </aside>

      <main className="px-4 pb-6 pt-4 xl:ml-[18.5rem] xl:pr-6">
        <div className="glass-panel mb-4 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Good evening, Ujwal</h1>
              <p className="text-sm text-slate-400">Here is what requires your attention today.</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-slate-300">
                <RefreshCcw className="h-3.5 w-3.5 text-emerald-300" />
                Synced {syncTimestamp ? new Date(syncTimestamp).toLocaleTimeString() : "never"}
              </span>
              <Link href="/settings" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 hover:bg-slate-800/90">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </div>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <KpiStrip
              completedToday={summary?.completedToday ?? 0}
              overdue={summary?.overdue ?? 0}
              blockers={summary?.newBlockers ?? blockedTasks.length}
              riskyProjects={summary?.highRiskProjects ?? 0}
              dueThisWeek={dueThisWeek}
            />

            <div className="grid gap-4 xl:grid-cols-3">
              <div className="space-y-4 xl:col-span-2">
                <Card title="Tasks at Risk" action={<button className="text-xs text-slate-400 hover:text-slate-200">View all</button>}>
                  <TaskList tasks={riskTasks} />
                </Card>
                <Card title="Workload Overview" action={<button className="text-xs text-slate-400 hover:text-slate-200">View all</button>}>
                  <AssigneeWorkload workloads={users} />
                </Card>
              </div>

              <div className="space-y-4">
                <Card title="Project Health" action={<button className="text-xs text-slate-400 hover:text-slate-200">View all</button>}>
                  <ProjectHealthTable projects={projects} />
                </Card>
                <Card title="Recent Activity" action={<button className="text-xs text-slate-400 hover:text-slate-200">View all</button>}>
                  <ActivityFeed items={summary?.recentActivity ?? []} />
                </Card>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <Card title="Blocked Tasks" action={<ShieldAlert className="h-4 w-4 text-amber-300" />}>
                <TaskList tasks={blockedTasks} />
              </Card>
              <Card title="Upcoming Deadlines" action={<CalendarClock className="h-4 w-4 text-sky-300" />}>
                <TaskList tasks={upcomingTasks} />
              </Card>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
