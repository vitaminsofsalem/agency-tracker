import { CheckboxCell } from "../ui/CheckboxCell";
import { Spinner } from "../ui/Spinner";
import { toISODate, formatPretty } from "../../utils/dateUtils";
import type { Palette } from "../../utils/paletteUtils";

interface YearGridProps {
    dates: Date[];
    columns: number;
    loading: boolean;
    revealCount: number;
    palette: Palette;
    isDateDisabled: (d: Date) => boolean;
    isChecked: (d: Date) => boolean;
    openDay: (d: Date) => void;
}

export function YearGrid({
    dates,
    columns,
    loading,
    revealCount,
    palette,
    isDateDisabled,
    isChecked,
    openDay,
}: YearGridProps) {
    return (
        <div
            className="grid"
            style={{
                gridTemplateColumns: `repeat(${columns}, var(--cell-size))`,
            }}
        >
            {loading && (
                <div className="gridLoading">
                    <Spinner palette={palette} label="Fetching data..." />
                </div>
            )}
            {dates.map((d, idx) => {
                const iso = toISODate(d);
                const disabled = isDateDisabled(d);
                const checked = isChecked(d);
                const show = idx < revealCount;

                return (
                    <CheckboxCell
                        key={iso}
                        title={formatPretty(d)}
                        checked={checked}
                        disabled={disabled}
                        show={show}
                        accent={palette.accent}
                        onClick={() => openDay(d)}
                    />
                );
            })}
        </div>
    );
}
