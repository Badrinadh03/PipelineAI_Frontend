"use client";
import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { ChevronDown, ChevronRight } from "lucide-react";

interface DagRun {
  dag_run_id: string;
  state: string;
  start_date: string;
  end_date?: string;
  run_type: string;
}

interface Props {
  runs: DagRun[];
  selectedRunId: string | null;
  onSelect: (runId: string) => void;
}

function formatDuration(start?: string, end?: string): string {
  if (!start) return "—";
  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : Date.now();
  const diff = Math.round((e - s) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ${diff % 60}s`;
  return `${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m`;
}

function formatDate(d?: string): string {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RunTimeline({ runs, selectedRunId, onSelect }: Props) {
  if (!runs.length) {
    return <p className="text-text-muted text-sm font-mono py-6 text-center">No runs found.</p>;
  }

  return (
    <div className="space-y-1.5">
      {runs.map((run, idx) => {
        const isSelected = run.dag_run_id === selectedRunId;
        const shortId = run.dag_run_id.replace("scheduled__", "").replace("manual__", "");

        return (
          <button
            key={run.dag_run_id}
            onClick={() => onSelect(run.dag_run_id)}
            className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-150 ${
              isSelected
                ? "bg-accent-cyan/5 border-accent-cyan/30"
                : "bg-bg-elevated border-bg-border hover:border-bg-border/80 hover:bg-bg-elevated/80"
            }`}
          >
            {/* Index */}
            <span className="text-text-muted text-[10px] font-mono w-5 text-right flex-shrink-0">
              {runs.length - idx}
            </span>

            <StatusBadge status={run.state} />

            <div className="flex-1 min-w-0">
              <p className="text-text-secondary text-xs font-mono truncate">{shortId}</p>
              <p className="text-text-muted text-[10px] mt-0.5">{formatDate(run.start_date)}</p>
            </div>

            <div className="text-right flex-shrink-0">
              <p className="text-text-muted text-[10px] font-mono">{formatDuration(run.start_date, run.end_date)}</p>
              <p className="text-text-muted text-[10px] capitalize">{run.run_type}</p>
            </div>

            {isSelected ? (
              <ChevronDown size={13} className="text-accent-cyan flex-shrink-0" />
            ) : (
              <ChevronRight size={13} className="text-text-muted flex-shrink-0" />
            )}
          </button>
        );
      })}
    </div>
  );
}
