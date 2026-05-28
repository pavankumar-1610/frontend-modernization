import type {
  User,
  ApiKeysPayload,
  Preset,
  RunPayload,
  RunStatus,
  PastRun,
  AuthUrlResponse,
  CvUploadResponse,
  RunTriggerResponse,
  DownloadResponse,
} from "./types";

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const opts: RequestInit = {
    method,
    credentials: "include",
    headers: {},
  };

  if (body) {
    opts.headers = { "Content-Type": "application/json" };
    opts.body = JSON.stringify(body);
  }

  const response = await fetch(path, opts);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    throw new ApiError(response.status, errorData.detail || response.statusText);
  }

  return response.json();
}

// Auth
export async function getAuthUrl(): Promise<AuthUrlResponse> {
  return request<AuthUrlResponse>("GET", "/auth/google");
}

export async function logout(): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>("POST", "/auth/logout");
}

// Profile
export async function getMe(): Promise<User> {
  return request<User>("GET", "/me");
}

export async function uploadCv(file: File): Promise<CvUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/me/cv", {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    throw new ApiError(response.status, errorData.detail || response.statusText);
  }

  return response.json();
}

export async function saveApiKeys(payload: ApiKeysPayload): Promise<{ ok: boolean }> {
  // Filter out empty values
  const filtered: ApiKeysPayload = {};
  Object.entries(payload).forEach(([key, value]) => {
    if (value) {
      filtered[key as keyof ApiKeysPayload] = value;
    }
  });
  return request<{ ok: boolean }>("POST", "/me/api-keys", filtered);
}

// Presets
export async function getPresets(): Promise<Preset[]> {
  return request<Preset[]>("GET", "/me/presets");
}

export async function savePreset(preset: Omit<Preset, "id">): Promise<{ ok: boolean; id: string }> {
  return request<{ ok: boolean; id: string }>("POST", "/me/presets", preset);
}

export async function deletePreset(presetId: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>("DELETE", `/me/presets/${presetId}`);
}

// Runs
export async function triggerRun(payload: RunPayload): Promise<RunTriggerResponse> {
  return request<RunTriggerResponse>("POST", "/run", payload);
}

export async function getRunStatus(runId: string): Promise<RunStatus> {
  return request<RunStatus>("GET", `/run/${runId}/status`);
}

export async function getDownloadUrl(runId: string): Promise<DownloadResponse> {
  return request<DownloadResponse>("GET", `/run/${runId}/download`);
}

export async function getRuns(): Promise<PastRun[]> {
  return request<PastRun[]>("GET", "/runs");
}

// Export error class for use in components
export { ApiError };
