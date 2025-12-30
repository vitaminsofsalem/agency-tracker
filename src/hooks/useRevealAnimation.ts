import { useState, useEffect } from "react";
import { clamp } from "../utils/dateUtils";

export function useRevealAnimation(datesLength: number, substanceId: string, year: number, initialLoading: boolean) {
    const [revealCount, setRevealCount] = useState(0);

    useEffect(() => {
        if (initialLoading) {
            setRevealCount(0);
            return;
        }

        let raf = 0;
        let i = 0;
        const n = datesLength;
        const stepMs = clamp(1500 / Math.max(n, 1), 2, 14);
        let last = performance.now();

        const tick = (t: number) => {
            const dt = t - last;
            if (dt >= stepMs) {
                const inc = Math.max(1, Math.floor(dt / stepMs));
                i = Math.min(n, i + inc);
                setRevealCount(i);
                last = t;
            }
            if (i < n) raf = requestAnimationFrame(tick);
        };

        setRevealCount(0);
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [substanceId, year, datesLength, initialLoading]);

    return revealCount;
}
