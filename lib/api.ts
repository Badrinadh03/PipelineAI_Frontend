const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function readApiError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    const d = body?.detail;
    if (typeof d === "string") return d;
    if (d != null) return JSON.stringify(d);
  } catch {
    /* ignore */
  }
  return fallback;
}

export async function fetchDags() {
  const res = await fetch(`${API_URL}/api/dags`);
  if (!res.ok) throw new Error(await readApiError(res, "Failed to fetch DAGs"));
  return res.json();
}

export async function fetchDagRuns(dagId: string, limit = 10) {
  const res = await fetch(`${API_URL}/api/dags/${dagId}/runs?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch DAG runs");
  return res.json();
}

export async function fetchTaskInstances(dagId: string, dagRunId: string) {
  const res = await fetch(`${API_URL}/api/dags/${dagId}/runs/${encodeURIComponent(dagRunId)}/tasks`);
  if (!res.ok) throw new Error("Failed to fetch task instances");
  return res.json();
}

export async function fetchTaskLog(dagId: string, dagRunId: string, taskId: string) {
  const res = await fetch(
    `${API_URL}/api/dags/${dagId}/runs/${encodeURIComponent(dagRunId)}/tasks/${taskId}/log`
  );
  if (!res.ok) throw new Error("Failed to fetch task log");
  return res.json();
}

export async function fetchAlerts(limit = 50) {
  const res = await fetch(`${API_URL}/api/alerts?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch alerts");
  return res.json();
}

export async function fetchSettings() {
  const res = await fetch(`${API_URL}/api/settings`);
  if (!res.ok) throw new Error("Failed to fetch settings");
  return res.json();
}

export async function updateSettings(data: {
  slack_enabled: boolean;
  email_enabled: boolean;
  poll_interval_seconds: number;
}) {
  const res = await fetch(`${API_URL}/api/settings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update settings");
  return res.json();
}

export async function fetchHealth() {
  const res = await fetch(`${API_URL}/api/health`);
  if (!res.ok) return { status: "error", airflow_connected: false };
  return res.json();
}

export function streamAnalysis(
  dagId: string,
  dagRunId: string,
  onChunk: (data: Record<string, unknown>) => void,
  onDone: () => void,
  onError: (err: string) => void
): () => void {
  const url = `${API_URL}/api/analyze/${dagId}/${encodeURIComponent(dagRunId)}`;

  // Use fetch + ReadableStream for POST SSE
  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch(url, {
        method: "POST",
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        onError(`HTTP ${res.status}`);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const payload = JSON.parse(line.slice(6));
              onChunk(payload);
              if (payload.type === "done") onDone();
            } catch {}
          }
        }
      }
      onDone();
    } catch (e: unknown) {
      if (e instanceof Error && e.name !== "AbortError") {
        onError(e.message);
      }
    }
  })();

  return () => controller.abort();
}
