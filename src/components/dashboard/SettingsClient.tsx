"use client";

import Link from "next/link";
import { useState } from "react";

type ConnectionState = {
  connected: boolean;
  workspaceGid: string | null;
  updatedAt: string | null;
};

export function SettingsClient({ initialStatus }: { initialStatus: ConnectionState }) {
  const [pat, setPat] = useState("");
  const [workspaceGid, setWorkspaceGid] = useState(initialStatus.workspaceGid ?? "");
  const [status, setStatus] = useState<ConnectionState>(initialStatus);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function refreshStatus() {
    const response = await fetch("/api/auth/pat");
    const json = await response.json();
    if (json?.ok) {
      setStatus(json.data);
      if (json.data.workspaceGid) {
        setWorkspaceGid(json.data.workspaceGid);
      }
    }
  }

  async function savePat(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsSaving(true);

    try {
      const response = await fetch("/api/auth/pat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pat,
          workspaceGid: workspaceGid.trim() || undefined,
        }),
      });
      const json = await response.json();

      if (!response.ok || !json?.ok) {
        throw new Error(json?.error || "Could not validate PAT");
      }

      setPat("");
      setMessage("Asana connected successfully.");
      await refreshStatus();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Connection failed");
    } finally {
      setIsSaving(false);
    }
  }

  async function runSync() {
    setMessage(null);
    setIsSyncing(true);

    try {
      const response = await fetch("/api/sync", { method: "POST" });
      const json = await response.json();
      if (!response.ok || !json?.ok) {
        throw new Error(json?.error || "Sync failed");
      }

      setMessage("Sync completed. Return to dashboard to view latest data.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sync failed");
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Asana Settings</h1>
          <p className="text-sm text-slate-400">Connect your PAT and run sync from UI.</p>
        </div>
        <Link href="/" className="rounded-md border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800">
          Back to Dashboard
        </Link>
      </header>

      <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Connection Status</h2>
        <p className="text-sm text-slate-200">PAT connected: {status.connected ? "Yes" : "No"}</p>
        <p className="text-sm text-slate-400">Workspace GID: {status.workspaceGid ?? "Not set"}</p>
        <p className="text-sm text-slate-400">
          Last updated: {status.updatedAt ? new Date(status.updatedAt).toLocaleString() : "Never"}
        </p>
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Connect Asana</h2>
        <form onSubmit={savePat} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm text-slate-300" htmlFor="pat">
              Personal Access Token
            </label>
            <input
              id="pat"
              type="password"
              required
              value={pat}
              onChange={(event) => setPat(event.target.value)}
              placeholder="Paste Asana PAT"
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300" htmlFor="workspace">
              Workspace GID (optional)
            </label>
            <input
              id="workspace"
              value={workspaceGid}
              onChange={(event) => setWorkspaceGid(event.target.value)}
              placeholder="If empty, first workspace is used"
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-60"
          >
            {isSaving ? "Connecting..." : "Save & Validate PAT"}
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Sync Data</h2>
        <button
          onClick={runSync}
          disabled={!status.connected || isSyncing}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60"
        >
          {isSyncing ? "Syncing..." : "Run Sync Now"}
        </button>
        {!status.connected ? <p className="mt-2 text-sm text-amber-300">Connect a valid PAT first.</p> : null}
      </section>

      {message ? <p className="rounded border border-slate-700 bg-slate-900 p-3 text-sm text-slate-200">{message}</p> : null}
    </main>
  );
}
