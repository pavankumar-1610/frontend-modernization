"use client";

import { useState, useRef, ChangeEvent } from "react";
import { uploadCv, saveApiKeys, ApiError } from "@/lib/api";
import type { ApiKeysPayload } from "@/lib/types";
import { useToast } from "@/components/ui/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SetupSectionProps {
  onSetupComplete: () => void;
}

export function SetupSection({ onSetupComplete }: SetupSectionProps) {
  const { toast } = useToast();
  const [cvStatus, setCvStatus] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const cvInputRef = useRef<HTMLInputElement>(null);

  const [keys, setKeys] = useState<ApiKeysPayload>({
    jsearch_key: "",
    adzuna_app_id: "",
    adzuna_api_key: "",
    gemini_key: "",
    groq_key: "",
    anthropic_key: "",
  });

  const handleCvChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setCvStatus("Uploading...");

    try {
      const result = await uploadCv(file);
      setCvStatus(`${result.char_count.toLocaleString()} characters extracted`);
      toast("CV uploaded successfully", "ok");
    } catch (error) {
      setCvStatus("");
      toast(error instanceof ApiError ? error.message : "Failed to upload CV", "err");
    } finally {
      setIsUploading(false);
    }
  };

  const parseKeysFile = (text: string) => {
    const keyMap: Record<string, keyof ApiKeysPayload> = {
      GROQ_KEY: "groq_key",
      GROK_KEY: "groq_key",
      GEMINI_KEY: "gemini_key",
      ANTHROPIC_KEY: "anthropic_key",
      JSEARCH_KEY: "jsearch_key",
      ADZUNA_APP_ID: "adzuna_app_id",
      ADZUNA_API_KEY: "adzuna_api_key",
    };

    let filled = 0;
    const newKeys = { ...keys };

    text.split("\n").forEach((line) => {
      const [key, ...rest] = line.trim().split("=");
      const value = rest.join("=").trim();
      const mappedKey = keyMap[key.trim()];
      if (mappedKey && value) {
        newKeys[mappedKey] = value;
        filled++;
      }
    });

    if (filled > 0) {
      setKeys(newKeys);
      toast(`Filled ${filled} key(s) from file`, "ok");
    } else {
      toast("No matching keys found in file", "err");
    }
  };

  const handleKeysFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      parseKeysFile(event.target?.result as string);
    };
    reader.readAsText(file);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveApiKeys(keys);
      toast("API keys saved", "ok");
      onSetupComplete();
    } catch (error) {
      toast(error instanceof ApiError ? error.message : "Failed to save keys", "err");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-7 mb-5">
      <div className="flex items-center gap-2 font-bold text-base tracking-wide mb-5">
        <span className="w-2 h-2 rounded-full bg-primary inline-block" />
        Profile Setup
      </div>

      {/* CV Upload */}
      <div className="mb-4">
        <Label>Your CV / Resume (PDF)</Label>
        <Input
          ref={cvInputRef}
          type="file"
          accept=".pdf"
          onChange={handleCvChange}
          disabled={isUploading}
          className="py-1.5"
        />
        {cvStatus && (
          <p className="text-xs text-muted-foreground font-mono mt-1.5">
            {cvStatus}
          </p>
        )}
      </div>

      <div className="h-4" />

      {/* API Keys Section */}
      <div className="flex items-center gap-2 font-bold text-base tracking-wide mb-1.5">
        <span className="w-2 h-2 rounded-full bg-warning inline-block" />
        API Keys
      </div>
      <p className="text-muted-foreground text-sm mb-1.5">
        Keys are encrypted with Google KMS. We never see them in plaintext.
      </p>
      <p className="text-muted-foreground text-sm mb-3.5">
        You need <strong className="text-foreground">at least one AI key</strong> — Gemini, Groq, or Anthropic. Priority: Gemini → Groq → Anthropic.
      </p>

      <a
        href="/api-keys-guide.pdf"
        target="_blank"
        className="inline-flex items-center gap-1.5 text-xs font-mono text-accent-2 border border-border-2 rounded px-3 py-1.5 hover:border-primary hover:bg-secondary transition-colors mb-4"
      >
        How to get your API keys (step-by-step guide)
      </a>

      {/* Keys file upload */}
      <div className="mb-4">
        <Label>
          Upload Keys from .txt File <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          type="file"
          accept=".txt"
          onChange={handleKeysFileChange}
          className="py-1.5"
        />
        <p className="text-xs text-muted-foreground font-mono mt-1">
          Format: GROQ_KEY=gsk_... . GEMINI_KEY=AIza... . ANTHROPIC_KEY=sk-ant-...
        </p>
      </div>

      {/* Keys grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-2">
        <div>
          <Label>JSearch (RapidAPI) Key</Label>
          <Input
            type="password"
            placeholder="RapidAPI key"
            value={keys.jsearch_key}
            onChange={(e) => setKeys({ ...keys, jsearch_key: e.target.value })}
          />
        </div>
        <div>
          <Label>
            Gemini API Key <span className="text-xs font-mono text-accent-2 bg-secondary px-2 py-0.5 rounded ml-1.5">free tier</span>
          </Label>
          <Input
            type="password"
            placeholder="AIza..."
            value={keys.gemini_key}
            onChange={(e) => setKeys({ ...keys, gemini_key: e.target.value })}
          />
        </div>
        <div>
          <Label>
            Groq API Key <span className="text-xs font-mono text-accent-2 bg-secondary px-2 py-0.5 rounded ml-1.5">$25 free credits</span>
          </Label>
          <Input
            type="password"
            placeholder="gsk_..."
            value={keys.groq_key}
            onChange={(e) => setKeys({ ...keys, groq_key: e.target.value })}
          />
        </div>
        <div>
          <Label>
            Anthropic API Key <span className="text-xs font-mono text-accent-2 bg-secondary px-2 py-0.5 rounded ml-1.5">pay-as-you-go</span>
          </Label>
          <Input
            type="password"
            placeholder="sk-ant-..."
            value={keys.anthropic_key}
            onChange={(e) => setKeys({ ...keys, anthropic_key: e.target.value })}
          />
        </div>
        <div>
          <Label>Adzuna App ID</Label>
          <Input
            type="text"
            placeholder="App ID"
            value={keys.adzuna_app_id}
            onChange={(e) => setKeys({ ...keys, adzuna_app_id: e.target.value })}
          />
        </div>
        <div>
          <Label>Adzuna API Key</Label>
          <Input
            type="password"
            placeholder="API key"
            value={keys.adzuna_api_key}
            onChange={(e) => setKeys({ ...keys, adzuna_api_key: e.target.value })}
          />
        </div>
      </div>

      <Button
        onClick={handleSave}
        disabled={isSaving}
        className="mt-4"
      >
        {isSaving ? "Saving..." : "Save Profile"}
      </Button>
    </div>
  );
}
