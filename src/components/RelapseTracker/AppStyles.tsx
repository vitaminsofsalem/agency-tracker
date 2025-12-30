import type { Palette } from "../../utils/paletteUtils";

export function AppStyles({ palette }: { palette: Palette }) {
  return (
    <style>{`
        :root {
          --cell-size: 24px;
          --grid-gap: 4px;
        }

        @media (max-width: 520px) {
          :root {
            --cell-size: 22px;
            --grid-gap: 4px;
          }
        }

        @media (max-width: 400px) {
          :root {
            --cell-size: 24px;
            --grid-gap: 6px;
          }
        }

        *{box-sizing:border-box}
        button,input{font-family:inherit}
        .app{min-height:100vh; padding:24px 16px; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;}
        .container{max-width:1100px; margin:0 auto; animation: fadeUp 420ms cubic-bezier(.2,.9,.2,1) both;}
        @keyframes fadeUp{from{opacity:0; transform:translateY(10px);} to{opacity:1; transform:translateY(0);} }

        .headerTop{text-align:center;}
        .controlsRow{margin-top:14px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;}
        .logoutFixed{position:fixed; top:16px; right:16px; z-index:30; border-radius:14px; border:1px solid ${palette.border}; background:${palette.panel2}; color:${palette.text}; padding:8px 12px; font-size:13px; cursor:pointer; transition: transform 120ms ease, background 120ms ease, filter 120ms ease;}
        .logoutFixed:hover{background:${palette.panel}; transform:translateY(-1px); filter:brightness(1.08);}
        .title{font-size:22px; font-weight:700; letter-spacing:0.2px;}
        .subtitle{font-size:13px; color:${palette.muted}; margin-top:6px;}
        .pillRow{display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; justify-content: center;}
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
        .label{font-size:13px; color:${palette.muted}; white-space: nowrap;}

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

        .grid{margin-top:12px; display:grid; gap:var(--grid-gap); justify-content:center; width:100%; position: relative;}
        .gridLoading{position: absolute; inset: 0; background: rgba(0,0,0,0.4); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; z-index: 10; border-radius: 8px;}

        .cell{position:relative; width:var(--cell-size); height:var(--cell-size); border-radius:8px; border:1px solid rgba(255,255,255,0.32); background: rgba(0,0,0,0.22); display:flex; align-items:center; justify-content:center; cursor:pointer; transition: transform 120ms ease, opacity 250ms ease;}
        .cell:hover{transform: scale(1.10);} 
        .cell:active{transform: scale(0.96);} 
        .cellDisabled{opacity:0.30; cursor:not-allowed;} 
        .cellDisabled:hover{transform:none;} 

        .cellDot{width:calc(var(--cell-size) / 2); height:calc(var(--cell-size) / 2); border-radius:5px; display:block; transition: all 120ms ease;}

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

        @media (max-width: 600px) {
          .controlsRow {
            flex-direction: column;
            align-items: stretch;
          }
          .yearNav {
            justify-content: center;
          }
          .selectWrap {
            min-width: 100%;
            flex: 1;
          }
          .customSelect {
            flex: 1;
          }
          .logoutFixed {
            top: auto;
            bottom: 16px;
            right: 16px;
          }
          .statsRow {
            flex-direction: column;
            align-items: center;
            text-align: center;
          }
          .legend {
            justify-content: center;
          }
        }
      `}</style>
  );
}
