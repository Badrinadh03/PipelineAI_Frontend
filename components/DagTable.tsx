"use client";
import Link from "next/link";
import StatusBadge from "./StatusBadge";
import { ChevronRight, RefreshCw } from "lucide-react";

interface Dag {
  dag_id: string;
  is_paused: boolean;
  is_active: boolean;
  last_parsed_time?: string;
  description?: string;
  tags?: { name: string }[];
}

interface Props {
  dags: Dag[];
  loading: boolean;
  onRefresh: () => void;
}

export default function DagTable({ dags, loading, onRefresh }: Props) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 shimmer rounded-lg" />
        ))}
      </div>
    );
  }

  if (!dags.length) {
    return (
      <div className="text-center py-16 text-text-muted font-mono text-sm">
        No DAGs found. Check your Airflow connection.
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-text-muted text-xs font-mono uppercase tracking-widest">
          {dags.length} DAG{dags.length !== 1 ? "s" : ""} loaded
        </p>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 text-text-muted hover:text-text-primary text-xs font-mono transition-colors"
        >
          <RefreshCw size={11} /> Refresh
        </button>
      </div>

      <div className="space-y-1.5">
        {dags.map((dag) => (
          <Link
            key={dag.dag_id}
            href={`/dags/${dag.dag_id}`}
            className="flex items-center gap-4 px-4 py-3.5 bg-bg-surface hover:bg-bg-elevated border border-bg-border hover:border-bg-border/80 rounded-lg transition-all duration-150 group"
          >
            {/* Status indicator */}
            <div className="flex-shrink-0">
              <StatusBadge status={dag.is_paused ? "skipped" : dag.is_active ? "running" : "queued"} />
            </div>

            {/* DAG ID */}
            <div className="flex-1 min-w-0">
              <p className="text-text-primary text-sm font-mono truncate group-hover:text-accent-cyan transition-colors">
                {dag.dag_id}
              </p>
              {dag.description && (
                <p className="text-text-muted text-xs truncate mt-0.5">{dag.description}</p>
              )}
            </div>

            {/* Tags */}
            {dag.tags && dag.tags.length > 0 && (
              <div className="hidden md:flex items-center gap-1 flex-shrink-0">
                {dag.tags.slice(0, 3).map((t) => (
                  <span
                    key={t.name}
                    className="px-2 py-0.5 bg-bg-elevated border border-bg-border rounded text-[10px] font-mono text-text-muted"
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            )}

            <ChevronRight size={14} className="text-text-muted group-hover:text-accent-cyan flex-shrink-0 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
