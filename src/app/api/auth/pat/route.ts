import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { encryptSecret } from "@/lib/security";
import { AsanaClient } from "@/lib/asana/client";

const schema = z.object({
  pat: z.string().min(10),
  workspaceGid: z.string().optional(),
});

export async function GET() {
  const config = await db.integrationConfig.findFirst({
    select: { patValid: true, workspaceGid: true, updatedAt: true },
  });

  return NextResponse.json({
    ok: true,
    data: {
      connected: config?.patValid ?? false,
      workspaceGid: config?.workspaceGid ?? null,
      updatedAt: config?.updatedAt?.toISOString() ?? null,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    const client = new AsanaClient(body.pat);
    await client.getMe();

    const patCipherText = encryptSecret(body.pat, process.env.APP_SECRET || "");
    const existing = await db.integrationConfig.findFirst();

    const config = existing
      ? await db.integrationConfig.update({
          where: { id: existing.id },
          data: { patCipherText, patValid: true, workspaceGid: body.workspaceGid ?? existing.workspaceGid },
        })
      : await db.integrationConfig.create({
          data: { patCipherText, patValid: true, workspaceGid: body.workspaceGid },
        });

    return NextResponse.json({ ok: true, data: { id: config.id, patValid: config.patValid } });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Invalid PAT" },
      { status: 400 },
    );
  }
}
