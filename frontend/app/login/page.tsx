"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const togglePassword = () => setShowPassword((prev) => !prev);

    const handleLogin = async () => {
        if (loading) return;
        setLoading(true);
        setMessage("");
        try {
        const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
        });

        if (error) {
        setMessage(error.message);
        } else {
        router.push("/dashboard");
        }
        } catch {
            setMessage("Unable to sign in right now. Please try again.");
        } finally { setLoading(false); }
    };

    const handleSignup = async () => {
        if (loading) return;
        setLoading(true);
        setMessage("");
        try {
        const { error } = await supabase.auth.signUp({
        email,
        password,
        });

        if (error) {
        setMessage(error.message);
        } else {
        setMessage("Check your email to confirm your account.");
        }
        } catch {
            setMessage("Unable to create your account right now. Please try again.");
        } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md space-y-6">
            <h1 className="text-3xl font-bold text-center">MoneyLens</h1>

            {/* Inline feedback stays in context and avoids interruptive browser dialogs. */}
            {message && <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm">{message}</p>}

            <Input
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
            />

            <div className="relative">
            <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
            />
            <button
                type="button"
                onClick={togglePassword}
                className="absolute inset-y-0 right-3 flex items-center text-sm text-slate-500"
            >
                {showPassword ? "Hide" : "Show"}
            </button>
            </div>

            <Button className="w-full" onClick={handleLogin} disabled={loading}>
            {loading ? "Please wait..." : "Login"}
            </Button>

            <Button variant="outline" className="w-full" onClick={handleSignup} disabled={loading}>
            Sign Up
            </Button>
        </div>
        </div>
    );
}
