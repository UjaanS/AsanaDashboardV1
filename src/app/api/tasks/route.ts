import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serializeTask } from "@/lib/api/serializers";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const assignee = searchParams.get("assignee");
  const project = searchParams.get("project");
  const overdue = searchParams.get("overdue");
  const blocked = searchParams.get("blocked");

  const tasks = await db.task.findMany({
    include: { assignee: true, project: true },
    orderBy: { lastUpdated: "desc" },
  });

  let data = tasks.map(serializeTask);

  if (assignee) data = data.filter((task) => task.assignee === assignee);
  if (project) data = data.filter((task) => task.project === project);
  if (overdue === "true") data = data.filter((task) => task.dueDate && new Date(task.dueDate) < new Date());
  if (blocked === "true") data = data.filter((task) => task.blocked);

  return NextResponse.json({ ok: true, data });
}
