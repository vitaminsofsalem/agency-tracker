function hsl(h: number, s: number, l: number): string {
    return `hsl(${h} ${s}% ${l}%)`;
}

export function genPalette(seed: number) {
    const base = ((seed % 360) + 360) % 360;
    const a = base;
    const b = (base + 140) % 360;
    const c = (base + 260) % 360;
    return {
        bg1: hsl(a, 70, 10),
        bg2: hsl(b, 70, 8),
        panel: "rgba(0,0,0,0.38)",
        panel2: "rgba(0,0,0,0.28)",
        border: "rgba(255,255,255,0.18)",
        text: "rgba(255,255,255,0.95)",
        muted: "rgba(255,255,255,0.72)",
        accent: hsl(c, 90, 62),
        accent2: hsl(b, 85, 58),
        danger: "hsl(0 82% 58%)",
    } as const;
}

export type Palette = ReturnType<typeof genPalette>;
