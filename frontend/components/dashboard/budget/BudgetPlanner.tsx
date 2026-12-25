"use client";

import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { getBudgets } from "@/lib/api";
import BudgetCard from "./BudgetCard";
import BudgetForm from "./BudgetForm";
import { toast } from "sonner";

type Transaction = {
    id: string;
    transaction_date: string;
    description: string;
    amount: number;
    transaction_type: string;
    category: string;
};

type Budget = {
    id: string;
    category: string;
    amount: number;
};

type Props = {
    transactions: Transaction[];
};

export default function BudgetPlanner({
    transactions,
}: Props) {

    const [budgets, setBudgets] =
        useState<Budget[]>([]);

    const [loading, setLoading] =
        useState(true);

    // =====================================================
    // Determine which month this statement belongs to
    // =====================================================

    const statementMonth =
        transactions.length > 0
            ? `${transactions
                .map((transaction) =>
                    transaction.transaction_date.slice(0, 7)
                )
                .sort()[0]}`
        : null;

    const monthLabel =
        statementMonth
            ? new Date(
                `${statementMonth}T00:00:00`
            ).toLocaleDateString(
                "en-IN",
                {
                    month: "long",
                    year: "numeric",
                }
            )
            : "";
    // =====================================================
    // Fetch budgets belonging to current user
    // =====================================================

    const fetchBudgets =
        useCallback(async () => {

            if (!statementMonth) {
                return;
            }

            setLoading(true);

            try {
                // Fetch budgets for the current month from the backend by calling the getBudgets function from the API library. The function takes the statementMonth as an argument and returns a list of budgets for that month. The budgets are then stored in the component's state using the setBudgets function. If there is an error during the fetch, it is logged to the console. Finally, the loading state is set to false to indicate that the fetch operation has completed.
                const data =
                    await getBudgets(
                        statementMonth
                    );

                setBudgets(
                    data ?? []
                );

            } catch {

                console.error("Failed to fetch budgets");
                toast.error("Unable to load budgets. Please try again.");

            } finally {

                setLoading(false);

            }

        }, [statementMonth]);

    // Fetch budgets when component loads.
    useEffect(() => {
        fetchBudgets();
    }, [fetchBudgets]);

    // =====================================================
    // Calculate spending for a particular category
    // =====================================================

    function calculateSpent(
        category: string
    ) {

        return transactions

            // Only expenses should count against budgets.
            .filter(
                (transaction) =>
                    transaction.transaction_type
                        .toLowerCase() ===
                        "debit" &&

                    transaction.category ===
                        category
            )

            // Add all matching transactions together.
            .reduce(
                (total, transaction) =>
                    total +
                    Number(
                        transaction.amount
                    ),
                0
            );
    }

    return (
        <div className="mt-8">

            {/* Header */}

            <div className="mb-5">

                <h2 className="text-xl font-semibold">
                    Monthly Budgets
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                    Set spending limits for {monthLabel}.
                </p>

            </div>

            {/* Add / update budget */}

            <div className="border rounded-2xl bg-card p-5 shadow-sm">
                
                <BudgetForm
                    month={statementMonth}
                    onBudgetSaved={fetchBudgets}
                />

            </div>

            {/* Loading */}

            {loading ? (

                // Reserve the budget-card area while saved limits are fetched.
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2" aria-label="Loading budgets" aria-busy="true">
                    {[0, 1].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl border bg-muted/40" />)}
                </div>

            ) : budgets.length === 0 ? (

                // Empty state

                <div className="mt-4 border rounded-2xl p-8 text-center text-sm text-muted-foreground">
                    No budgets yet. Set your first monthly budget above.
                </div>

            ) : (

                // Budget cards

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">

                    {budgets.map(
                        (budget) => (

                            <BudgetCard
                                key={
                                    budget.id
                                }
                                category={
                                    budget.category
                                }
                                budget={
                                    Number(
                                        budget.amount
                                    )
                                }
                                spent={
                                    calculateSpent(
                                        budget.category
                                    )
                                }
                            />

                        )
                    )}

                </div>

            )}

        </div>
    );
}
