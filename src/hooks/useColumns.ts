import { useState, useEffect } from "react";

export function useColumns() {
    const [columns, setColumns] = useState(22);

    useEffect(() => {
        const compute = () => {
            const w = window.innerWidth;
            if (w < 400) return 10;
            if (w < 520) return 14;
            if (w < 740) return 18;
            if (w < 1100) return 22;
            return 26;
        };
        const apply = () => setColumns(compute());
        apply();
        window.addEventListener("resize", apply);
        return () => window.removeEventListener("resize", apply);
    }, []);

    return columns;
}
