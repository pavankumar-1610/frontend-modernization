"use client";

import { useState, useEffect } from "react";
import { getRuns, getDownloadUrl, ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast-provider";
import { cn } from "@/lib/utils";
import type { PastRun } from "@/lib/types";

export function RunsHistory() {
  const { toast } = useToast();
  const [runs, setRuns] = useState<PastRun[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRuns = async () => {
    try {
      const data = await getRuns();
      setRuns(data);
    } catch {
      // Silently fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRuns();
  }, []);

  const handleDownload = async (runId: string) => {
    try {
      const data = await getDownloadUrl(runId);
      window.open(data.signed_url, "_blank");
    } catch (error) {
      toast(error instanceof ApiError ? error.message : "Failed to get download URL", "err");
    }
  };

  const formatDate = (timestamp?: { _seconds: number }) => {
    if (!timestamp?._seconds) return "";
    return new Date(timestamp._seconds * 1000).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-xl p-7 mt-7">
        <div className="flex items-center gap-2 font-bold text-base tracking-wide mb-5">
          <span className="w-2 h-2 rounded-full bg-muted-foreground inline-block" />
          Past Runs
        </div>
        <p className="text-sm text-muted-foreground font-mono">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-7 mt-7">
      <div className="flex items-center gap-2 font-bold text-base tracking-wide mb-5">
        <span className="w-2 h-2 rounded-full bg-muted-foreground inline-block" />
        Past Runs
      </div>

      {runs.length === 0 ? (
        <p className="text-sm text-muted-foreground font-mono">No runs yet.</p>
      ) : (
        <div>
          {runs.map((run) => (
            <div
              key={run.id}
              className="flex items-center justify-between py-3 border-b border-border last:border-b-0 text-sm"
            >
              <div>
                <div className="font-mono text-sm">
                  {run.filters_used?.keywords?.join(", ") || "—"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatDate(run.created_at)}
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs">
                  {run.after_score_filter ?? "—"} jobs
                </span>
                <span
                  className={cn(
                    "text-xs font-mono px-2 py-0.5 rounded",
                    run.status === "done" && "bg-green-900/50 text-success",
                    run.status === "running" && "bg-blue-900/50 text-accent-2",
                    run.status === "failed" && "bg-red-900/50 text-destructive"
                  )}
                >
                  {run.status}
                </span>
                {run.status === "done" && (
                  <button
                    onClick={() => handleDownload(run.run_id)}
                    className="border border-border-2 text-foreground px-2.5 py-1 text-xs rounded hover:border-primary hover:text-accent-2 transition-colors"
                  >
                    Download
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Export a refresh function for use by parent components
export function useRunsHistoryRefresh() {
  const [refreshKey, setRefreshKey] = useState(0);
  return {
    refreshKey,
    refresh: () => setRefreshKey((k) => k + 1),
  };
}
