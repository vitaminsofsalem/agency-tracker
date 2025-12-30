import { useEffect, useRef, useState } from "react";
import type { SubstanceId } from "../../types";
import { SUBSTANCES } from "../../constants";

interface SubstanceDropdownProps {
    paletteBorder: string;
    palettePanel: string;
    substanceId: SubstanceId;
    setSubstanceId: (id: SubstanceId) => void;
}

export function SubstanceDropdown({
    paletteBorder,
    palettePanel,
    substanceId,
    setSubstanceId,
}: SubstanceDropdownProps) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    const selected = SUBSTANCES.find((s) => s.id === substanceId) ?? SUBSTANCES[0];

    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (!open) return;
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (!open) return;
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("mousedown", onDown);
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("mousedown", onDown);
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div className="selectWrap" ref={wrapRef} style={{ position: "relative" }}>
            <div className="label">Track</div>
            <button
                className="customSelect"
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                {selected.label}
                <span className="chevron" />
            </button>

            {open && (
                <div className="selectMenu" role="listbox" aria-label="Substance">
                    {SUBSTANCES.map((s) => (
                        <button
                            key={s.id}
                            type="button"
                            role="option"
                            aria-selected={s.id === substanceId}
                            className={`selectItem ${s.id === substanceId ? "active" : ""}`}
                            onClick={() => {
                                setSubstanceId(s.id);
                                setOpen(false);
                            }}
                            style={s.id === substanceId ? { background: palettePanel } : undefined}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            )}

            <style>{`
        .customSelect{border:1px solid ${paletteBorder};}
        .selectMenu{border:1px solid ${paletteBorder};}
      `}</style>
        </div>
    );
}
