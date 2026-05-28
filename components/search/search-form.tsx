"use client";

import { useState, useEffect } from "react";
import { TagInput } from "@/components/ui/tag-input";
import { PillGroup } from "@/components/ui/pill-group";
import { Collapsible } from "@/components/ui/collapsible-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast-provider";
import { triggerRun, getPresets, savePreset, deletePreset, ApiError } from "@/lib/api";
import {
  COUNTRIES,
  JOB_TYPES,
  WORK_MODES,
  AI_MODELS,
  POSTED_WITHIN_OPTIONS,
  type SearchFormState,
  type Preset,
  type RunPayload,
} from "@/lib/types";

interface SearchFormProps {
  onRunStart: (runId: string) => void;
  isRunning: boolean;
}

export function SearchForm({ onRunStart, isRunning }: SearchFormProps) {
  const { toast } = useToast();
  const [presets, setPresets] = useState<Preset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [isSavingPreset, setIsSavingPreset] = useState(false);

  const [form, setForm] = useState<SearchFormState>({
    keywords: [],
    countries: [],
    jobTypes: [],
    workModes: [],
    model: "flash",
    postedWithinDays: 7,
    minScore: 40,
    maxResults: 20,
  });

  useEffect(() => {
    loadPresets();
  }, []);

  const loadPresets = async () => {
    try {
      const data = await getPresets();
      setPresets(data);
    } catch {
      // Silently fail - presets are optional
    }
  };

  const handleRunSearch = async () => {
    if (form.keywords.length === 0) {
      toast("Add at least one keyword", "err");
      return;
    }
    if (form.countries.length === 0) {
      toast("Select at least one country", "err");
      return;
    }

    const payload: RunPayload = {
      keywords: form.keywords,
      countries: form.countries,
      model: form.model,
      job_types: form.jobTypes.length > 0 ? form.jobTypes : undefined,
      work_modes: form.workModes.length > 0 ? form.workModes : undefined,
      posted_within_days: form.postedWithinDays,
      min_score: form.minScore,
      max_results: form.maxResults,
    };

    try {
      const result = await triggerRun(payload);
      onRunStart(result.run_id);
    } catch (error) {
      toast(error instanceof ApiError ? error.message : "Failed to start search", "err");
    }
  };

  const handleSavePreset = async () => {
    if (!presetName.trim()) {
      toast("Enter a preset name", "err");
      return;
    }

    setIsSavingPreset(true);
    try {
      await savePreset({
        preset_name: presetName.trim(),
        keywords: form.keywords,
        countries: form.countries,
        job_types: form.jobTypes.length > 0 ? form.jobTypes : undefined,
        work_modes: form.workModes.length > 0 ? form.workModes : undefined,
        posted_within_days: form.postedWithinDays,
        min_score: form.minScore,
        max_results: form.maxResults,
      });
      toast("Preset saved", "ok");
      setPresetName("");
      loadPresets();
    } catch (error) {
      toast(error instanceof ApiError ? error.message : "Failed to save preset", "err");
    } finally {
      setIsSavingPreset(false);
    }
  };

  const handleLoadPreset = (preset: Preset) => {
    setForm({
      keywords: preset.keywords || [],
      countries: preset.countries || [],
      jobTypes: preset.job_types || [],
      workModes: preset.work_modes || [],
      model: form.model, // Keep current model
      postedWithinDays: preset.posted_within_days ?? 7,
      minScore: preset.min_score ?? 40,
      maxResults: preset.max_results ?? 20,
    });
    toast(`Loaded "${preset.preset_name}"`, "ok");
  };

  const handleDeletePreset = async (presetId: string) => {
    try {
      await deletePreset(presetId);
      toast("Deleted", "ok");
      loadPresets();
    } catch (error) {
      toast(error instanceof ApiError ? error.message : "Failed to delete preset", "err");
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-7 mb-5">
      <div className="flex items-center gap-2 font-bold text-base tracking-wide mb-5">
        <span className="w-2 h-2 rounded-full bg-primary inline-block" />
        New Search
      </div>

      {/* Keywords */}
      <div className="mb-4">
        <Label>Keywords</Label>
        <TagInput
          tags={form.keywords}
          onTagsChange={(keywords) => setForm({ ...form, keywords })}
          placeholder="type keyword, press Enter..."
          maxTags={5}
          hint="e.g. ML Engineer - LLM Engineer - AI Engineer"
        />
      </div>

      {/* Countries */}
      <div className="mb-4">
        <Label>Countries</Label>
        <PillGroup
          options={COUNTRIES}
          selected={form.countries}
          onSelectionChange={(countries) => setForm({ ...form, countries })}
        />
      </div>

      {/* Advanced Filters */}
      <Collapsible title="Advanced Filters" className="mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <Label>AI Model</Label>
            <select
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value as "flash" | "pro" })}
              className="w-full font-mono text-sm bg-background border border-border text-foreground rounded-md py-2 px-3 outline-none focus:border-primary transition-colors"
            >
              {AI_MODELS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Posted Within</Label>
            <select
              value={form.postedWithinDays}
              onChange={(e) => setForm({ ...form, postedWithinDays: parseInt(e.target.value) })}
              className="w-full font-mono text-sm bg-background border border-border text-foreground rounded-md py-2 px-3 outline-none focus:border-primary transition-colors"
            >
              {POSTED_WITHIN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Min Score Threshold</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={form.minScore}
              onChange={(e) => setForm({ ...form, minScore: parseInt(e.target.value) || 40 })}
            />
          </div>
          <div>
            <Label>Max Results / API / Keyword</Label>
            <Input
              type="number"
              min={5}
              max={50}
              value={form.maxResults}
              onChange={(e) => setForm({ ...form, maxResults: parseInt(e.target.value) || 20 })}
            />
          </div>
        </div>

        <div className="mt-4">
          <Label>Job Type</Label>
          <PillGroup
            options={JOB_TYPES}
            selected={form.jobTypes}
            onSelectionChange={(jobTypes) => setForm({ ...form, jobTypes })}
          />
        </div>

        <div className="mt-4">
          <Label>Work Mode</Label>
          <PillGroup
            options={WORK_MODES}
            selected={form.workModes}
            onSelectionChange={(workModes) => setForm({ ...form, workModes })}
          />
        </div>

        {/* Save Preset */}
        <div className="mt-4 flex gap-2.5 items-center">
          <Input
            type="text"
            placeholder="Preset name..."
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            className="max-w-[220px]"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleSavePreset}
            disabled={isSavingPreset}
          >
            {isSavingPreset ? "Saving..." : "Save as Preset"}
          </Button>
        </div>

        {/* Presets List */}
        {presets.length > 0 && (
          <div className="mt-4">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="flex items-center justify-between py-2 border-b border-border last:border-b-0 text-sm"
              >
                <span className="font-mono">{preset.preset_name}</span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs py-1 px-2.5 h-auto"
                    onClick={() => handleLoadPreset(preset)}
                  >
                    Load
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs py-1 px-2.5 h-auto text-destructive hover:text-destructive"
                    onClick={() => handleDeletePreset(preset.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        {presets.length === 0 && (
          <p className="text-xs text-muted-foreground font-mono mt-3.5">No saved presets.</p>
        )}
      </Collapsible>

      {/* Run Button */}
      <div className="flex items-center gap-3 mt-5">
        <Button onClick={handleRunSearch} disabled={isRunning}>
          {isRunning ? "Running..." : "Run Search"}
        </Button>
        {isRunning && (
          <span className="text-xs text-muted-foreground font-mono">
            Search in progress...
          </span>
        )}
      </div>
    </div>
  );
}
