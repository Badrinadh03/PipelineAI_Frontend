"use client";
import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { fetchTaskLog } from "@/lib/api";
import { Terminal, ChevronDown, ChevronRight, Loader2 } from "lucide-react";

interface TaskInstance {
  task_id: string;
  state: string;
  start_date?: string;
  end_date?: string;
  duration?: number;
  try_number?: number;
}

interface Props {
  dagId: string;
  dagRunId: string;
  tasks: TaskInstance[];
}

function colorizeLog(log: string): string {
  return log
    .replace(/(ERROR|CRITICAL|Traceback|Exception|Error)/g, '<span class="log-error">$1</span>')
    .replace(/(WARNING|WARN)/g, '<span class="log-warn">$1</span>')
    .replace(/(INFO)/g, '<span class="log-info">$1</span>');
}

export default function TaskInstancesPanel({ dagId, dagRunId, tasks }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [logs, setLogs] = useState<Record<string, string>>({});
  const [loadingLog, setLoadingLog] = useState<string | null>(null);

  async function toggleTask(taskId: string) {
    if (expanded === taskId) {
      setExpanded(null);
      return;
    }
    setExpanded(taskId);
    if (!logs[taskId]) {
      setLoadingLog(taskId);
      try {
        const data = await fetchTaskLog(dagId, dagRunId, taskId);
        setLogs((p) => ({ ...p, [taskId]: data.log || "No log available." }));
      } catch {
        setLogs((p) => ({ ...p, [taskId]: "Failed to load log." }));
      } finally {
        setLoadingLog(null);
      }
    }
  }

  if (!tasks.length) {
    return <p className="text-text-muted text-sm font-mono text-center py-6">No task instances found.</p>;
  }

  return (
    <div className="space-y-1.5">
      {tasks.map((task) => {
        const isOpen = expanded === task.task_id;
        const isFailed = task.state === "failed" || task.state === "upstream_failed";

        return (
          <div
            key={task.task_id}
            className={`rounded-lg border overflow-hidden transition-all ${
              isFailed ? "border-accent-red/25" : "border-bg-border"
            }`}
          >
            <button
              onClick={() => toggleTask(task.task_id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                isFailed ? "bg-accent-red/5 hover:bg-accent-red/8" : "bg-bg-elevated hover:bg-bg-elevated/80"
              }`}
            >
              <StatusBadge status={task.state} />
              <span className="flex-1 text-text-primary text-sm font-mono truncate">{task.task_id}</span>
              {task.duration != null && (
                <span className="text-text-muted text-[10px] font-mono hidden sm:block">
                  {task.duration.toFixed(1)}s
                </span>
              )}
              {task.try_number != null && task.try_number > 1 && (
                <span className="text-accent-amber text-[10px] font-mono">try #{task.try_number}</span>
              )}
              {isOpen ? (
                <ChevronDown size={13} className="text-text-muted flex-shrink-0" />
              ) : (
                <ChevronRight size={13} className="text-text-muted flex-shrink-0" />
              )}
            </button>

            {isOpen && (
              <div className="border-t border-bg-border bg-bg-base">
                <div className="flex items-center gap-2 px-4 py-2 border-b border-bg-border">
                  <Terminal size={11} className="text-text-muted" />
                  <span className="text-text-muted text-[10px] font-mono uppercase tracking-wider">Task Log</span>
                </div>
                <div className="px-4 py-3 max-h-72 overflow-y-auto">
                  {loadingLog === task.task_id ? (
                    <div className="flex items-center gap-2 text-text-muted text-xs font-mono py-4">
                      <Loader2 size={12} className="animate-spin" /> Loading log...
                    </div>
                  ) : (
                    <pre
                      className="log-viewer"
                      dangerouslySetInnerHTML={{
                        __html: colorizeLog(logs[task.task_id] || ""),
                      }}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
