import { useEffect, useState, useCallback } from "react";
import type { Session } from "@supabase/supabase-js";
import supabase from "../lib/supabase";

const ALLOWED_EMAILS = (import.meta.env.VITE_ALLOWED_EMAILS || "")
    .split(",")
    .map((e: string) => e.trim().toLowerCase())
    .filter(Boolean);

if (ALLOWED_EMAILS.length === 0) {
    console.warn("VITE_ALLOWED_EMAILS is empty — nobody will be allowed in.");
}

export function useAuth() {
    const [session, setSession] = useState<Session | null>(null);
    const [authLoading, setAuthLoading] = useState(true);

    const checkUserAccess = useCallback(async (currentSession: Session | null, showAlert: boolean = false) => {
        if (!currentSession?.user) return false;

        const userEmail = currentSession.user.email?.toLowerCase();
        if (!userEmail || !ALLOWED_EMAILS.includes(userEmail)) {
            await supabase.auth.signOut();
            if (showAlert) {
                alert("Access denied: This account is not authorized.");
            }
            return false;
        }
        return true;
    }, []);

    useEffect(() => {
        let mounted = true;

        async function bootstrap() {
            try {
                const { data: { session: initialSession } } = await supabase.auth.getSession();

                if (!initialSession) {
                    if (mounted) setSession(null);
                    return;
                }


                const isAllowed = await checkUserAccess(initialSession, false);
                if (mounted) setSession(isAllowed ? initialSession : null);
            } catch (err) {
                console.error("Auth bootstrap error:", err);
                if (mounted) setSession(null);
            } finally {
                if (mounted) {
                    setAuthLoading(false);
                }
            }
        }

        bootstrap();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
            if (newSession) {
                // Only alert on explicit SIGNED_IN event
                const shouldAlert = event === "SIGNED_IN";
                const isAllowed = await checkUserAccess(newSession, shouldAlert);

                if (isAllowed && mounted) {
                    setSession(newSession);
                } else if (mounted) {
                    setSession(null);
                }
            } else if (mounted) {
                setSession(null);
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [checkUserAccess]);

    return { session, authLoading };
}
