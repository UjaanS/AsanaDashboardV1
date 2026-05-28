import { NextResponse } from "next/server";
import { runSync } from "@/lib/asana/sync";

export async function POST() {
  try {
    await runSync();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Sync failed" }, { status: 500 });
  }
}
