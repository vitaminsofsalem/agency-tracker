import { useMemo } from "react";
import { toISODate } from "../utils/dateUtils";
import type { RelapsesMap } from "../types";

interface StatsOptions {
    dates: Date[];
    relapses: RelapsesMap;
    today: Date;
    streakStart: Date;
    isDateDisabled: (d: Date) => boolean;
}

export function useRelapseStats({ dates, relapses, today, streakStart, isDateDisabled }: StatsOptions) {
    return useMemo(() => {
        let eligibleDays = 0;
        let cleanDays = 0;
        let relapseCount = 0;

        for (const d of dates) {
            if (isDateDisabled(d)) continue;
            eligibleDays++;
            const iso = toISODate(d);
            if (relapses[iso]) relapseCount++;
            else cleanDays++;
        }

        let streak = 0;
        for (let idx = dates.length - 1; idx >= 0; idx--) {
            const d = dates[idx];
            if (d > today) continue;
            if (d < streakStart) break;
            const iso = toISODate(d);
            if (relapses[iso]) break;
            streak++;
        }

        return { eligibleDays, cleanDays, relapseCount, streak };
    }, [dates, relapses, today, streakStart, isDateDisabled]);
}
