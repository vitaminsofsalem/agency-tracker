import { useState, useEffect, useCallback, useRef } from "react";
import supabase from "../lib/supabase";
import type { Substance, SubstanceId, RelapsesMap } from "../types";
import { SUBSTANCES } from "../constants";

export function useRelapseData(userId: string | undefined, substanceId: SubstanceId, year: number) {
    const [tracks, setTracks] = useState<Substance[]>([]);
    const [relapses, setRelapses] = useState<RelapsesMap>({});
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const syncAttempted = useRef(false);
    const lastUserId = useRef<string | undefined>(undefined);

    const fetchTracks = useCallback(async (uid: string) => {
        const { data, error } = await supabase
            .from("user_tracks")
            .select("track, label, last_use_day")
            .eq("user_id", uid);

        if (error) {
            console.error("Error fetching tracks:", error);
            setInitialLoading(false);
            return;
        }

        if (!data || data.length === 0) {
            const defaults = SUBSTANCES.map(s => ({
                user_id: uid,
                track: s.id,
                label: s.label,
                last_use_day: s.lastUseISO
            }));

            const { error: insertError } = await supabase
                .from("user_tracks")
                .insert(defaults);

            if (insertError) {
                console.error("Error inserting default tracks:", insertError);
                setInitialLoading(false);
            } else {
                fetchTracks(uid);
            }
            return;
        }

        const formattedTracks: Substance[] = data.map((t: any) => ({
            id: t.track,
            label: t.label,
            lastUseISO: t.last_use_day
        }));

        // Check if we need to sync dates from constants.ts, but only once per mount
        if (!syncAttempted.current) {
            let needsSync = false;
            for (const s of SUBSTANCES) {
                const track = formattedTracks.find(t => t.id === s.id);
                if (track && track.lastUseISO !== s.lastUseISO) {
                    needsSync = true;
                    break;
                }
            }

            if (needsSync) {
                syncAttempted.current = true;
                const updates = SUBSTANCES.map(s =>
                    supabase
                        .from("user_tracks")
                        .update({ last_use_day: s.lastUseISO })
                        .eq("user_id", uid)
                        .eq("track", s.id)
                );
                await Promise.all(updates);
                fetchTracks(uid);
                return;
            }
        }

        setTracks(formattedTracks);
    }, []);

    const fetchRelapses = useCallback(async () => {
        if (!userId || !substanceId) return;

        setLoading(true);
        const start = `${year}-01-01`;
        const end = `${year}-12-31`;

        const { data, error } = await supabase
            .from("relapses")
            .select("day")
            .eq("user_id", userId)
            .eq("track", substanceId)
            .gte("day", start)
            .lte("day", end);

        if (error) {
            console.error("Error fetching relapses:", error);
        } else {
            const map: RelapsesMap = {};
            data?.forEach((r: any) => {
                map[r.day] = true;
            });
            setRelapses(map);
        }

        setLoading(false);
        setInitialLoading(false);
    }, [userId, substanceId, year]);

    useEffect(() => {
        // If userId changes from undefined to defined, or changes entirely, reset loading state
        if (userId !== lastUserId.current) {
            if (userId) {
                setInitialLoading(true);
                fetchTracks(userId);
            } else {
                setInitialLoading(false);
            }
            lastUserId.current = userId;
        }
    }, [userId, fetchTracks]);

    useEffect(() => {
        if (userId && substanceId) {
            fetchRelapses();
        }
    }, [fetchRelapses, userId, substanceId]);

    const markRelapse = async (isoDate: string) => {
        if (!userId || !substanceId) return;

        setRelapses(prev => ({ ...prev, [isoDate]: true }));

        const { error } = await supabase
            .from("relapses")
            .insert({
                user_id: userId,
                track: substanceId,
                day: isoDate
            });

        if (error && error.code !== "23505") {
            console.error("Error marking relapse:", error);
            setRelapses(prev => {
                const next = { ...prev };
                delete next[isoDate];
                return next;
            });
        }
    };

    const undoRelapse = async (isoDate: string) => {
        if (!userId || !substanceId) return;

        setRelapses(prev => {
            const next = { ...prev };
            delete next[isoDate];
            return next;
        });

        const { error } = await supabase
            .from("relapses")
            .delete()
            .eq("user_id", userId)
            .eq("track", substanceId)
            .eq("day", isoDate);

        if (error) {
            console.error("Error undoing relapse:", error);
            setRelapses(prev => ({ ...prev, [isoDate]: true }));
        }
    };

    return { tracks, relapses, loading, initialLoading, markRelapse, undoRelapse };
}
