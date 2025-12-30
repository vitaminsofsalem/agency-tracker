import { Modal } from "../ui/Modal";
import { formatPretty } from "../../utils/dateUtils";
import type { Palette } from "../../utils/paletteUtils";

interface RelapseModalProps {
    open: boolean;
    onClose: () => void;
    selectedDate: Date | null;
    selectedISO: string | null;
    undoRelapse: (iso: string) => void;
    markRelapse: (iso: string) => void;
    palette: Palette;
}

export function RelapseModal({
    open,
    onClose,
    selectedDate,
    selectedISO,
    undoRelapse,
    markRelapse,
    palette,
}: RelapseModalProps) {
    return (
        <Modal
            open={open}
            title={selectedDate ? `Did you relapse on ${formatPretty(selectedDate)}?` : "Did you relapse?"}
            onClose={onClose}
        >
            <div className="modalBody">
                Choose <b style={{ color: palette.text }}>Yes</b> to mark that day as a relapse (unchecked). Choose{" "}
                <b style={{ color: palette.text }}>No</b> to leave it as-is.
            </div>
            <div className="modalActions">
                <button
                    className="btn btnPrimary"
                    title="Undo relapse log for this day (re-check it)"
                    onClick={() => {
                        if (selectedISO) {
                            undoRelapse(selectedISO);
                            onClose();
                        }
                    }}
                >
                    Undo (re-check)
                </button>
                <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn" onClick={onClose}>
                        No
                    </button>
                    <button
                        className="btn btnDanger"
                        onClick={() => {
                            if (selectedISO) {
                                markRelapse(selectedISO);
                                onClose();
                            }
                        }}
                    >
                        Yes
                    </button>
                </div>
            </div>
        </Modal>
    );
}
