import type { Palette } from "../../utils/paletteUtils";

interface StatsRowProps {
    eligibleDays: number;
    cleanDays: number;
    palette: Palette;
}

export function StatsRow({ eligibleDays, cleanDays, palette }: StatsRowProps) {
    return (
        <div className="statsRow">
            <div style={{ color: palette.muted, fontSize: 13 }}>
                Eligible days: <b style={{ color: palette.text }}>{eligibleDays}</b> · Clean days:{" "}
                <b style={{ color: palette.text }}>{cleanDays}</b>
            </div>
            <div className="legend">
                <div className="legendItem">
                    <span className="legendSwatch" style={{ background: palette.accent, border: "none" }} />
                    checked = clean day
                </div>
                <div className="legendItem">
                    <span className="legendSwatch" style={{ background: "transparent" }} />
                    unchecked = relapse / not started / future
                </div>
            </div>
        </div>
    );
}
