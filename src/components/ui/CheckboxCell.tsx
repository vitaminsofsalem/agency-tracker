
interface CheckboxCellProps {
    title: string;
    checked: boolean;
    disabled: boolean;
    show: boolean;
    accent: string;
    onClick: () => void;
}

export function CheckboxCell({
    title,
    checked,
    disabled,
    show,
    accent,
    onClick,
}: CheckboxCellProps) {
    return (
        <button
            type="button"
            className={`cell ${show ? "cellShow" : "cellHide"} ${disabled ? "cellDisabled" : ""}`}
            title={title}
            onClick={onClick}
            disabled={disabled}
            style={{ borderColor: checked ? accent : "rgba(255,255,255,0.35)" }}
            aria-pressed={checked}
        >
            <span
                className="cellDot"
                style={{
                    background: checked ? accent : "transparent",
                    boxShadow: checked ? `0 0 0 1px rgba(0,0,0,0.25), 0 10px 26px ${accent}33` : "none",
                }}
            />
            <span className="tooltip">{title}</span>
        </button>
    );
}
