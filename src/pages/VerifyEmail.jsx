import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { resendOtp } from "../services/auth.service";
import "./Auth.css";

const MAX_ATTEMPTS = 3;
const RESEND_COOLDOWN = 60;

export default function VerifyEmail() {
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const email = params.get("email") || "";
  const returnUrl = params.get("return") || "/";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [resendMsg, setResendMsg] = useState("");

  const inputRefs = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  const startCooldown = () => {
    setCooldown(RESEND_COOLDOWN);
    timerRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    setError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = [...otp];
    pasted.split("").forEach((char, i) => { next[i] = char; });
    setOtp(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    if (attempts >= MAX_ATTEMPTS) {
      setError("Too many attempts. Please request a new code.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      await verifyEmail(email, code);
      navigate(returnUrl, { replace: true });
    } catch (err) {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= MAX_ATTEMPTS) {
        setError("Too many attempts. Please request a new code.");
      } else {
        setError(err.response?.data?.message || "Invalid or expired OTP. Please try again.");
      }
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    try {
      setError("");
      setResendMsg("");
      setAttempts(0);
      setOtp(["", "", "", "", "", ""]);
      await resendOtp({ email });
      setResendMsg("A new code has been sent to your email.");
      startCooldown();
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-card__title">Verify your email</h1>
        <p className="auth-card__subtitle">
          We've sent a 6-digit code to<br />
          <strong>{email}</strong>
        </p>

        {error && <div className="auth-card__error">{error}</div>}
        {resendMsg && <div className="auth-card__success">{resendMsg}</div>}

        <div className="otp-inputs" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputRefs.current[i] = el)}
              className={`otp-input ${digit ? "otp-input--filled" : ""}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              disabled={loading || attempts >= MAX_ATTEMPTS}
            />
          ))}
        </div>

        <button
          className="auth-card__submit-btn"
          onClick={handleVerify}
          disabled={loading || otp.join("").length < 6 || attempts >= MAX_ATTEMPTS}
        >
          {loading ? "Verifying..." : "Verify"}
        </button>

        <p className="otp-resend">
          Didn't receive a code?{" "}
          {cooldown > 0 ? (
            <span className="otp-resend__timer">Resend in {cooldown}s</span>
          ) : (
            <button
              className="otp-resend__btn"
              onClick={handleResend}
              disabled={loading}
            >
              Resend OTP
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
