"use client";

import { getAuthUrl } from "@/lib/api";
import { useToast } from "@/components/ui/toast-provider";

export function LoginScreen() {
  const { toast } = useToast();

  const handleGoogleLogin = async () => {
    try {
      const data = await getAuthUrl();
      window.location.href = data.url;
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to start login", "err");
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center gap-4">
      <p className="text-muted-foreground font-mono text-sm tracking-widest">
        JOB SEARCH AGENT
      </p>
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
        Find your next
        <br />
        <span className="text-primary">dream role</span> — fast.
      </h1>
      <p className="text-muted-foreground max-w-md text-base">
        Searches JSearch + Adzuna in parallel, scores every listing against your CV using AI, exports to Excel.
      </p>
      <button
        onClick={handleGoogleLogin}
        className="inline-flex items-center gap-2.5 bg-white text-gray-900 px-6 py-3 rounded-lg font-bold text-sm mt-2 hover:bg-gray-100 transition-all hover:-translate-y-0.5"
      >
        <svg width="18" height="18" viewBox="0 0 48 48">
          <path
            fill="#4285F4"
            d="M45.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.1c-.5 2.7-2.1 5-4.5 6.5v5.4h7.3c4.3-3.9 6.6-9.7 6.6-15.9z"
          />
          <path
            fill="#34A853"
            d="M24 46c6.1 0 11.2-2 14.9-5.5l-7.3-5.4c-2 1.3-4.5 2.1-7.6 2.1-5.9 0-10.8-3.9-12.6-9.2H4v5.6C7.7 41.3 15.3 46 24 46z"
          />
          <path
            fill="#FBBC05"
            d="M11.4 28c-.5-1.3-.7-2.7-.7-4s.3-2.7.7-4v-5.6H4C2.4 17.6 2 20.7 2 24s.4 6.4 2 9.6l7.4-5.6z"
          />
          <path
            fill="#EA4335"
            d="M24 10.8c3.3 0 6.3 1.1 8.6 3.3l6.4-6.4C34.9 3.8 29.9 2 24 2 15.3 2 7.7 6.7 4 14.4l7.4 5.6C13.2 14.7 18.1 10.8 24 10.8z"
          />
        </svg>
        Continue with Google
      </button>
      <div className="fixed bottom-4 left-0 right-0 text-center text-xs text-muted-foreground font-mono">
        Built by{" "}
        <a
          href="https://www.linkedin.com/in/sairamvnd"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-accent-2"
        >
          Sairam Vedireswarapu
        </a>
      </div>
    </div>
  );
}
