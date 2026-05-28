"use client";

import { getDownloadUrl, ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast-provider";
import type { RunStatus } from "@/lib/types";

interface ResultSectionProps {
  run: RunStatus;
}

export function ResultSection({ run }: ResultSectionProps) {
  const { toast } = useToast();

  const handleDownload = async () => {
    try {
      const data = await getDownloadUrl(run.run_id);
      window.open(data.signed_url, "_blank");
    } catch (error) {
      toast(error instanceof ApiError ? error.message : "Failed to get download URL", "err");
    }
  };

  return (
    <div className="mb-5">
      {/* Stats */}
      <div className="flex gap-4 mb-5 flex-wrap">
        <div className="bg-card border border-border rounded-lg p-3 flex-1 min-w-[100px]">
          <div className="text-2xl font-extrabold text-accent-2">
            {run.total_raw_jobs ?? "—"}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wide">
            Raw Jobs
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-3 flex-1 min-w-[100px]">
          <div className="text-2xl font-extrabold text-accent-2">
            {run.after_dedup ?? "—"}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wide">
            After Dedup
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-3 flex-1 min-w-[100px]">
          <div className="text-2xl font-extrabold text-accent-2">
            {run.after_score_filter ?? "—"}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wide">
            Passed Scoring
          </div>
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={handleDownload}
        className="inline-flex items-center gap-2 bg-success text-black px-6 py-3 rounded-lg font-bold text-sm hover:bg-green-400 transition-all hover:-translate-y-0.5"
      >
        Download Excel
      </button>
    </div>
  );
}
