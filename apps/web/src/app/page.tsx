import { Suspense } from "react";

type Health = {
  status: string;
  database: { ok: boolean; pgvector?: string | null; error?: string };
  providers_configured: Record<string, boolean>;
};

const API_URL = process.env.API_URL ?? "http://localhost:8000";

async function getHealth(): Promise<Health | null> {
  try {
    const res = await fetch(`${API_URL}/health`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as Health) : null;
  } catch {
    return null;
  }
}

function Row({ label, ok, detail }: { label: string; ok: boolean; detail?: string }) {
  return (
    <li className="flex items-center justify-between border-b border-zinc-200 py-3 dark:border-zinc-800">
      <span>{label}</span>
      <span className={ok ? "text-emerald-600" : "text-rose-600"}>
        {ok ? "✓" : "✗"} {detail}
      </span>
    </li>
  );
}

async function Status() {
  const health = await getHealth();

  return (
    <ul className="mt-2">
      <Row label="API" ok={!!health} detail={health ? "running" : `unreachable at ${API_URL}`} />
      {health && (
        <>
          <Row
            label="Database"
            ok={health.database.ok}
            detail={health.database.ok ? "connected" : health.database.error}
          />
          <Row
            label="pgvector"
            ok={!!health.database.pgvector}
            detail={health.database.pgvector ?? "not installed"}
          />
          {Object.entries(health.providers_configured).map(([name, ok]) => (
            <Row key={name} label={`${name} API key`} ok={ok} detail={ok ? "set" : "missing"} />
          ))}
        </>
      )}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Scopewright</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Turn client calls, screenshots and briefs into a scoped project.
      </p>

      <h2 className="mt-10 text-sm font-medium uppercase tracking-wide text-zinc-500">
        System status
      </h2>
      <Suspense fallback={<p className="mt-2 text-zinc-500">Checking…</p>}>
        <Status />
      </Suspense>
    </main>
  );
}
