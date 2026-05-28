"use client";

import { cn } from "@/lib/utils";
import { RUN_STEPS, type RunStep } from "@/lib/types";

interface StatusBarProps {
  runId: string;
  currentStep: RunStep | "running" | "failed";
}

const STEP_LABELS: Record<string, string> = {
  fetching: "Fetching jobs from APIs...",
  deduplicating: "Deduplicating results...",
  scoring: "Scoring jobs with AI...",
  exporting: "Building Excel + uploading...",
  done: "Done!",
  failed: "Run failed",
  running: "Starting...",
};

export function StatusBar({ runId, currentStep }: StatusBarProps) {
  const currentStepIndex = RUN_STEPS.indexOf(currentStep as RunStep);

  return (
    <div className="border border-border-2 rounded-lg p-5 mb-5 font-mono text-sm">
      <div className="flex items-center justify-between mb-3.5">
        <span className="text-base">
          {STEP_LABELS[currentStep] || currentStep}
        </span>
        <span className="text-xs text-muted-foreground">run/{runId}</span>
      </div>

      <div className="flex">
        {RUN_STEPS.map((step, index) => {
          const isActive = step === currentStep;
          const isDone = currentStepIndex > index;
          const isFailed = currentStep === "failed";

          return (
            <div
              key={step}
              className={cn(
                "flex-1 text-center text-xs py-1.5 border-t-2 transition-all duration-300",
                isActive && !isFailed && "text-accent-2 border-t-primary",
                isDone && "text-success border-t-success",
                isFailed && "text-destructive border-t-destructive",
                !isActive && !isDone && !isFailed && "text-muted-foreground border-t-border-2"
              )}
            >
              {step.charAt(0).toUpperCase() + step.slice(1)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
