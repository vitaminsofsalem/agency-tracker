import { Pill } from "../ui/Pill";
import { formatPretty } from "../../utils/dateUtils";
import type { Substance } from "../../types";

interface HeaderProps {
    substance: Substance | undefined;
    streakStart: Date;
    streak: number;
    relapseCount: number;
}

export function Header({ substance, streakStart, streak, relapseCount }: HeaderProps) {
    return (
        <div className="headerTop">
            <div className="title">Relapse Tracker</div>
            <div className="subtitle">Year grid · 1 day = 1 checkbox · Supabase persistence</div>
            <div className="pillRow">
                <Pill>
                    Substance: <b>{substance?.label || "..."}</b>
                </Pill>
                <Pill>
                    Streak start: <b>{formatPretty(streakStart)}</b>
                </Pill>
                <Pill>
                    Current streak: <b>{streak} day{streak === 1 ? "" : "s"}</b>
                </Pill>
                <Pill>
                    Relapses logged: <b>{relapseCount}</b>
                </Pill>
            </div>
        </div>
    );
}
