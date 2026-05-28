import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { staleSeverity } from "@/lib/insights/staleDetection";

export async function GET() {
  const users = await db.user.findMany({ include: { tasks: true }, orderBy: { name: "asc" } });

  const data = users.map((user) => {
    const activeTasks = user.tasks.filter((task) => !task.completed);
    return {
      name: user.name,
      active: activeTasks.length,
      overdue: activeTasks.filter((task) => task.dueDate && task.dueDate < new Date()).length,
      blocked: activeTasks.filter((task) => task.blocked).length,
      stale: activeTasks.filter((task) => staleSeverity(task.lastUpdated) !== "fresh").length,
      completion: user.tasks.length === 0 ? 0 : Number(((user.tasks.filter((task) => task.completed).length / user.tasks.length) * 100).toFixed(1)),
    };
  });

  return NextResponse.json({ ok: true, data });
}
