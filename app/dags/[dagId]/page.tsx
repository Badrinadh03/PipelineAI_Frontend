"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import RunTimeline from "@/components/RunTimeline";
import TaskInstancesPanel from "@/components/TaskInstancesPanel";
import AnalysisPanel from "@/components/AnalysisPanel";
import { fetchDagRuns, fetchTaskInstances } from "@/lib/api";
import { ArrowLeft, GitBranch, ListTodo, Bot } from "lucide-react";

type TabKey = "runs" | "tasks" | "analysis";

interface DagRun {
  dag_run_id: string;
  state: string;
  start_date: string;
  end_date?: string;
  run_type: string;
}

interface TaskInstance {
  task_id: string;
  state: string;
  start_date?: string;
  end_date?: string;
  duration?: number;
  try_number?: number;
}

export default function DagDetailPage() {
  const params = useParams();
  const dagId = decodeURIComponent(params.dagId as string);

  const [runs, setRuns] = useState<DagRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<TaskInstance[]>([]);
  const [loadingRuns, setLoadingRuns] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("runs");

  useEffect(() => {
    (async () => {
      setLoadingRuns(true);
      try {
        const data = await fetchDagRuns(dagId);
        const r = data.dag_runs || [];
        setRuns(r);
        const firstFailed = r.find((x: DagRun) => x.state === "failed");
        if (firstFailed) setSelectedRunId(firstFailed.dag_run_id);
        else if (r.length) setSelectedRunId(r[0].dag_run_id);
      } catch { /* silently show empty */ }
      finally { setLoadingRuns(false); }
    })();
  }, [dagId]);

  useEffect(() => {
    if (!selectedRunId) return;
    (async () => {
      setLoadingTasks(true);
      try {
        const data = await fetchTaskInstances(dagId, selectedRunId);
        setTasks(data.task_instances || []);
      } catch { setTasks([]); }
      finally { setLoadingTasks(false); }
    })();
  }, [dagId, selectedRunId]);

  const selectedRun = runs.find((r) => r.dag_run_id === selectedRunId);
  const hasFailed = selectedRun?.state === "failed";

  const tabs: { key: TabKey; icon: typeof GitBranch; label: string }[] = [
    { key: "runs", icon: GitBranch, label: "Runs" },
    { key: "tasks", icon: ListTodo, label: "Tasks" },
    { key: "analysis", icon: Bot, label: "AI Analysis" },
  ];

  return (
    <div className="flex min-h-screen bg-bg-base">
      <Sidebar />
      <main className="ml-56 flex-1 min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-bg-base/80 backdrop-blur-sm border-b border-bg-border px-8 py-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-text-muted hover:text-text-primary text-xs font-mono mb-2 transition-colors w-fit"
          >
            <ArrowLeft size={11} /> Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-text-primary text-lg font-mono font-semibold">{dagId}</h1>
            {hasFailed && (
              <span className="px-2 py-0.5 bg-accent-red/10 border border-accent-red/30 text-accent-red text-[10px] font-mono rounded uppercase tracking-wider">
                Failed
              </span>
            )}
          </div>
        </header>

        <div className="flex gap-0 h-[calc(100vh-73px)]">
          {/* Left: run list */}
          <div className="w-72 flex-shrink-0 border-r border-bg-border overflow-y-auto px-4 py-5">
            <p className="text-text-muted text-[10px] font-mono uppercase tracking-widest mb-3">Recent runs</p>
            {loadingRuns ? (
              <div className="space-y-2">
                {[...Array(6)].map((_, i) => <div key={i} className="h-14 shimmer rounded-lg" />)}
              </div>
            ) : (
              <RunTimeline
                runs={runs}
                selectedRunId={selectedRunId}
                onSelect={(id) => { setSelectedRunId(id); setActiveTab("tasks"); }}
              />
            )}
          </div>

          {/* Right: tab content */}
          <div className="flex-1 overflow-y-auto">
            {/* Tabs */}
            <div className="border-b border-bg-border px-6 flex items-center gap-1 bg-bg-surface/50">
              {tabs.map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2 px-4 py-3.5 text-xs font-mono border-b-2 transition-all ${
                    activeTab === key
                      ? "border-accent-cyan text-accent-cyan"
                      : "border-transparent text-text-muted hover:text-text-secondary"
                  }`}
                >
                  <Icon size={12} />
                  {label}
                  {key === "analysis" && hasFailed && (
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-red" />
                  )}
                </button>
              ))}
            </div>

            <div className="px-6 py-5 space-y-4 animate-fade-in">
              {activeTab === "runs" && (
                <div>
                  <p className="text-text-muted text-xs font-mono mb-4">
                    Select a run from the left panel to inspect its tasks.
                  </p>
                  {selectedRun && (
                    <div className="bg-bg-surface border border-bg-border rounded-xl p-5 font-mono text-xs space-y-2">
                      <p><span className="text-text-muted">Run ID:</span> <span className="text-text-primary">{selectedRun.dag_run_id}</span></p>
                      <p><span className="text-text-muted">State:</span> <span className={selectedRun.state === "failed" ? "text-accent-red" : "text-accent-green"}>{selectedRun.state}</span></p>
                      <p><span className="text-text-muted">Type:</span> <span className="text-text-secondary">{selectedRun.run_type}</span></p>
                      <p><span className="text-text-muted">Started:</span> <span className="text-text-secondary">{selectedRun.start_date ? new Date(selectedRun.start_date).toLocaleString() : "—"}</span></p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "tasks" && (
                <div>
                  {selectedRunId ? (
                    loadingTasks ? (
                      <div className="space-y-2">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-12 shimmer rounded-lg" />)}
                      </div>
                    ) : (
                      <TaskInstancesPanel dagId={dagId} dagRunId={selectedRunId} tasks={tasks} />
                    )
                  ) : (
                    <p className="text-text-muted text-sm font-mono">Select a run first.</p>
                  )}
                </div>
              )}

              {activeTab === "analysis" && (
                <div>
                  {selectedRunId ? (
                    <AnalysisPanel dagId={dagId} dagRunId={selectedRunId} />
                  ) : (
                    <p className="text-text-muted text-sm font-mono">Select a run first.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
