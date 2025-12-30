import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface ModalProps {
    open: boolean;
    title: string;
    children: ReactNode;
    onClose: () => void;
}

export function Modal({ open, title, children, onClose }: ModalProps) {
    const panelRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="modalOverlay"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => {
                if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
            }}
        >
            <div ref={panelRef} className="modalPanel">
                <div className="modalHeader">
                    <div className="modalTitle">{title}</div>
                    <button className="btn btnGhost" onClick={onClose} aria-label="Close" type="button">
                        ✕
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
