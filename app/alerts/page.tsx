"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { fetchAlerts } from "@/lib/api";
import { BellRing, CheckCircle2, XCircle, RefreshCw } from "lucide-react";

interface Alert {
  id: string;
  dag_id: string;
  dag_run_id: string;
  analysis: string;
  detected_at: string;
  slack_sent: boolean;
  email_sent: boolean;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchAlerts();
      setAlerts(data.alerts || []);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="flex min-h-screen bg-bg-base">
      <Sidebar />
      <main className="ml-56 flex-1">
        <header className="sticky top-0 z-30 bg-bg-base/80 backdrop-blur-sm border-b border-bg-border px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-text-primary text-lg font-semibold">Alert History</h1>
            <p className="text-text-muted text-xs font-mono mt-0.5">Auto-detected failures with AI diagnoses</p>
          </div>
          <button
            onClick={load}
            className="flex items-center gap-1.5 text-text-muted hover:text-text-primary text-xs font-mono transition-colors"
          >
            <RefreshCw size={11} /> Refresh
          </button>
        </header>

        <div className="px-8 py-6 animate-slide-up">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-20 shimmer rounded-xl" />)}
            </div>
          ) : alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <BellRing size={32} className="text-text-muted mb-4" />
              <p className="text-text-secondary text-sm font-mono">No alerts yet.</p>
              <p className="text-text-muted text-xs mt-1">The poller will add entries here when failures are detected.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-bg-surface border border-bg-border rounded-xl overflow-hidden"
                >
                  <button
                    className="w-full flex items-start gap-4 px-5 py-4 text-left hover:bg-bg-elevated/40 transition-colors"
                    onClick={() => setExpanded(expanded === alert.id ? null : alert.id)}
                  >
                    <div className="w-2 h-2 rounded-full bg-accent-red mt-1.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-text-primary text-sm font-mono font-medium">{alert.dag_id}</p>
                      <p className="text-text-muted text-[11px] font-mono truncate mt-0.5">{alert.dag_run_id}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-text-muted text-[10px] font-mono">
                        {new Date(alert.detected_at).toLocaleString("en-US", {
                          month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                        })}
                      </span>
                      <div className="flex gap-1.5">
                        {alert.slack_sent ? (
                          <CheckCircle2 size={12} className="text-accent-green" title="Slack sent" />
                        ) : (
                          <XCircle size={12} className="text-text-muted" title="Slack not sent" />
                        )}
                        {alert.email_sent ? (
                          <CheckCircle2 size={12} className="text-accent-green" title="Email sent" />
                        ) : (
                          <XCircle size={12} className="text-text-muted" title="Email not sent" />
                        )}
                      </div>
                    </div>
                  </button>

                  {expanded === alert.id && (
                    <div className="border-t border-bg-border px-5 py-4 bg-bg-base/40">
                      <p className="text-text-muted text-[10px] font-mono uppercase tracking-widest mb-3">AI Diagnosis</p>
                      <pre className="text-text-secondary text-xs font-mono whitespace-pre-wrap leading-relaxed">
                        {alert.analysis || "No analysis available."}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
