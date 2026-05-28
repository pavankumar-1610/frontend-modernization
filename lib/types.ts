// User profile from /me endpoint
export interface User {
  user_id: string;
  email: string;
  name: string;
  has_cv: boolean;
  last_run_at?: string;
}

// API keys payload for saving
export interface ApiKeysPayload {
  jsearch_key?: string;
  adzuna_app_id?: string;
  adzuna_api_key?: string;
  gemini_key?: string;
  groq_key?: string;
  anthropic_key?: string;
}

// Filter preset
export interface Preset {
  id: string;
  preset_name: string;
  keywords: string[];
  countries: string[];
  job_types?: string[];
  work_modes?: string[];
  posted_within_days: number;
  min_score: number;
  max_results: number;
}

// Run payload for triggering a search
export interface RunPayload {
  keywords: string[];
  countries: string[];
  model: "flash" | "pro";
  job_types?: string[];
  work_modes?: string[];
  posted_within_days: number;
  min_score: number;
  max_results: number;
}

// Run status from /run/{id}/status
export interface RunStatus {
  run_id: string;
  user_id: string;
  status: "running" | "fetching" | "deduplicating" | "scoring" | "exporting" | "done" | "failed";
  filters_used?: RunPayload;
  created_at?: { _seconds: number };
  completed_at?: { _seconds: number };
  total_raw_jobs?: number;
  after_dedup?: number;
  after_score_filter?: number;
  gcs_path?: string;
  signed_url?: string;
  error?: string;
}

// Past run from /runs list
export interface PastRun {
  id: string;
  run_id: string;
  status: "running" | "done" | "failed";
  filters_used?: {
    keywords?: string[];
    countries?: string[];
  };
  created_at?: { _seconds: number };
  after_score_filter?: number;
}

// API response types
export interface ApiResponse<T = unknown> {
  ok?: boolean;
  detail?: string;
  data?: T;
}

export interface AuthUrlResponse {
  url: string;
}

export interface CvUploadResponse {
  ok: boolean;
  char_count: number;
}

export interface RunTriggerResponse {
  run_id: string;
  status: string;
}

export interface DownloadResponse {
  signed_url: string;
}

// Search form state
export interface SearchFormState {
  keywords: string[];
  countries: string[];
  jobTypes: string[];
  workModes: string[];
  model: "flash" | "pro";
  postedWithinDays: number;
  minScore: number;
  maxResults: number;
}

// Countries available for selection
export const COUNTRIES = [
  { value: "India", label: "India" },
  { value: "UK", label: "UK" },
  { value: "Germany", label: "Germany" },
  { value: "Singapore", label: "Singapore" },
  { value: "Australia", label: "Australia" },
  { value: "Canada", label: "Canada" },
  { value: "United States", label: "USA" },
  { value: "Remote", label: "Remote" },
] as const;

// Job types available for selection
export const JOB_TYPES = [
  { value: "Full-time", label: "Full-time" },
  { value: "Part-time", label: "Part-time" },
  { value: "Contract", label: "Contract" },
] as const;

// Work modes available for selection
export const WORK_MODES = [
  { value: "Remote", label: "Remote" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "Onsite", label: "Onsite" },
] as const;

// AI model options
export const AI_MODELS = [
  { value: "flash", label: "Flash / Haiku (fast + cheap)" },
  { value: "pro", label: "Pro / Sonnet (better quality)" },
] as const;

// Posted within days options
export const POSTED_WITHIN_OPTIONS = [
  { value: 1, label: "24 hours" },
  { value: 3, label: "3 days" },
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
] as const;

// Run status steps
export const RUN_STEPS = [
  "fetching",
  "deduplicating", 
  "scoring",
  "exporting",
  "done",
] as const;

export type RunStep = typeof RUN_STEPS[number];
