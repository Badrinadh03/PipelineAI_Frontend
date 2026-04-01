"use client";
import { useState, useRef, useEffect } from "react";
import { streamAnalysis } from "@/lib/api";
import { Bot, Wrench, ChevronRight, Loader2, CheckCircle2, XCircle } from "lucide-react";

interface Props {
  dagId: string;
  dagRunId: string;
}

interface Event {
  type: string;
  content?: string;
  tool?: string;
  input?: Record<string, unknown>;
  preview?: string;
  error?: string;
  message?: string;
}

function renderMarkdown(text: string): string {
  return text
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 style="color:#a78bfa;font-size:0.8rem;font-weight:600;margin:1rem 0 0.4rem;font-family:monospace;">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#f0f0f2">$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/```[\w]*\n([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hup])(.+)$/gm, (m) => m.startsWith('<') ? m : `<p>${m}</p>`);
}

export default function AnalysisPanel({ dagId, dagRunId }: Props) {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [textChunks, setTextChunks] = useState<string[]>([]);
  const [toolEvents, setToolEvents] = useState<Event[]>([]);
  const [statusMessages, setStatusMessages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const stopRef = useRef<(() => void) | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [textChunks, toolEvents]);

  function start() {
    setStatus("running");
    setTextChunks([]);
    setToolEvents([]);
    setStatusMessages([]);
    setError("");

    const stop = streamAnalysis(
      dagId,
      dagRunId,
      (data) => {
        const d = data as Event;
        if (d.type === "text" && d.content) {
          setTextChunks((p) => [...p, d.content!]);
        } else if (d.type === "tool_call") {
          setToolEvents((p) => [...p, d]);
        } else if (d.type === "status" && d.message) {
          setStatusMessages((p) => [...p, d.message!]);
        }
      },
      () => setStatus("done"),
      (err) => { setError(err); setStatus("error"); }
    );
    stopRef.current = stop;
  }

  function cancel() {
    stopRef.current?.();
    setStatus("idle");
  }

  const fullText = textChunks.join("");

  return (
    <div className="bg-bg-surface border border-bg-border rounded-xl overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="px-5 py-4 border-b border-bg-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Bot size={16} className="text-accent-cyan" />
          <span className="text-sm font-semibold text-text-primary">AI Diagnosis</span>
          {status === "running" && (
            <span className="flex items-center gap-1.5 text-accent-cyan text-xs font-mono">
              <Loader2 size={11} className="animate-spin" /> Analyzing...
            </span>
          )}
          {status === "done" && (
            <span className="flex items-center gap-1.5 text-accent-green text-xs font-mono">
              <CheckCircle2 size={11} /> Complete
            </span>
          )}
          {status === "error" && (
            <span className="flex items-center gap-1.5 text-accent-red text-xs font-mono">
              <XCircle size={11} /> Error
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {status === "idle" || status === "done" || status === "error" ? (
            <button
              onClick={start}
              className="px-4 py-1.5 bg-accent-cyan/10 hover:bg-accent-cyan/20 border border-accent-cyan/30 hover:border-accent-cyan/60 text-accent-cyan text-xs font-mono rounded-md transition-all duration-150"
            >
              {status === "idle" ? "Run analysis" : "Re-analyze"}
            </button>
          ) : (
            <button
              onClick={cancel}
              className="px-4 py-1.5 bg-accent-red/10 hover:bg-accent-red/20 border border-accent-red/30 text-accent-red text-xs font-mono rounded-md transition-all"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Tool call feed */}
      {toolEvents.length > 0 && (
        <div className="px-5 py-3 border-b border-bg-border bg-bg-elevated/40 space-y-1.5">
          <p className="text-text-muted text-[10px] font-mono uppercase tracking-widest mb-2">Tool calls</p>
          {toolEvents.map((e, i) => (
            <div key={i} className="flex items-start gap-2 text-xs font-mono">
              <Wrench size={11} className="text-accent-purple mt-0.5 flex-shrink-0" />
              <span className="text-accent-purple">{e.tool}</span>
              {e.input && (
                <span className="text-text-muted truncate max-w-xs">
                  {Object.entries(e.input as Record<string,string>).map(([k,v]) => `${k}=${v}`).join(" ")}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Body */}
      <div className="px-5 py-5 min-h-[120px]">
        {status === "idle" && (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Bot size={28} className="text-text-muted mb-3" />
            <p className="text-text-secondary text-sm">Click &quot;Run analysis&quot; to let the AI investigate this failure.</p>
            <p className="text-text-muted text-xs mt-1 font-mono">It will read task logs, check run history, and diagnose the root cause.</p>
          </div>
        )}

        {status === "running" && textChunks.length === 0 && (
          <div className="space-y-2 py-4">
            {statusMessages.map((m, i) => (
              <p key={i} className="text-text-muted text-xs font-mono flex items-center gap-2">
                <ChevronRight size={11} className="text-accent-cyan" /> {m}
              </p>
            ))}
            <div className="h-3 w-3/4 shimmer rounded mt-4" />
            <div className="h-3 w-1/2 shimmer rounded" />
          </div>
        )}

        {fullText && (
          <div
            className="analysis-prose text-sm"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(fullText) }}
          />
        )}

        {status === "error" && (
          <p className="text-accent-red text-sm font-mono mt-2">Error: {error}</p>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
