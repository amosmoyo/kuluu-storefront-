import { Fragment, useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import SEO from "../../components/seo";
import LayoutOne from "../../layouts/LayoutOne";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import {
  loginCustomer,
  registerCustomer,
  verifyOtp,
  resendOtp,
} from "../../store/slices/auth-slice";
import { useStore } from "../../context/StoreContext";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const maskEmail = (email) => {
  if (!email || !email.includes("@")) return email;
  const [user, domain] = email.split("@");
  return `${user[0]}***@${domain}`;
};

const fmtTime = (secs) =>
  `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, "0")}`;

// ─── Small sub-components ────────────────────────────────────────────────────

const PwdInput = ({ placeholder, value, onChange }) => {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        style={{
          position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
          background: "none", border: "none", padding: 0, cursor: "pointer",
          fontSize: 11, color: "#999", fontWeight: 700, letterSpacing: 0.5,
        }}
      >
        {show ? "HIDE" : "SHOW"}
      </button>
    </div>
  );
};

const ErrMsg = ({ msg }) =>
  msg ? (
    <p style={{ color: "#e74c3c", fontSize: 13, margin: "8px 0 0" }}>{msg}</p>
  ) : null;

const OkMsg = ({ msg }) =>
  msg ? (
    <p style={{ color: "#27ae60", fontSize: 13, margin: "8px 0 0" }}>{msg}</p>
  ) : null;

// ─── Main component ───────────────────────────────────────────────────────────

const STEP_TITLES = {
  login:           "Welcome Back",
  register:        "Create Account",
  otp:             "Verify Your Email",
  "profile-prompt": "Almost There!",
};

const LoginRegister = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { slug } = useStore();
  const { loading } = useSelector((s) => s.auth);
  const [searchParams] = useSearchParams();

  // step: 'login' | 'register' | 'otp' | 'profile-prompt'
  const [step, setStep] = useState(() => {
    const tab = searchParams.get("tab");
    return tab === "register" ? "register" : "login";
  });
  const [otpSource,    setOtpSource]    = useState(""); // 'register' | 'login'
  const [pendingEmail, setPendingEmail] = useState("");

  // Email-not-verified modal (login Path B)
  const [showUnverifiedModal, setShowUnverifiedModal] = useState(false);

  // ── Login ────────────────────────────────────────────────
  const [loginEmail,    setLoginEmail]    = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError,    setLoginError]    = useState("");

  // ── Register ─────────────────────────────────────────────
  const [regEmail,    setRegEmail]    = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm,  setRegConfirm]  = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [regError,    setRegError]    = useState("");

  // ── OTP ──────────────────────────────────────────────────
  const [digits,        setDigits]        = useState(Array(6).fill(""));
  const [otpError,      setOtpError]      = useState("");
  const [resendMsg,     setResendMsg]     = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown,     setCountdown]     = useState(120);
  const [canResend,     setCanResend]     = useState(false);
  const inputRefs = useRef([]);

  // Reset + focus when entering OTP step
  useEffect(() => {
    if (step === "otp") {
      setDigits(Array(6).fill(""));
      setOtpError("");
      setResendMsg("");
      setCountdown(120);
      setCanResend(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    }
  }, [step]);

  // Countdown tick
  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // ── Handlers ─────────────────────────────────────────────

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    const result = await dispatch(
      loginCustomer({ storeSlug: slug, email: loginEmail, password: loginPassword })
    );
    if (loginCustomer.fulfilled.match(result)) {
      if (result.payload?.otpVerified) {
        navigate("/");
      } else {
        // Path B — OTP auto-sent by server
        setPendingEmail(loginEmail);
        setOtpSource("login");
        setShowUnverifiedModal(true);
      }
    } else {
      setLoginError(result.payload || "Login failed. Please try again.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    if (regPassword !== regConfirm) {
      setRegError("Passwords do not match.");
      return;
    }
    const result = await dispatch(
      registerCustomer({
        storeSlug: slug,
        email: regEmail,
        password: regPassword,
        confirmPassword: regConfirm,
        acceptTerms,
      })
    );
    if (registerCustomer.fulfilled.match(result)) {
      setPendingEmail(regEmail);
      setOtpSource("register");
      setStep("otp");
    } else {
      setRegError(result.payload || "Registration failed. Please try again.");
    }
  };

  const handleDigitChange = (idx, val) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    const nd = [...digits];
    nd[idx] = digit;
    setDigits(nd);
    setOtpError("");
    if (digit && idx < 5) setTimeout(() => inputRefs.current[idx + 1]?.focus(), 0);
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      const nd = [...digits];
      nd[idx - 1] = "";
      setDigits(nd);
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const nd = Array(6).fill("");
    pasted.split("").forEach((c, i) => (nd[i] = c));
    setDigits(nd);
    setTimeout(() => inputRefs.current[Math.min(pasted.length, 5)]?.focus(), 0);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length < 6) return;
    setOtpError("");
    const result = await dispatch(
      verifyOtp({ storeSlug: slug, email: pendingEmail, otp })
    );
    if (verifyOtp.fulfilled.match(result)) {
      if (result.payload?.isProfileComplete === false) {
        setStep("profile-prompt");
      } else {
        navigate("/");
      }
    } else {
      setOtpError(result.payload || "Invalid or expired code. Please try again.");
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    setResendMsg("");
    setOtpError("");
    const result = await dispatch(resendOtp({ storeSlug: slug, email: pendingEmail }));
    setResendLoading(false);
    if (resendOtp.fulfilled.match(result)) {
      setResendMsg("A new code has been sent to your email.");
      setDigits(Array(6).fill(""));
      setCountdown(120);
      setCanResend(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } else {
      setOtpError(result.payload || "Failed to resend. Please try again.");
    }
  };

  // ── Shared style ──────────────────────────────────────────

  const ghostBtn = {
    background: "none", border: "none", padding: 0,
    cursor: "pointer", font: "inherit", textDecoration: "underline",
  };

  // ─────────────────────────────────────────────────────────

  return (
    <Fragment>
      <SEO titleTemplate={STEP_TITLES[step]} description="Account access" />
      <LayoutOne headerTop="visible">
        <Breadcrumb
          pages={[
            { label: "Home", path: process.env.PUBLIC_URL + "/" },
            {
              label: step === "otp" ? "Verify Email" : "Login / Register",
              path: process.env.PUBLIC_URL + pathname,
            },
          ]}
        />

        {/* ── Email-not-verified modal ───────────────────── */}
        {showUnverifiedModal && (
          <div
            style={{
              position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
              zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <div
              style={{
                background: "#fff", borderRadius: 8, padding: "36px 28px",
                maxWidth: 380, width: "90%", textAlign: "center",
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
              <h5 style={{ marginBottom: 8, fontWeight: 700 }}>Email Not Verified</h5>
              <p style={{ color: "#666", fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
                We've sent a new verification code to
                <br />
                <strong>{maskEmail(loginEmail)}</strong>
              </p>
              <button
                onClick={() => { setShowUnverifiedModal(false); setStep("otp"); }}
                style={{
                  display: "block", width: "100%", padding: "13px 0",
                  background: "#333", color: "#fff", border: "none",
                  borderRadius: 4, letterSpacing: 1, fontWeight: 700,
                  cursor: "pointer", marginBottom: 12,
                }}
              >
                VERIFY NOW
              </button>
              <button
                onClick={() => setShowUnverifiedModal(false)}
                style={{ ...ghostBtn, fontSize: 13, color: "#aaa", textDecoration: "none" }}
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        {/* ── Page body ─────────────────────────────────── */}
        <div className="login-register-area pt-100 pb-100">
          <div className="container">
            <div className="row">
              <div className="col-lg-6 col-md-8 ms-auto me-auto">
                <div className="login-register-wrapper">

                  <div className="login-register-tab-list">
                    <h4>{STEP_TITLES[step]}</h4>
                  </div>

                  <div className="login-form-container">
                    <div className="login-register-form">

                      {/* ══ LOGIN ══════════════════════════════ */}
                      {step === "login" && (
                        <form onSubmit={handleLogin}>
                          <input
                            type="email"
                            placeholder="Email address"
                            value={loginEmail}
                            onChange={(e) => { setLoginEmail(e.target.value); setLoginError(""); }}
                            required
                          />
                          <PwdInput
                            placeholder="Password"
                            value={loginPassword}
                            onChange={(e) => { setLoginPassword(e.target.value); setLoginError(""); }}
                          />
                          <ErrMsg msg={loginError} />
                          <div className="button-box">
                            <div className="login-toggle-btn">
                              <Link to={process.env.PUBLIC_URL + "/forgot-password"}>
                                Forgot Password?
                              </Link>
                            </div>
                            <button type="submit" disabled={loading}>
                              <span>{loading ? "Logging in..." : "LOG IN"}</span>
                            </button>
                          </div>
                          <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#666" }}>
                            New here?{" "}
                            <button
                              type="button"
                              onClick={() => { setStep("register"); setLoginError(""); }}
                              style={{ ...ghostBtn, color: "#333" }}
                            >
                              Create an account
                            </button>
                          </p>
                        </form>
                      )}

                      {/* ══ REGISTER ═══════════════════════════ */}
                      {step === "register" && (
                        <form onSubmit={handleRegister}>
                          <input
                            type="email"
                            placeholder="Email address"
                            value={regEmail}
                            onChange={(e) => { setRegEmail(e.target.value); setRegError(""); }}
                            required
                          />
                          <PwdInput
                            placeholder="Password (min. 8 chars, 1 letter + 1 number)"
                            value={regPassword}
                            onChange={(e) => { setRegPassword(e.target.value); setRegError(""); }}
                          />
                          <PwdInput
                            placeholder="Confirm password"
                            value={regConfirm}
                            onChange={(e) => { setRegConfirm(e.target.value); setRegError(""); }}
                          />
                          <div style={{ margin: "14px 0 6px", display: "flex", alignItems: "flex-start", gap: 8 }}>
                            <input
                              id="acceptTerms"
                              type="checkbox"
                              checked={acceptTerms}
                              onChange={(e) => setAcceptTerms(e.target.checked)}
                              style={{ marginTop: 3, flexShrink: 0 }}
                            />
                            <label
                              htmlFor="acceptTerms"
                              style={{ fontSize: 13, color: "#555", cursor: "pointer", margin: 0, lineHeight: 1.5 }}
                            >
                              I accept the{" "}
                              <Link to={process.env.PUBLIC_URL + "/about"} target="_blank" rel="noreferrer">
                                Terms &amp; Conditions
                              </Link>
                            </label>
                          </div>
                          <ErrMsg msg={regError} />
                          <div className="button-box">
                            <button
                              type="submit"
                              disabled={loading || !acceptTerms}
                              style={
                                !acceptTerms
                                  ? { opacity: 0.45, cursor: "not-allowed", pointerEvents: "none" }
                                  : {}
                              }
                            >
                              <span>{loading ? "Creating account..." : "CREATE ACCOUNT"}</span>
                            </button>
                          </div>
                          <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#666" }}>
                            Already have an account?{" "}
                            <button
                              type="button"
                              onClick={() => { setStep("login"); setRegError(""); }}
                              style={{ ...ghostBtn, color: "#333" }}
                            >
                              Log in
                            </button>
                          </p>
                        </form>
                      )}

                      {/* ══ OTP ════════════════════════════════ */}
                      {step === "otp" && (
                        <form onSubmit={handleVerifyOtp}>
                          <p style={{ fontSize: 14, color: "#555", textAlign: "center", marginBottom: 4 }}>
                            We sent a 6-digit code to
                          </p>
                          <p style={{ fontSize: 15, fontWeight: 700, textAlign: "center", marginBottom: 4 }}>
                            {maskEmail(pendingEmail)}
                          </p>
                          <p style={{ fontSize: 12, color: "#999", textAlign: "center", marginBottom: 0 }}>
                            Check your inbox and spam folder.
                          </p>

                          {/* 6-box input */}
                          <div
                            style={{
                              display: "flex", gap: 8, justifyContent: "center",
                              margin: "24px 0 4px",
                            }}
                          >
                            {digits.map((d, i) => (
                              <input
                                key={i}
                                ref={(el) => (inputRefs.current[i] = el)}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={d}
                                onChange={(e) => handleDigitChange(i, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(i, e)}
                                onPaste={handlePaste}
                                style={{
                                  width: 46, height: 54,
                                  textAlign: "center",
                                  fontSize: 22, fontWeight: "700",
                                  border: `2px solid ${d ? "#333" : "#ddd"}`,
                                  borderRadius: 6,
                                  outline: "none",
                                  caretColor: "transparent",
                                  background: "#fff",
                                  transition: "border-color 0.15s",
                                }}
                              />
                            ))}
                          </div>

                          <ErrMsg msg={otpError} />
                          <OkMsg msg={resendMsg} />

                          <div className="button-box" style={{ marginTop: 20 }}>
                            <button
                              type="submit"
                              disabled={loading || digits.join("").length < 6}
                            >
                              <span>{loading ? "Verifying..." : "VERIFY"}</span>
                            </button>
                          </div>

                          <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#999" }}>
                            Didn't receive the code?{" "}
                            {canResend ? (
                              <button
                                type="button"
                                onClick={handleResend}
                                disabled={resendLoading}
                                style={{ ...ghostBtn, color: "#333", fontSize: 13 }}
                              >
                                {resendLoading ? "Sending..." : "Resend OTP"}
                              </button>
                            ) : (
                              <span style={{ color: "#555", fontWeight: 600 }}>
                                Resend in {fmtTime(countdown)}
                              </span>
                            )}
                          </p>

                          <p style={{ textAlign: "center", marginTop: 4, fontSize: 13 }}>
                            <button
                              type="button"
                              onClick={() => setStep(otpSource === "register" ? "register" : "login")}
                              style={{ ...ghostBtn, color: "#aaa", fontSize: 13 }}
                            >
                              ← Back
                            </button>
                          </p>
                        </form>
                      )}

                      {/* ══ PROFILE PROMPT ═════════════════════ */}
                      {step === "profile-prompt" && (
                        <div style={{ textAlign: "center", padding: "4px 0 16px" }}>
                          <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, marginBottom: 20 }}>
                            Your email is verified. Complete your profile for a better
                            shopping experience.
                          </p>
                          <ul
                            style={{
                              listStyle: "none", padding: 0,
                              textAlign: "left", display: "inline-block", marginBottom: 28,
                            }}
                          >
                            {[
                              "Speed up checkout",
                              "Receive order updates",
                              "Save delivery addresses",
                            ].map((item) => (
                              <li key={item} style={{ marginBottom: 10, fontSize: 14, color: "#444" }}>
                                <span style={{ color: "#27ae60", fontWeight: 700, marginRight: 8 }}>✓</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                          <div className="button-box">
                            <button type="button" onClick={() => navigate("/my-account")}>
                              <span>COMPLETE PROFILE</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate("/")}
                            style={{
                              ...ghostBtn, fontSize: 13, color: "#aaa",
                              marginTop: 14, textDecoration: "none",
                            }}
                          >
                            Skip for now
                          </button>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </LayoutOne>
    </Fragment>
  );
};

export default LoginRegister;
