"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Receipt,
  PieChart,
  ArrowLeft,
} from "lucide-react";

import {
  getInsights,
  getTransactions,
  getAISummary,
  getAIRecommendations,
} from "@/lib/api";

import { formatCurrency } from "@/lib/utils";
import SpendingPieChart from "@/components/dashboard/SpendingPieChart";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import AISummaryCard from "@/components/dashboard/AISummaryCard";
import FloatingChat from "@/components/dashboard/chat/FloatingChat";
import MonthlyTrendChart from "@/components/dashboard/MonthlyTrendChart";
import BudgetPlanner from "@/components/dashboard/budget/BudgetPlanner";
import AIRecommendationCard from "@/components/dashboard/AIRecommendationCard";
import { Skeleton } from "@/components/ui/skeleton";
import FadeIn from "@/components/animations/FadeIn";
import TransactionTable from "@/components/dashboard/TransactionTable";
import { Button } from "@/components/ui/button";

type Insight = {
  total_income: number;
  total_expense: number;
  net_savings: number;
  top_category: string;
  largest_expense: number;
  largest_expense_description: string;
  transaction_count: number;
};

type Transaction = {
  id: string;
  transaction_date: string;
  description: string;
  amount: number;
  transaction_type: string;
  category: string;
};

export default function InsightsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [insight, setInsight] = useState<Insight | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [aiLoading, setAiLoading] = useState(true);

  const load = useCallback(async () => {
      if (!id) return;
      setLoading(true);
      setError("");
      try {
        const [insightData, transactionData] = await Promise.all([
          getInsights(id as string),
          getTransactions(id as string),
        ]);
        setInsight(insightData);
        setTransactions(transactionData);
      } catch {
        console.error("Failed to load statement insights");
        setError("Unable to load this statement. It may no longer exist or you may not have access.");
      } finally {
        setLoading(false);
      }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!id) return;
    const loadAIContent = async () => {
      setAiLoading(true);
      try {
        const [summaryData, recommendationData] = await Promise.all([
          getAISummary(id as string),
          getAIRecommendations(id as string),
        ]);
        setSummary(summaryData.summary);
        setRecommendations(recommendationData.recommendations);
      } catch {
        console.error("Failed to load AI content");
      } finally {
        setAiLoading(false);
      }
    };
    loadAIContent();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {/* Match the loaded page sections so the long dashboard does not jump after fetching. */}
        <Skeleton className="mb-5 h-4 w-36" />
        <div className="mb-8 space-y-3">
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((card) => (
            <div key={card} className="rounded-2xl border bg-card p-5 shadow-sm">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-5 h-7 w-36 max-w-full" />
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border bg-card p-5 shadow-sm">
          <Skeleton className="mb-5 h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-10/12" />
          <Skeleton className="mt-3 h-4 w-2/3" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[0, 1].map((card) => (
            <div key={card} className="mt-7 rounded-2xl border bg-card p-5 shadow-sm">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="mt-5 h-8 w-36" />
              <Skeleton className="mt-3 h-4 w-11/12" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-8 mb-5 h-6 w-44" />
        <div className="h-64 rounded-2xl border bg-card p-5 sm:h-72">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-6 h-40 w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {[0, 1].map((chart) => (
            <div key={chart} className="h-72 rounded-2xl border bg-card p-5 sm:h-80">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="mt-6 h-52 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border bg-card p-5">
          <Skeleton className="h-6 w-40" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[0, 1].map((card) => <Skeleton key={card} className="h-28 rounded-xl" />)}
          </div>
        </div>
        <div className="mt-8 rounded-2xl border bg-card p-5">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="mt-4 h-11 w-full rounded-xl" />
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl border bg-card">
          <Skeleton className="m-5 h-6 w-48" />
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center gap-4 border-t p-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 min-w-0 flex-1" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h2 className="text-2xl font-semibold">Unable to load statement</h2>
        <p className="mt-2 text-muted-foreground">{error}</p>
        <Button className="mt-5" onClick={load}>Try again</Button>
      </div>
    );
  }

  if (!insight) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h2 className="text-2xl font-semibold">Insight not found.</h2>
      </div>
    );
  }

  const statementDate =
    transactions.length > 0
      ? new Date(transactions[0].transaction_date)
      : null;

  const statementMonth = statementDate
    ? statementDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Statement";

  return (
    <FadeIn>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5">
        <button
          onClick={() => router.push("/dashboard/uploads")}
          className="mb-4 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft size={16} />
          Back to statements
        </button>

        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold break-words">{statementMonth} Insights</h1>
          <p className="text-muted-foreground mt-1">
            AI-powered analysis of your {statementMonth} bank statement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-card border rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Income</p>
              <IndianRupee size={20} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold mt-3 text-green-600 break-words">
              {formatCurrency(insight.total_income)}
            </h2>
          </div>

          <div className="bg-card border rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Expense</p>
              <Wallet size={20} className="text-red-500" />
            </div>
            <h2 className="text-2xl font-bold mt-3 text-red-500 break-words">
              {formatCurrency(insight.total_expense)}
            </h2>
          </div>

          <div className="bg-card border rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Net Savings</p>
              <TrendingUp size={20} />
            </div>
            <h2
              className={`text-2xl font-bold mt-3 ${
                insight.net_savings >= 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {formatCurrency(insight.net_savings)}
            </h2>
          </div>

          <div className="bg-card border rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Transactions</p>
              <Receipt size={20} />
            </div>
            <h2 className="text-2xl font-bold mt-3">
              {insight.transaction_count}
            </h2>
          </div>
        </div>

        {summary && (
          <div className="mt-8">
            <AISummaryCard summary={summary} />
          </div>
        )}

        {recommendations && (
          <div className="mt-6">
            <AIRecommendationCard recommendations={recommendations} />
          </div>
        )}

        {/* AI content loads independently from core financial data, so show local placeholders. */}
        {aiLoading && !summary && !recommendations && (
          <div className="mt-8 space-y-4" aria-label="Loading AI insights" aria-busy="true">
            <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
              <Skeleton className="mb-5 h-6 w-52" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-11/12" />
              <Skeleton className="mt-3 h-4 w-3/4" />
            </div>
            <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
              <Skeleton className="mb-5 h-6 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-10/12" />
            </div>
          </div>
        )}

        <div className="mt-7 mb-5">
          <h2 className="text-xl font-semibold">Spending Overview</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-card border rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Top Spending Category
              </p>
              <PieChart size={20} />
            </div>
            <h2 className="text-2xl font-semibold mt-3 break-words">
              {insight.top_category}
            </h2>
          </div>

          <div className="bg-card border rounded-2xl p-5 shadow-sm min-w-0">
            <p className="text-sm text-muted-foreground">Largest Expense</p>
            <h2 className="text-2xl font-bold mt-3 break-words">
              {formatCurrency(insight.largest_expense)}
            </h2>
            <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
              {insight.largest_expense_description}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-5">Spending Analytics</h2>
          <MonthlyTrendChart transactions={transactions} />
          <div className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-6">
            <SpendingPieChart transactions={transactions} />
            <IncomeExpenseChart
              income={insight.total_income}
              expense={insight.total_expense}
            />
          </div>
        </div>

        <BudgetPlanner transactions={transactions} />

        <div className="mt-10">
          <FloatingChat uploadId={id as string} />
        </div>

        <TransactionTable transactions={transactions} />
      </div>
    </FadeIn>
  );
}
