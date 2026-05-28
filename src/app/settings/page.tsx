import { db } from "@/lib/db";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export default async function SettingsPage() {
  const config = await db.integrationConfig.findFirst({
    select: { patValid: true, workspaceGid: true, updatedAt: true },
  });

  const initialStatus = {
    connected: config?.patValid ?? false,
    workspaceGid: config?.workspaceGid ?? null,
    updatedAt: config?.updatedAt?.toISOString() ?? null,
  };

  return <SettingsClient initialStatus={initialStatus} />;
}
