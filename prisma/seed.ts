import { db } from "@/lib/db";

async function main() {
  const user = await db.user.upsert({
    where: { asanaGid: "user_1" },
    update: {},
    create: { asanaGid: "user_1", name: "Alex Founder", email: "alex@example.com" },
  });

  const project = await db.project.upsert({
    where: { asanaGid: "proj_1" },
    update: {},
    create: { asanaGid: "proj_1", name: "Q3 Revenue Engine" },
  });

  await db.task.upsert({
    where: { asanaGid: "task_1" },
    update: {},
    create: {
      asanaGid: "task_1",
      title: "Finalize GTM budget",
      status: "in_progress",
      priority: "high",
      dueDate: new Date(Date.now() - 86400000),
      completed: false,
      blocked: true,
      tags: JSON.stringify(["finance", "blocked"]),
      lastUpdated: new Date(Date.now() - 5 * 86400000),
      assigneeId: user.id,
      projectId: project.id,
    },
  });

  await db.integrationConfig.upsert({
    where: { id: "seed-config" },
    update: {},
    create: { id: "seed-config", patValid: false },
  });
}

main().finally(async () => {
  await db.$disconnect();
});
