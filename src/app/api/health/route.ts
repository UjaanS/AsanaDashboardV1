import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const latest = await db.syncRun.findFirst({ orderBy: { startedAt: "desc" } });

  if (!latest) {
    return NextResponse.json({ status: "degraded", lastSyncAt: null, message: "No sync has run yet" });
  }

  return NextResponse.json({
    status: latest.status === "success" ? "ok" : "degraded",
    lastSyncAt: latest.finishedAt?.toISOString() ?? null,
    message: latest.errorMessage ?? "Sync healthy",
  });
}
