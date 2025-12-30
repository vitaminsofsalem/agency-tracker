import type { Palette } from "../../utils/paletteUtils";

interface SpinnerProps {
    palette: Palette;
    size?: number;
    label?: string;
}

export function Spinner({ palette, size = 24, label }: SpinnerProps) {
    return (
        <div className="spinnerWrap">
            <div
                className="spinner"
                style={{
                    width: size,
                    height: size,
                    borderColor: `${palette.text}22`,
                    borderTopColor: palette.accent
                }}
            />
            {label && <div className="spinnerLabel">{label}</div>}
            <style>{`
        .spinnerWrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        .spinner {
          border: 3px solid;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spinnerLabel {
          font-size: 13px;
          color: ${palette.muted};
          font-weight: 500;
        }
      `}</style>
        </div>
    );
}
