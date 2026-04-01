type Status = "success" | "failed" | "running" | "queued" | "skipped" | "upstream_failed" | string;

const config: Record<string, { dot: string; text: string; label: string }> = {
  success:         { dot: "bg-accent-green",  text: "text-accent-green",  label: "success" },
  failed:          { dot: "bg-accent-red",    text: "text-accent-red",    label: "failed" },
  running:         { dot: "bg-accent-cyan status-dot-running", text: "text-accent-cyan", label: "running" },
  queued:          { dot: "bg-accent-amber",  text: "text-accent-amber",  label: "queued" },
  skipped:         { dot: "bg-text-muted",    text: "text-text-muted",    label: "skipped" },
  upstream_failed: { dot: "bg-accent-amber",  text: "text-accent-amber",  label: "upstream failed" },
};

export default function StatusBadge({ status }: { status: Status }) {
  const c = config[status] ?? { dot: "bg-text-muted", text: "text-text-secondary", label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.dot}`} />
      {c.label}
    </span>
  );
}
