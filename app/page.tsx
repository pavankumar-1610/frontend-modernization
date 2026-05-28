"use client";

import { useState, useEffect, useCallback } from "react";
import { LoginScreen } from "@/components/auth/login-screen";
import { SetupSection } from "@/components/profile/setup-section";
import { ProfileCard } from "@/components/profile/profile-card";
import { SearchForm } from "@/components/search/search-form";
import { StatusBar } from "@/components/run/status-bar";
import { ResultSection } from "@/components/run/result-section";
import { RunsHistory } from "@/components/run/runs-history";
import { getMe, getRunStatus, logout, ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast-provider";
import type { User, RunStatus, RunStep } from "@/lib/types";

type AppView = "loading" | "login" | "setup" | "dashboard";

export default function HomePage() {
  const { toast } = useToast();
  const [view, setView] = useState<AppView>("loading");
  const [user, setUser] = useState<User | null>(null);
  
  // Run state
  const [currentRunId, setCurrentRunId] = useState<string | null>(null);
  const [runStatus, setRunStatus] = useState<RunStatus | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Check auth on mount and handle OAuth callback
  useEffect(() => {
    const checkAuth = async () => {
      // Check for OAuth callback
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");
      
      if (code) {
        // Clear the URL params
        window.history.replaceState({}, "", window.location.pathname);
      }

      try {
        const userData = await getMe();
        setUser(userData);
        
        // If user doesn't have CV, show setup
        if (!userData.has_cv) {
          setView("setup");
        } else {
          setView("dashboard");
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          setView("login");
        } else {
          toast("Failed to load user data", "err");
          setView("login");
        }
      }
    };

    checkAuth();
  }, [toast]);

  // Poll run status when a run is active
  useEffect(() => {
    if (!currentRunId || !isRunning) return;

    const pollStatus = async () => {
      try {
        const status = await getRunStatus(currentRunId);
        setRunStatus(status);

        if (status.status === "done" || status.status === "failed") {
          setIsRunning(false);
          setRefreshKey((k) => k + 1); // Trigger history refresh
          
          if (status.status === "done") {
            toast("Search complete!", "ok");
          } else {
            toast(status.error || "Run failed", "err");
          }
        }
      } catch (error) {
        console.error("[v0] Failed to poll run status:", error);
      }
    };

    // Poll immediately
    pollStatus();

    // Then poll every 2 seconds
    const interval = setInterval(pollStatus, 2000);
    return () => clearInterval(interval);
  }, [currentRunId, isRunning, toast]);

  const handleRunStart = useCallback((runId: string) => {
    setCurrentRunId(runId);
    setRunStatus(null);
    setIsRunning(true);
  }, []);

  const handleSetupComplete = useCallback(() => {
    setView("dashboard");
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setView("login");
      toast("Logged out", "ok");
    } catch (error) {
      toast("Failed to logout", "err");
    }
  };

  // Loading state
  if (view === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground font-mono text-sm">Loading...</div>
      </div>
    );
  }

  // Login screen
  if (view === "login") {
    return <LoginScreen />;
  }

  // Setup screen (first-time user)
  if (view === "setup") {
    return (
      <div className="min-h-screen py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-muted-foreground font-mono text-xs tracking-widest mb-1">
                JOB SEARCH AGENT
              </p>
              <h1 className="text-xl font-bold">Welcome, {user?.name?.split(" ")[0] || "there"}!</h1>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Logout
            </button>
          </div>
          
          <p className="text-muted-foreground mb-6">
            Let&apos;s set up your profile. Upload your CV and add your API keys to get started.
          </p>
          
          <SetupSection onSetupComplete={handleSetupComplete} />
        </div>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-muted-foreground font-mono text-xs tracking-widest mb-1">
              JOB SEARCH AGENT
            </p>
            <h1 className="text-xl font-bold">
              Hey, {user?.name?.split(" ")[0] || "there"} <span className="text-muted-foreground font-normal">— ready to hunt?</span>
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Profile Section */}
        <ProfileCard />

        {/* Search Form */}
        <SearchForm onRunStart={handleRunStart} isRunning={isRunning} />

        {/* Active Run Status */}
        {currentRunId && runStatus && (
          <StatusBar 
            runId={currentRunId} 
            currentStep={runStatus.status as RunStep | "running" | "failed"} 
          />
        )}

        {/* Results Section (when run is complete) */}
        {runStatus?.status === "done" && (
          <ResultSection run={runStatus} />
        )}

        {/* Past Runs */}
        <RunsHistory key={refreshKey} />

        {/* Footer */}
        <div className="mt-10 text-center text-xs text-muted-foreground font-mono">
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
    </div>
  );
}
