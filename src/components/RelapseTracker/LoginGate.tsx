import { useState } from "react";
import type { Palette } from "../../utils/paletteUtils";
import supabase from "../../lib/supabase";
import { Spinner } from "../ui/Spinner";

interface LoginGateProps {
    palette: Palette;
}

export function LoginGate({
    palette,
}: LoginGateProps) {
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [step, setStep] = useState<"email" | "code">("email");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [shake, setShake] = useState(false);

    const triggerShake = () => {
        setShake(true);
        setTimeout(() => setShake(false), 450);
    };

    const handleSendCode = async () => {
        if (!email) return;
        setLoading(true);
        setError("");
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: true }
        });
        setLoading(false);
        if (error) {
            setError(error.message);
            triggerShake();
        } else {
            setStep("code");
        }
    };

    const handleVerifyCode = async () => {
        if (!code) return;
        setLoading(true);
        setError("");
        const { error } = await supabase.auth.verifyOtp({
            email,
            token: code,
            type: "email"
        });
        setLoading(false);
        if (error) {
            setError(error.message);
            triggerShake();
        }
    };

    return (
        <div className="loginWrap">
            <style>{`
        button,input{font-family:inherit}

        .loginWrap{width: 100%; max-width:420px; margin:0 auto; min-height: 100vh; display: flex; align-items: center; justify-content: center;}
        .loginCard{width:100%; border-radius:22px; border:1px solid ${palette.border}; background:${palette.panel2}; box-shadow: 0 40px 120px rgba(0,0,0,0.55); backdrop-filter: blur(12px); padding:24px; transform-origin:center; animation: popIn 520ms cubic-bezier(.2,.9,.2,1) both; text-align:center;}

        @keyframes popIn{from{opacity:0; transform: translateY(14px) scale(.98);} to{opacity:1; transform: translateY(0) scale(1);} }
        @keyframes shake{0%,100%{transform:translateX(0)} 20%{transform:translateX(-10px)} 40%{transform:translateX(10px)} 60%{transform:translateX(-8px)} 80%{transform:translateX(8px)} }

        .loginTitle{font-size:24px; font-weight:800; letter-spacing:.2px; text-align:center; margin-bottom: 8px;}
        .loginSub{font-size:14px; color:${palette.muted}; margin-bottom: 24px;}
        .inputRow{margin-top:14px; display:flex; flex-direction:column; gap:12px; align-items:stretch; justify-content:center;}
        .loginInput{border-radius:14px; border:1px solid ${palette.border}; background:#000; color:#fff; padding:12px 16px; font-size:16px; text-align:center; outline:none; transition: box-shadow 140ms ease, transform 140ms ease;}
        .loginInput:focus{box-shadow:0 0 0 3px rgba(255,255,255,0.10);}
        .codeInput{letter-spacing: 8px; font-weight: 800;}

        .btn{border:1px solid ${palette.border}; background:${palette.panel2}; color:${palette.text}; padding:12px 14px; border-radius:14px; cursor:pointer; font-size:15px; font-weight: 600; transition: transform 140ms ease, filter 140ms ease, background 140ms ease;}
        .btn:hover:not(:disabled){transform:translateY(-1px); filter:brightness(1.08); background:${palette.panel};}
        .btn:active:not(:disabled){transform:translateY(0) scale(.98)}
        .btn:disabled{opacity: 0.5; cursor: not-allowed;}

        .btnAccent{border-color:transparent; background:${palette.accent}; color:#0b0b0b; font-weight:800;}
        .btnAccent:hover:not(:disabled){background:${palette.accent}; filter:brightness(1.05);} 

        .err{margin-top:16px; color:${palette.danger}; font-size:14px;}
        .shake{animation: shake 420ms ease-in-out;}
        .backBtn{margin-top: 16px; background: transparent; border: none; color: ${palette.muted}; cursor: pointer; font-size: 13px;}
        .backBtn:hover{color: ${palette.text}; text-decoration: underline;}
        
        .btnContent {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        @media (max-width: 480px) {
          .loginCard {
            padding: 20px 16px;
          }
          .loginTitle {
            font-size: 20px;
          }
        }
      `}</style>

            <div className="loginWrap">
                <div className={`loginCard ${shake ? "shake" : ""}`}>
                    <div className="loginTitle">Relapse Tracker</div>
                    <div className="loginSub">
                        {step === "email" ? "Enter your email to receive a login code" : `Enter the 6-digit code sent to ${email}`}
                    </div>

                    <div className="inputRow">
                        {step === "email" ? (
                            <>
                                <input
                                    className="loginInput"
                                    type="email"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSendCode()}
                                    disabled={loading}
                                    autoFocus
                                />
                                <button
                                    className="btn btnAccent"
                                    type="button"
                                    onClick={handleSendCode}
                                    disabled={loading || !email}
                                >
                                    <div className="btnContent">
                                        {loading && <Spinner palette={palette} size={16} />}
                                        {loading ? "Sending..." : "Send Login Code"}
                                    </div>
                                </button>
                            </>
                        ) : (
                            <>
                                <input
                                    className="loginInput codeInput"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    maxLength={6}
                                    placeholder="••••••"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
                                    onKeyDown={(e) => e.key === "Enter" && handleVerifyCode()}
                                    disabled={loading}
                                    autoFocus
                                />
                                <button
                                    className="btn btnAccent"
                                    type="button"
                                    onClick={handleVerifyCode}
                                    disabled={loading || code.length < 6}
                                >
                                    <div className="btnContent">
                                        {loading && <Spinner palette={palette} size={16} />}
                                        {loading ? "Verifying..." : "Verify & Login"}
                                    </div>
                                </button>
                                <button
                                    className="backBtn"
                                    onClick={() => setStep("email")}
                                    disabled={loading}
                                >
                                    ← Use a different email
                                </button>
                            </>
                        )}
                    </div>

                    {error ? <div className="err">{error}</div> : null}
                </div>
            </div>
        </div>
    );
}
