"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { fetchSettings, updateSettings } from "@/lib/api";
import { Settings, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function SettingsPage() {
  const [form, setForm] = useState({
    slack_enabled: true,
    email_enabled: true,
    poll_interval_seconds: 60,
  });
  const [meta, setMeta] = useState({ slack_configured: false, email_configured: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const d = await fetchSettings();
        setForm({
          slack_enabled: d.slack_enabled,
          email_enabled: d.email_enabled,
          poll_interval_seconds: d.poll_interval_seconds,
        });
        setMeta({ slack_configured: d.slack_configured, email_configured: d.email_configured });
      } catch { /* ignore */ }
      finally { setLoading(false); }
    })();
  }, []);

  async function save() {
    setSaving(true);
    try {
      await updateSettings(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch { /* ignore */ }
    finally { setSaving(false); }
  }

  return (
    <div className="flex min-h-screen bg-bg-base">
      <Sidebar />
      <main className="ml-56 flex-1">
        <header className="sticky top-0 z-30 bg-bg-base/80 backdrop-blur-sm border-b border-bg-border px-8 py-4">
          <h1 className="text-text-primary text-lg font-semibold">Settings</h1>
          <p className="text-text-muted text-xs font-mono mt-0.5">Configure notifications and polling behavior</p>
        </header>

        <div className="px-8 py-6 max-w-xl space-y-5 animate-slide-up">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-20 shimmer rounded-xl" />)}
            </div>
          ) : (
            <>
              {/* Polling interval */}
              <div className="bg-bg-surface border border-bg-border rounded-xl p-5">
                <h2 className="text-text-primary text-sm font-semibold mb-1">Polling interval</h2>
                <p className="text-text-muted text-xs mb-4">How often the agent checks Airflow for new failures.</p>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={15}
                    max={3600}
                    value={form.poll_interval_seconds}
                    onChange={(e) => setForm((f) => ({ ...f, poll_interval_seconds: Number(e.target.value) }))}
                    className="w-28 bg-bg-elevated border border-bg-border rounded-md px-3 py-2 text-text-primary text-sm font-mono focus:outline-none focus:border-accent-cyan/60 transition-colors"
                  />
                  <span className="text-text-muted text-sm">seconds</span>
                </div>
              </div>

              {/* Slack */}
              <div className="bg-bg-surface border border-bg-border rounded-xl p-5">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h2 className="text-text-primary text-sm font-semibold">Slack alerts</h2>
                    <div className="flex items-center gap-1.5 mt-1">
                      {meta.slack_configured ? (
                        <span className="flex items-center gap-1 text-accent-green text-[11px] font-mono">
                          <CheckCircle2 size={11} /> Configured in .env
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-accent-amber text-[11px] font-mono">
                          <AlertCircle size={11} /> SLACK_BOT_TOKEN not set
                        </span>
                      )}
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={form.slack_enabled}
                      onChange={(e) => setForm((f) => ({ ...f, slack_enabled: e.target.checked }))}
                    />
                    <div className="w-9 h-5 bg-bg-elevated rounded-full peer peer-checked:bg-accent-cyan/60 border border-bg-border transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                  </label>
                </div>
              </div>

              {/* Email */}
              <div className="bg-bg-surface border border-bg-border rounded-xl p-5">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h2 className="text-text-primary text-sm font-semibold">Email alerts</h2>
                    <div className="flex items-center gap-1.5 mt-1">
                      {meta.email_configured ? (
                        <span className="flex items-center gap-1 text-accent-green text-[11px] font-mono">
                          <CheckCircle2 size={11} /> SMTP configured in .env
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-accent-amber text-[11px] font-mono">
                          <AlertCircle size={11} /> SMTP_USERNAME not set
                        </span>
                      )}
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={form.email_enabled}
                      onChange={(e) => setForm((f) => ({ ...f, email_enabled: e.target.checked }))}
                    />
                    <div className="w-9 h-5 bg-bg-elevated rounded-full peer peer-checked:bg-accent-cyan/60 border border-bg-border transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                  </label>
                </div>
              </div>

              <button
                onClick={save}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-accent-cyan/10 hover:bg-accent-cyan/20 border border-accent-cyan/30 hover:border-accent-cyan/60 text-accent-cyan text-sm font-mono rounded-lg transition-all duration-150 disabled:opacity-50"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : saved ? <CheckCircle2 size={14} /> : <Settings size={14} />}
                {saving ? "Saving..." : saved ? "Saved!" : "Save settings"}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
