import React from "react";
import type { Palette } from "../../utils/paletteUtils";
import { AppStyles } from "./AppStyles";

interface AppLayoutProps {
    palette: Palette;
    children: React.ReactNode;
}

export function AppLayout({ palette, children }: AppLayoutProps) {
    const gradientStyle = {
        backgroundImage: `radial-gradient(1100px 800px at 10% 0%, ${palette.accent}22, transparent 62%),
                 radial-gradient(1100px 800px at 90% 20%, ${palette.accent2}18, transparent 62%),
                 linear-gradient(135deg, ${palette.bg1}, ${palette.bg2})`,
    };

    return (
        <div
            className="app"
            style={{
                ...gradientStyle,
                backgroundColor: "#070A10",
                color: palette.text,
                colorScheme: "dark",
            }}
        >
            <AppStyles palette={palette} />
            {children}
        </div>
    );
}
