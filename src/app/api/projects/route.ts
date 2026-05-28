import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeProjectHealth } from "@/lib/insights/projectHealth";

export async function GET() {
  const projects = await db.project.findMany({
    include: { tasks: true },
    orderBy: { name: "asc" },
  });

  const data = await Promise.all(
    projects.map(async (project) => {
      const total = project.tasks.length;
      const completed = project.tasks.filter((task) => task.completed).length;
      const overdue = project.tasks.filter((task) => task.dueDate && task.dueDate < new Date() && !task.completed).length;
      const blockers = project.tasks.filter((task) => task.blocked && !task.completed).length;
      const nextDeadline = project.tasks
        .filter((task) => task.dueDate && !task.completed)
        .sort((a, b) => (a.dueDate?.getTime() ?? Number.MAX_SAFE_INTEGER) - (b.dueDate?.getTime() ?? Number.MAX_SAFE_INTEGER))[0]
        ?.dueDate;

      const completionPct = total === 0 ? 0 : Number(((completed / total) * 100).toFixed(1));
      const health = computeProjectHealth({ completionPct, overdueCount: overdue, blockerCount: blockers, totalCount: total });

      await db.projectHealthSnapshot.create({
        data: {
          projectId: project.id,
          completionPct,
          overdueCount: overdue,
          blockerCount: blockers,
          riskScore: health.riskScore,
          healthStatus: health.status,
        },
      });

      return {
        id: project.id,
        name: project.name,
        completionPct,
        overdueCount: overdue,
        blockerCount: blockers,
        riskScore: health.riskScore,
        healthStatus: health.status,
        nextDeadline: nextDeadline?.toISOString() ?? null,
      };
    }),
  );

  return NextResponse.json({ ok: true, data });
}
