"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import DagTable from "@/components/DagTable";
import { fetchDags, fetchHealth } from "@/lib/api";
import { Activity, AlertTriangle, CheckCircle2, Wifi, WifiOff } from "lucide-react";

interface HealthStatus {
  status: string;
  airflow_connected: boolean;
}

export default function DashboardPage() {
  const [dags, setDags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [dagsResult, healthResult] = await Promise.allSettled([fetchDags(), fetchHealth()]);

      if (healthResult.status === "fulfilled") {
        setHealth(healthResult.value);
      } else {
        setHealth({ status: "error", airflow_connected: false });
      }

      if (dagsResult.status === "fulfilled") {
        setDags(dagsResult.value.dags || []);
        setError("");
      } else {
        setDags([]);
        const reason = dagsResult.reason;
        setError(reason instanceof Error ? reason.message : "Failed to fetch DAGs");
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const failedCount = dags.filter((d: { is_active: boolean }) => !d.is_active).length;
  const activeCount = dags.filter((d: { is_active: boolean; is_paused: boolean }) => d.is_active && !d.is_paused).length;

  return (
    <div className="flex min-h-screen bg-bg-base">
      <Sidebar />
      <main className="ml-56 flex-1 min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-bg-base/80 backdrop-blur-sm border-b border-bg-border px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-text-primary text-lg font-semibold">Pipeline Dashboard</h1>
            <p className="text-text-muted text-xs font-mono mt-0.5">
              Real-time Airflow monitoring · AI-powered diagnostics
            </p>
          </div>

          {/* Health indicator */}
          <div className="flex items-center gap-2">
            {health ? (
              health.airflow_connected ? (
                <span className="flex items-center gap-1.5 text-accent-green text-xs font-mono">
                  <Wifi size={12} /> Airflow connected
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-accent-red text-xs font-mono">
                  <WifiOff size={12} /> Airflow unreachable
                </span>
              )
            ) : null}
          </div>
        </header>

        <div className="px-8 py-6 space-y-6 animate-slide-up">
          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-bg-surface border border-bg-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={14} className="text-accent-cyan" />
                <span className="text-text-muted text-xs font-mono uppercase tracking-widest">Total DAGs</span>
              </div>
              <p className="text-text-primary text-3xl font-semibold font-mono">{dags.length}</p>
            </div>
            <div className="bg-bg-surface border border-bg-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={14} className="text-accent-green" />
                <span className="text-text-muted text-xs font-mono uppercase tracking-widest">Active</span>
              </div>
              <p className="text-accent-green text-3xl font-semibold font-mono">{activeCount}</p>
            </div>
            <div className="bg-bg-surface border border-bg-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={14} className="text-accent-amber" />
                <span className="text-text-muted text-xs font-mono uppercase tracking-widest">Paused / inactive</span>
              </div>
              <p className="text-accent-amber text-3xl font-semibold font-mono">{failedCount}</p>
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div className="bg-accent-red/10 border border-accent-red/30 rounded-lg px-4 py-3 text-accent-red text-sm font-mono whitespace-pre-wrap">
              {error}
              {!error.includes("Airflow") && !error.includes("localhost:8000") && (
                <span className="block mt-2 text-text-muted text-xs">
                  If the API is down, confirm the backend is running and NEXT_PUBLIC_API_URL matches it.
                </span>
              )}
            </div>
          )}

          {/* DAG list */}
          <div className="bg-bg-surface border border-bg-border rounded-xl p-6">
            <h2 className="text-text-primary text-sm font-semibold mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan inline-block" />
              All DAGs
            </h2>
            <DagTable dags={dags} loading={loading} onRefresh={load} />
          </div>
        </div>
      </main>
    </div>
  );
}
