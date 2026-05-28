import { db } from "@/lib/db";
import { decryptSecret } from "@/lib/security";
import { AsanaClient } from "@/lib/asana/client";
import { normalizeTask } from "@/lib/normalization/taskNormalizer";

export async function runSync() {
  const start = Date.now();
  const syncRun = await db.syncRun.create({ data: { status: "running" } });

  try {
    const config = await db.integrationConfig.findFirst();
    if (!config?.patCipherText) {
      throw new Error("Asana PAT is not configured");
    }

    const pat = decryptSecret(config.patCipherText, process.env.APP_SECRET || "");
    const client = new AsanaClient(pat);
    const workspaceGid = config.workspaceGid || (await client.getWorkspaces()).data[0]?.gid;

    if (!workspaceGid) {
      throw new Error("No workspace available");
    }

    await db.integrationConfig.update({ where: { id: config.id }, data: { workspaceGid } });

    const [usersRes, projectsRes] = await Promise.all([
      client.getUsers(workspaceGid),
      client.getProjects(workspaceGid),
    ]);

    const tasksByProject = await Promise.all(
      projectsRes.data.map((project) => client.getTasksByProject(project.gid)),
    );
    const rawTasks = tasksByProject.flatMap((result) => result.data);
    const uniqueTaskMap = new Map(rawTasks.map((task) => [task.gid, task]));
    const tasksRes = { data: Array.from(uniqueTaskMap.values()) };

    for (const user of usersRes.data) {
      await db.user.upsert({
        where: { asanaGid: user.gid },
        update: { name: user.name, email: user.email ?? null },
        create: { asanaGid: user.gid, name: user.name, email: user.email ?? null },
      });
    }

    for (const project of projectsRes.data) {
      await db.project.upsert({
        where: { asanaGid: project.gid },
        update: { name: project.name, ownerName: project.owner?.name ?? null, dueDate: project.due_date ? new Date(project.due_date) : null },
        create: {
          asanaGid: project.gid,
          name: project.name,
          ownerName: project.owner?.name ?? null,
          dueDate: project.due_date ? new Date(project.due_date) : null,
        },
      });
    }

    for (const rawTask of tasksRes.data) {
      const normalized = normalizeTask(rawTask);
      const assignee = rawTask.assignee?.gid
        ? await db.user.findUnique({ where: { asanaGid: rawTask.assignee.gid } })
        : null;
      const projectGid = rawTask.memberships?.[0]?.project.gid;
      const project = projectGid ? await db.project.findUnique({ where: { asanaGid: projectGid } }) : null;

      const task = await db.task.upsert({
        where: { asanaGid: rawTask.gid },
        update: {
          title: normalized.title,
          status: normalized.status,
          priority: normalized.priority,
          dueDate: normalized.dueDate,
          eta: normalized.eta,
          completed: normalized.completed,
          blocked: normalized.blocked,
          tags: JSON.stringify(normalized.tags),
          lastUpdated: normalized.lastUpdated,
          assigneeId: assignee?.id,
          projectId: project?.id,
        },
        create: {
          asanaGid: rawTask.gid,
          title: normalized.title,
          status: normalized.status,
          priority: normalized.priority,
          dueDate: normalized.dueDate,
          eta: normalized.eta,
          completed: normalized.completed,
          blocked: normalized.blocked,
          tags: JSON.stringify(normalized.tags),
          lastUpdated: normalized.lastUpdated,
          assigneeId: assignee?.id,
          projectId: project?.id,
        },
      });

      await db.taskEvent.create({
        data: {
          taskId: task.id,
          type: task.completed ? "completed" : task.blocked ? "blocked" : "updated",
          payload: JSON.stringify({ title: task.title, updatedAt: task.lastUpdated.toISOString() }),
        },
      });
    }

    await db.syncRun.update({
      where: { id: syncRun.id },
      data: { status: "success", finishedAt: new Date(), durationMs: Date.now() - start },
    });

    return { ok: true };
  } catch (error) {
    await db.syncRun.update({
      where: { id: syncRun.id },
      data: {
        status: "failed",
        finishedAt: new Date(),
        durationMs: Date.now() - start,
        errorMessage: error instanceof Error ? error.message : "Unknown sync error",
      },
    });
    throw error;
  }
}
