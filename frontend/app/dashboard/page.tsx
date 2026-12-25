"use client";
import { useRouter } from "next/navigation";
import { Upload, History, Wallet } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { getStatementHistory, getInsights } from "@/lib/api";
import type { StatementHistoryItem } from "@/types/statement";
import { Skeleton } from "@/components/ui/skeleton";
import FadeIn from "@/components/animations/FadeIn";
import QuickActionCard from "@/components/dashboard/QuickActionCard";
import LatestStatementCard from "@/components/dashboard/LatestStatementCard";
import RecentStatements from "@/components/dashboard/RecentStatements";

type Insight = {
  total_income: number;
  total_expense: number;
  net_savings: number;
  top_category: string;
  largest_expense: number;
  largest_expense_description: string;
  transaction_count: number;
};

export default function DashboardPage() {
  const router = useRouter();
  const [latestStatement, setLatestStatement] =
    useState<StatementHistoryItem | null>(null);
  const [statements, setStatements] = useState<StatementHistoryItem[]>([]);
  const [latestInsight, setLatestInsight] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
      setLoading(true);
      setError("");
      try {
        const uploads = await getStatementHistory();
        setStatements(uploads);
        if (uploads.length > 0) {
          const latest = uploads[0];
          setLatestStatement(latest);
          const insight = await getInsights(latest.id);
          setLatestInsight(insight);
        }
      } catch {
        console.error("Failed to load dashboard");
        setError("Unable to load your dashboard. Please try again.");
      } finally {
        setLoading(false);
      }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Mirror the dashboard sections to keep the page shape stable while data loads. */}
        <div className="mb-10 space-y-3">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="mb-5 h-6 w-36" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {["upload", "history", "budget"].map((item) => (
            <div key={item} className="rounded-2xl border bg-card p-6">
              <Skeleton className="mb-4 h-6 w-36" />
              <Skeleton className="h-4 w-48 max-w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-10 mb-5 h-6 w-44" />
        <div className="rounded-2xl border bg-card p-6 sm:p-8">
          <Skeleton className="h-8 w-48 max-w-full" />
          <Skeleton className="mt-3 h-4 w-64 max-w-full" />
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {["income", "expense", "savings", "category"].map((item) => (
              <div key={item} className="rounded-xl border p-4">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="mt-3 h-6 w-28" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-8 h-10 w-full rounded-md" />
        </div>
        <Skeleton className="mt-10 mb-5 h-6 w-40" />
        <div className="overflow-hidden rounded-2xl border bg-card">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-4 border-b p-4 last:border-0">
              <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-40 max-w-full" />
                <Skeleton className="h-3 w-56 max-w-full" />
              </div>
              <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <p className="text-muted-foreground">{error}</p>
        <Button className="mt-4" onClick={loadData}>Try again</Button>
      </div>
    );
  }

  return (
    <FadeIn>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold">Welcome back 👋</h1>
          <p className="mt-2 text-muted-foreground">
            Here&apos;s an overview of your financial activity.
          </p>
        </div>

        <h2 className="text-xl font-semibold mb-5">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <QuickActionCard
            title="Upload Statement"
            description="Analyze a new bank statement."
            icon={Upload}
            onClick={() => router.push("/dashboard/uploads")}
          />
          <QuickActionCard
            title="Statement History"
            description="Browse previous analyses."
            icon={History}
            onClick={() => router.push("/dashboard/uploads")}
          />
          <QuickActionCard
            title="Budget Planner"
            description="Manage monthly budgets."
            icon={Wallet}
            onClick={() => {
              if (latestStatement) {
                router.push(`/dashboard/insights/${latestStatement.id}`);
              }
            }}
          />
        </div>

        <h2 className="text-xl font-semibold mt-10 mb-5">Latest Statement</h2>
        <LatestStatementCard
          latestStatement={latestStatement}
          latestInsight={latestInsight}
          onViewAnalysis={(id) => router.push(`/dashboard/insights/${id}`)}
          onUploadNew={() => router.push("/dashboard/uploads")}
        />

        <RecentStatements
          statements={statements}
          onViewAll={() => router.push("/dashboard/uploads")}
          onViewStatement={(id) => router.push(`/dashboard/insights/${id}`)}
        />
      </div>
    </FadeIn>
  );
}
