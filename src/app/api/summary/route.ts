import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeProjectHealth } from "@/lib/insights/projectHealth";

export async function GET() {
  const [tasks, events, projects] = await Promise.all([
    db.task.findMany(),
    db.taskEvent.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    db.project.findMany({ include: { tasks: true } }),
  ]);

  const completedToday = tasks.filter(
    (task) => task.completed && task.lastUpdated.toDateString() === new Date().toDateString(),
  ).length;
  const overdue = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < new Date()).length;
  const newBlockers = events.filter((event) => event.type === "blocked" && Date.now() - event.createdAt.getTime() < 86_400_000).length;

  const highRiskProjects = projects.filter((project) => {
    const total = project.tasks.length;
    const completed = project.tasks.filter((task) => task.completed).length;
    const completionPct = total === 0 ? 0 : (completed / total) * 100;
    const overdueCount = project.tasks.filter((task) => task.dueDate && task.dueDate < new Date() && !task.completed).length;
    const blockerCount = project.tasks.filter((task) => task.blocked && !task.completed).length;
    return computeProjectHealth({ completionPct, overdueCount, blockerCount, totalCount: total }).status === "red";
  }).length;

  return NextResponse.json({
    ok: true,
    data: {
      completedToday,
      overdue,
      newBlockers,
      highRiskProjects,
      recentActivity: events.map((event) => {
        const payload = JSON.parse(event.payload);
        return { id: event.id, type: event.type, title: payload.title, createdAt: event.createdAt.toISOString() };
      }),
    },
  });
}
