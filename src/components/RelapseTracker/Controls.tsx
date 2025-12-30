import { SubstanceDropdown } from "../ui/SubstanceDropdown";
import { MIN_YEAR } from "../../constants";
import type { SubstanceId } from "../../types";
import type { Palette } from "../../utils/paletteUtils";

interface ControlsProps {
    year: number;
    setYear: (year: number | ((y: number) => number)) => void;
    substanceId: SubstanceId;
    setSubstanceId: (id: SubstanceId) => void;
    palette: Palette;
}

export function Controls({ year, setYear, substanceId, setSubstanceId, palette }: ControlsProps) {
    return (
        <div className="controlsRow">
            <div className="yearNav">
                <button
                    className="btn"
                    disabled={year <= MIN_YEAR}
                    onClick={() => setYear((y: number) => Math.max(MIN_YEAR, y - 1))}
                    title={year <= MIN_YEAR ? `Earliest year is ${MIN_YEAR}` : "Previous year"}
                    type="button"
                >
                    ← Prev
                </button>
                <div className="yearBadge">{year}</div>
                <button className="btn" onClick={() => setYear((y: number) => y + 1)} title="Next year" type="button">
                    Next →
                </button>
            </div>

            <SubstanceDropdown
                paletteBorder={palette.border}
                palettePanel={palette.panel}
                substanceId={substanceId}
                setSubstanceId={setSubstanceId}
            />
        </div>
    );
}
