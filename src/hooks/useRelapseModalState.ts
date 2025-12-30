import { useState, useMemo } from "react";
import { parseISODate, toISODate } from "../utils/dateUtils";

export function useRelapseModalState() {
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedISO, setSelectedISO] = useState<string | null>(null);
    const selectedDate = useMemo(() => (selectedISO ? parseISODate(selectedISO) : null), [selectedISO]);

    const openDay = (d: Date, isDateDisabled: (d: Date) => boolean) => {
        if (isDateDisabled(d)) return;
        setSelectedISO(toISODate(d));
        setModalOpen(true);
    };

    const close = () => setModalOpen(false);

    return {
        modalOpen,
        selectedISO,
        selectedDate,
        openDay,
        close,
    };
}
