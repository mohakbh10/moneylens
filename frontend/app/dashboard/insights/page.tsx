"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStatementHistory } from "@/lib/api";

export default function InsightsPage() {
    const router = useRouter();
    const [message, setMessage] = useState("Finding your latest statement...");

    useEffect(() => {
        async function redirectToLatestInsight() {
            try {
                const statements = await getStatementHistory();
                const destination = statements[0]
                    ? `/dashboard/insights/${statements[0].id}`
                    : "/dashboard/uploads";

                router.replace(destination);
            } catch {
                setMessage("No statement found. Taking you to uploads...");
                router.replace("/dashboard/uploads");
            }
        }

        redirectToLatestInsight();
    }, [router]);

    return <div className="mx-auto flex min-h-[50vh] max-w-3xl items-center justify-center px-4" aria-live="polite" aria-busy="true"><p className="rounded-xl border bg-card px-5 py-4 text-sm text-muted-foreground">{message}</p></div>;
}
