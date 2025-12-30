import { useState, useEffect, useMemo } from "react";
import { genPalette } from "../utils/paletteUtils";
import type { Palette } from "../utils/paletteUtils";

export function usePalette(): Palette {
    const [paletteSeed, setPaletteSeed] = useState(210);
    const palette = useMemo(() => genPalette(paletteSeed), [paletteSeed]);

    useEffect(() => {
        const t0 = Date.now();
        const id = window.setInterval(() => {
            const elapsed = Date.now() - t0;
            setPaletteSeed((prev) => (prev + 0.25 + Math.sin(elapsed / 5000) * 0.04) % 360);
        }, 50);
        return () => window.clearInterval(id);
    }, []);

    return palette;
}
