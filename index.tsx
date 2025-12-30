import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * Relapse Tracker – Year Grid (frontend-only)
 *
 * Notes:
 * - No Tailwind dependency (plain CSS in <style>)
 * - MIN_YEAR = 2025 (years before are inaccessible)
 * - Custom dropdown (so the menu itself can have border-radius)
 */

const MIN_YEAR = 2025;

type SubstanceId = "hash" | "acid" | "nicotine" | "porn_fap";

type Substance = {
  id: SubstanceId;
  label: string;
  lastUseISO: string; // YYYY-MM-DD
};

type RelapsesMap = Record<string, true>; // isoDate -> true

const SUBSTANCES: Substance[] = [
  { id: "hash", label: "Hash", lastUseISO: "2025-12-12" },
  { id: "acid", label: "Acid", lastUseISO: "2025-12-18" },
  { id: "nicotine", label: "Nicotine", lastUseISO: "2025-12-18" },
  { id: "porn_fap", label: "Porn + Masturbation", lastUseISO: "2025-12-24" },
];

// ---------- date utils ----------

function toISODate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function startOfYear(year: number): Date {
  return new Date(year, 0, 1);
}

function daysInYear(year: number): number {
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function formatPretty(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

// ---------- persistence (local) ----------

function storageKey(substanceId: SubstanceId, year: number): string {
  return `relapseTracker:v1:${substanceId}:${year}`;
}

function loadRelapses(substanceId: SubstanceId, year: number): RelapsesMap {
  try {
    const raw = localStorage.getItem(storageKey(substanceId, year));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as RelapsesMap) : {};
  } catch {
    return {};
  }
}

function saveRelapses(substanceId: SubstanceId, year: number, relapsesMap: RelapsesMap): void {
  try {
    localStorage.setItem(storageKey(substanceId, year), JSON.stringify(relapsesMap));
  } catch {
    // ignore
  }
}

// ---------- palette ----------

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h} ${s}% ${l}%)`;
}

function genPalette(seed: number) {
  const base = ((seed % 360) + 360) % 360;
  const a = base;
  const b = (base + 140) % 360;
  const c = (base + 260) % 360;
  return {
    bg1: hsl(a, 70, 10),
    bg2: hsl(b, 70, 8),
    panel: "rgba(0,0,0,0.38)",
    panel2: "rgba(0,0,0,0.28)",
    border: "rgba(255,255,255,0.18)",
    text: "rgba(255,255,255,0.95)",
    muted: "rgba(255,255,255,0.72)",
    accent: hsl(c, 90, 62),
    accent2: hsl(b, 85, 58),
    danger: "hsl(0 82% 58%)",
  } as const;
}

// ---------- UI primitives ----------

function Pill({ children }: { children: React.ReactNode }) {
  return <span className="pill">{children}</span>;
}

function Modal({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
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

function CheckboxCell({
  title,
  checked,
  disabled,
  show,
  accent,
  onClick,
}: {
  title: string;
  checked: boolean;
  disabled: boolean;
  show: boolean;
  accent: string;
  onClick: () => void;
}) {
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

// ---------- Custom dropdown (rounded menu) ----------

function SubstanceDropdown({
  paletteBorder,
  palettePanel,
  substanceId,
  setSubstanceId,
}: {
  paletteBorder: string;
  palettePanel: string;
  substanceId: SubstanceId;
  setSubstanceId: (id: SubstanceId) => void;
}) {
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

export default function RelapseTrackerApp() {
  const AUTH_PIN = "9009";

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  // ---- super-basic auth gate (frontend only) ----
  const [isAuthed, setIsAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("rt_authed") === "1";
    } catch {
      return false;
    }
  });
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [shake, setShake] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthed) return;
    try {
      sessionStorage.setItem("rt_authed", "1");
    } catch {
      // ignore
    }
  }, [isAuthed]);

  function attemptLogin() {
    if (pin.trim() === AUTH_PIN) {
      setPinError("");
      setIsAuthed(true);
      setPin("");
      return;
    }
    setPinError("Wrong PIN");
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  }

  function logout() {
    setIsAuthed(false);
    setPin("");
    setPinError("");
    try {
      sessionStorage.removeItem("rt_authed");
    } catch {
      // ignore
    }
  }

  // ---- app state ----
  const [substanceId, setSubstanceId] = useState<SubstanceId>(SUBSTANCES[0].id);
  const [year, setYear] = useState<number>(Math.max(today.getFullYear(), MIN_YEAR));

  // Responsive columns
  const [columns, setColumns] = useState(22);
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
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

  // Palette drift
  const [paletteSeed, setPaletteSeed] = useState(210);
  const palette = useMemo(() => genPalette(paletteSeed), [paletteSeed]);
  useEffect(() => {
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const elapsed = Date.now() - t0;
      setPaletteSeed((prev) => (prev + 0.25 + Math.sin(elapsed / 5000) * 0.04) % 360);
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  const substance = useMemo(() => {
    return SUBSTANCES.find((s) => s.id === substanceId) || SUBSTANCES[0];
  }, [substanceId]);

  // You said these were the last days. First clean checkbox is the next day.
  const streakStart = useMemo(() => addDays(parseISODate(substance.lastUseISO), 1), [substance.lastUseISO]);

  const [relapses, setRelapses] = useState<RelapsesMap>(() => loadRelapses(substanceId, year));
  useEffect(() => {
    setRelapses(loadRelapses(substanceId, year));
  }, [substanceId, year]);
  useEffect(() => {
    saveRelapses(substanceId, year, relapses);
  }, [substanceId, year, relapses]);

  const dates = useMemo(() => {
    const n = daysInYear(year);
    const start = startOfYear(year);
    return Array.from({ length: n }, (_, i) => addDays(start, i));
  }, [year]);

  // Reveal animation
  const [revealCount, setRevealCount] = useState(0);
  useEffect(() => {
    let raf = 0;
    let i = 0;
    const n = dates.length;
    const stepMs = clamp(1500 / Math.max(n, 1), 2, 14);
    let last = performance.now();

    const tick = (t: number) => {
      const dt = t - last;
      if (dt >= stepMs) {
        const inc = Math.max(1, Math.floor(dt / stepMs));
        i = Math.min(n, i + inc);
        setRevealCount(i);
        last = t;
      }
      if (i < n) raf = requestAnimationFrame(tick);
    };

    setRevealCount(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [substanceId, year, dates.length]);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedISO, setSelectedISO] = useState<string | null>(null);
  const selectedDate = useMemo(() => (selectedISO ? parseISODate(selectedISO) : null), [selectedISO]);

  const isDateDisabled = (d: Date) => d > today || d < streakStart;
  const isChecked = (d: Date) => {
    if (isDateDisabled(d)) return false;
    return !relapses[toISODate(d)];
  };

  const stats = useMemo(() => {
    let eligibleDays = 0;
    let cleanDays = 0;
    let relapseCount = 0;

    for (const d of dates) {
      if (isDateDisabled(d)) continue;
      eligibleDays++;
      const iso = toISODate(d);
      if (relapses[iso]) relapseCount++;
      else cleanDays++;
    }

    // current streak: walk backwards from today until relapse or before start
    let streak = 0;
    for (let idx = dates.length - 1; idx >= 0; idx--) {
      const d = dates[idx];
      if (d > today) continue;
      if (d < streakStart) break;
      const iso = toISODate(d);
      if (relapses[iso]) break;
      streak++;
    }

    return { eligibleDays, cleanDays, relapseCount, streak };
  }, [dates, relapses, today, streakStart]);

  const markRelapse = (iso: string) => {
    setRelapses((prev) => ({ ...prev, [iso]: true }));
  };

  const unmarkRelapse = (iso: string) => {
    setRelapses((prev) => {
      const next = { ...prev };
      delete next[iso];
      return next;
    });
  };

  const openDay = (d: Date) => {
    if (isDateDisabled(d)) return;
    setSelectedISO(toISODate(d));
    setModalOpen(true);
  };

  const gradientStyle = {
    background: `radial-gradient(1100px 800px at 10% 0%, ${palette.accent}22, transparent 62%),
                 radial-gradient(1100px 800px at 90% 20%, ${palette.accent2}18, transparent 62%),
                 linear-gradient(135deg, ${palette.bg1}, ${palette.bg2})`,
  };

  // minimal sanity checks (acts like tiny “tests” in dev)
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const leap = daysInYear(2024) === 366;
    const normal = daysInYear(2025) === 365;
    if (!leap || !normal) {
      // eslint-disable-next-line no-console
      console.warn("daysInYear sanity check failed", { leap, normal });
    }
  }, []);

  // If not authed, show login gate.
  if (!isAuthed) {
    return (
      <div
        className="app"
        style={{ ...gradientStyle, backgroundColor: "#070A10", color: palette.text, colorScheme: "dark" }}
      >
        <style>{`
          *{box-sizing:border-box}
          button,input{font-family:inherit}
          .app{min-height:100vh; padding:24px 16px; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;}

          .loginWrap{max-width:520px; margin:0 auto; min-height:calc(100vh - 48px); display:flex; align-items:center; justify-content:center;}
          .loginCard{width:100%; border-radius:22px; border:1px solid ${palette.border}; background:${palette.panel2}; box-shadow: 0 40px 120px rgba(0,0,0,0.55); backdrop-filter: blur(12px); padding:18px; transform-origin:center; animation: popIn 520ms cubic-bezier(.2,.9,.2,1) both; text-align:center;}

          @keyframes popIn{from{opacity:0; transform: translateY(14px) scale(.98);} to{opacity:1; transform: translateY(0) scale(1);} }
          @keyframes shimmer{0%{transform:translateX(-60%);} 100%{transform:translateX(160%);} }
          @keyframes shake{0%,100%{transform:translateX(0)} 20%{transform:translateX(-10px)} 40%{transform:translateX(10px)} 60%{transform:translateX(-8px)} 80%{transform:translateX(8px)} }

          .loginTitle{font-size:20px; font-weight:800; letter-spacing:.2px; text-align:center;}
          .loginSub{display:none;}

          .pinRow{margin-top:14px; display:flex; flex-direction:column; gap:12px; align-items:center; justify-content:center;}
          .pinInput{flex:1; border-radius:14px; border:1px solid ${palette.border}; background:#000; color:#fff; padding:10px 12px; font-size:16px; letter-spacing:6px; text-align:center; outline:none; transition: box-shadow 140ms ease, transform 140ms ease;}
          .pinInput:focus{box-shadow:0 0 0 3px rgba(255,255,255,0.10);}

          .btn{border:1px solid ${palette.border}; background:${palette.panel2}; color:${palette.text}; padding:10px 14px; border-radius:14px; cursor:pointer; font-size:13px; transition: transform 140ms ease, filter 140ms ease, background 140ms ease;}
          .btn:hover{transform:translateY(-1px); filter:brightness(1.08); background:${palette.panel};}
          .btn:active{transform:translateY(0) scale(.98)}

          .btnAccent{border-color:transparent; background:${palette.accent}; color:#0b0b0b; font-weight:800;}
          .btnAccent:hover{background:${palette.accent}; filter:brightness(1.05);} 

          .err{margin-top:10px; color:${palette.danger}; font-size:13px;}

          
          .shake{animation: shake 420ms ease-in-out;}
        `}</style>

        <div className="loginWrap">
          <div className={`loginCard ${shake ? "shake" : ""}`}>
            <div>
              <div className="loginTitle">Enter PIN</div>

            </div>

            <div className="pinRow">
              <input
                className="pinInput"
                inputMode="numeric"
                pattern="[0-9]*"
                type="password"
                placeholder="••••"
                value={pin}
                onChange={(e) => {
                  setPinError("");
                  const v = e.target.value.replace(/[^0-9]/g, "");
                  setPin(v.slice(0, 8));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") attemptLogin();
                }}
                aria-label="PIN"
                autoFocus
              />
              <button className="btn btnAccent" type="button" onClick={attemptLogin}>
                Unlock
              </button>
            </div>

            {pinError ? <div className="err">{pinError}</div> : null}
          </div>
        </div>
      </div>
    );
  }

  // Authed view
  return (
    <div
      className="app"
      style={{ ...gradientStyle, backgroundColor: "#070A10", color: palette.text, colorScheme: "dark" }}
    >
      <style>{`
        *{box-sizing:border-box}
        button{font-family:inherit}
        .app{min-height:100vh; padding:24px 16px; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;}
        .container{max-width:1100px; margin:0 auto; animation: fadeUp 420ms cubic-bezier(.2,.9,.2,1) both;}
        @keyframes fadeUp{from{opacity:0; transform:translateY(10px);} to{opacity:1; transform:translateY(0);} }

        .headerTop{text-align:center;}
        .controlsRow{margin-top:14px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;}
        .logoutFixed{position:fixed; top:16px; right:16px; z-index:30; border-radius:14px; border:1px solid ${palette.border}; background:${palette.panel2}; color:${palette.text}; padding:8px 12px; font-size:13px; cursor:pointer; transition: transform 120ms ease, background 120ms ease, filter 120ms ease;}
        .logoutFixed:hover{background:${palette.panel}; transform:translateY(-1px); filter:brightness(1.08);}
        .title{font-size:22px; font-weight:700; letter-spacing:0.2px;}
        .subtitle{font-size:13px; color:${palette.muted}; margin-top:6px;}
        .pillRow{display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;}
        .pill{display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:999px; border:1px solid ${palette.border}; background:${palette.panel2}; font-size:12px; color:${palette.text};}

                .yearNav{display:flex; align-items:center; gap:8px;}

        .btn{border:1px solid ${palette.border}; background:${palette.panel2}; color:${palette.text}; padding:8px 12px; border-radius:14px; font-size:13px; cursor:pointer; transition: transform 120ms ease, background 120ms ease, filter 120ms ease;}
        .btn:hover{background:${palette.panel}; transform: translateY(-1px); filter: brightness(1.08);}
        .btn:active{transform: translateY(0px) scale(0.98);}
        .btn:disabled{opacity:0.5; cursor:not-allowed;}
        .btnPrimary{border-color:transparent; background:${palette.accent}; color:#0b0b0b; font-weight:700;} 
        .btnPrimary:hover{background:${palette.accent}; filter:brightness(1.05);} 
        .btnDanger{border-color:transparent; background:${palette.danger}; color:#0b0b0b; font-weight:700;} 
        .btnDanger:hover{background:${palette.danger}; filter:brightness(1.05);} 
        .btnGhost{background:transparent;}

        .yearBadge{padding:8px 14px; border-radius:14px; border:1px solid ${palette.border}; background:${palette.panel2}; font-weight:700;}

        .selectWrap{display:flex; align-items:center; gap:8px;}
        .label{font-size:13px; color:${palette.muted};}

        .customSelect{
          min-width:220px;
          display:flex; align-items:center; justify-content:space-between;
          gap:12px;
          padding:8px 14px;
          border-radius:14px;
          border:1px solid ${palette.border};
          background:#000000;
          color:#ffffff;
          cursor:pointer;
          font-size:13px;
          transition: background 120ms ease, transform 120ms ease;
        }
        .customSelect:hover{background:#050505; transform:translateY(-1px)}

        .chevron{
          width:6px; height:6px;
          border-right:2px solid rgba(255,255,255,0.8);
          border-bottom:2px solid rgba(255,255,255,0.8);
          transform:rotate(45deg) translateY(-1px);
        }

        .selectMenu{
          position:absolute;
          top:100%; left:0;
          margin-top:6px;
          width:100%;
          background:#000000;
          border:1px solid ${palette.border};
          border-radius:14px;
          overflow:hidden;
          box-shadow:0 20px 60px rgba(0,0,0,0.6);
          z-index:20;
        }

        .selectItem{
          width:100%;
          text-align:left;
          padding:10px 14px;
          color:#ffffff;
          font-size:13px;
          cursor:pointer;
          border:0;
          background:transparent;
          transition: background 100ms ease;
        }
        .selectItem:hover{background:#0a0a0a}
        .selectItem.active{background:${palette.panel};}

        .panel{margin-top:18px; border:1px solid ${palette.border}; background:${palette.panel2}; border-radius:22px; padding:14px; box-shadow: 0 30px 80px rgba(0,0,0,0.35); backdrop-filter: blur(12px);}
        .panelTop{display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;}
        .hint{font-size:13px; color:${palette.muted};}

        .grid{margin-top:12px; display:grid; gap:4px; justify-content:center; width:100%;}

        .cell{position:relative; width:24px; height:24px; border-radius:8px; border:1px solid rgba(255,255,255,0.32); background: rgba(0,0,0,0.22); display:flex; align-items:center; justify-content:center; cursor:pointer; transition: transform 120ms ease, opacity 250ms ease;}
        .cell:hover{transform: scale(1.10);} 
        .cell:active{transform: scale(0.96);} 
        .cellDisabled{opacity:0.30; cursor:not-allowed;} 
        .cellDisabled:hover{transform:none;} 

        .cellDot{width:12px; height:12px; border-radius:5px; display:block; transition: all 120ms ease;}

        .tooltip{position:absolute; left:50%; top:-38px; transform: translateX(-50%); background: rgba(0,0,0,0.78); border:1px solid rgba(255,255,255,0.12); padding:6px 8px; border-radius:10px; font-size:12px; color: rgba(255,255,255,0.92); white-space:nowrap; pointer-events:none; opacity:0; transition: opacity 120ms ease;}
        .cell:hover .tooltip{opacity:1;}

        .cellHide{opacity:0; transform: scale(0.92);} 
        .cellShow{opacity:1; transform: scale(1);} 

        .statsRow{margin-top:12px; display:flex; gap:10px; align-items:center; justify-content:space-between; flex-wrap:wrap;}
        .legend{display:flex; gap:14px; flex-wrap:wrap;}
        .legendItem{display:flex; gap:8px; align-items:center; color:${palette.muted}; font-size:13px;}
        .legendSwatch{width:12px; height:12px; border-radius:4px; border:1px solid rgba(255,255,255,0.18);}

        .modalOverlay{position:fixed; inset:0; background: rgba(0,0,0,0.62); display:flex; align-items:center; justify-content:center; padding:16px; z-index:50;}
        .modalPanel{width:100%; max-width:460px; border-radius:18px; border:1px solid ${palette.border}; background: rgba(20,20,20,0.70); backdrop-filter: blur(14px); padding:14px; box-shadow: 0 40px 120px rgba(0,0,0,0.55);}
        .modalHeader{display:flex; align-items:flex-start; justify-content:space-between; gap:12px;}
        .modalTitle{font-size:16px; font-weight:800;}
        .modalBody{margin-top:10px; color:${palette.muted}; font-size:13px; line-height:1.5;}
        .modalActions{margin-top:14px; display:flex; gap:8px; justify-content:space-between; align-items:center;}
      `}</style>

      <button className="logoutFixed" type="button" onClick={logout} title="Log out">
        Logout
      </button>

      <div className="container">
        <div className="headerTop">
          <div className="title">Relapse Tracker</div>
          <div className="subtitle">Year grid · 1 day = 1 checkbox · local persistence for now</div>
          <div className="pillRow">
            <Pill>
              Substance: <b>{substance.label}</b>
            </Pill>
            <Pill>
              Streak start: <b>{formatPretty(streakStart)}</b>
            </Pill>
            <Pill>
              Current streak: <b>{stats.streak} day{stats.streak === 1 ? "" : "s"}</b>
            </Pill>
            <Pill>
              Relapses logged: <b>{stats.relapseCount}</b>
            </Pill>
          </div>
        </div>

        <div className="controlsRow">
          <div className="yearNav">
            <button
              className="btn"
              disabled={year <= MIN_YEAR}
              onClick={() => setYear((y) => Math.max(MIN_YEAR, y - 1))}
              title={year <= MIN_YEAR ? `Earliest year is ${MIN_YEAR}` : "Previous year"}
              type="button"
            >
              ← Prev
            </button>
            <div className="yearBadge">{year}</div>
            <button className="btn" onClick={() => setYear((y) => y + 1)} title="Next year" type="button">
              Next →
            </button>
          </div>

          <SubstanceDropdown
            paletteBorder={palette.border}
            palettePanel={palette.panel}
            substanceId={substanceId}
            setSubstanceId={(id) => setSubstanceId(id)}
          />
        </div>

        <div className="panel">
          <div className="panelTop">
            <div className="hint">Hover any box to see the date. Click an eligible day to log a relapse.</div>
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${columns}, 24px)`,
            }}
          >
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

          <div className="statsRow">
            <div style={{ color: palette.muted, fontSize: 13 }}>
              Eligible days: <b style={{ color: palette.text }}>{stats.eligibleDays}</b> · Clean days:{" "}
              <b style={{ color: palette.text }}>{stats.cleanDays}</b>
            </div>
            <div className="legend">
              <div className="legendItem">
                <span className="legendSwatch" style={{ background: palette.accent, border: "none" }} />
                checked = clean day
              </div>
              <div className="legendItem">
                <span className="legendSwatch" style={{ background: "transparent" }} />
                unchecked = relapse / not started / future
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={selectedDate ? `Did you relapse on ${formatPretty(selectedDate)}?` : "Did you relapse?"}
        onClose={() => setModalOpen(false)}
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
              if (selectedISO) unmarkRelapse(selectedISO);
              setModalOpen(false);
            }}
            type="button"
          >
            Undo (re-check)
          </button>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" onClick={() => setModalOpen(false)} type="button">
              No
            </button>
            <button
              className="btn btnDanger"
              onClick={() => {
                if (selectedISO) markRelapse(selectedISO);
                setModalOpen(false);
              }}
              type="button"
            >
              Yes
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
