import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import AppleSignin from "react-apple-signin-auth";
import { useAuth } from "../contexts/AuthContext";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { sanitizePhone, phoneError } from "../utils/phoneValidation";
import "./Auth.css";

export default function Signup() {
  const { signup, googleLogin, appleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = new URLSearchParams(location.search).get("return") || "/";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.password) {
      nextErrors.password = "Password is required.";
    } else if (form.password.length < 8) {
      nextErrors.password = "Must be 8 characters at least.";
    }
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (form.phone.trim()) {
      const pErr = phoneError(form.phone);
      if (pErr) nextErrors.phone = pErr;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setLoading(true);
      setApiError("");
      await signup(form.name, form.email, form.password, form.phone || undefined);
      const params = new URLSearchParams({ email: form.email });
      if (returnUrl !== "/") params.set("return", returnUrl);
      navigate(`/verify-email?${params.toString()}`);
    } catch (err) {
      setApiError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const googleLogin_ = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        setApiError("");
        await googleLogin(tokenResponse.access_token, "token");
        navigate(returnUrl);
      } catch (err) {
        setApiError(err.response?.data?.message || "Google sign-in failed.");
      } finally {
        setLoading(false);
      }
    },
    onError: () => setApiError("Google sign-in failed."),
  });

  const handleAppleSuccess = async (response) => {
    try {
      setLoading(true);
      setApiError("");
      const idToken = response.authorization?.id_token;
      const appleUser = response.user
        ? { name: { firstName: response.user.name?.firstName, lastName: response.user.name?.lastName } }
        : undefined;
      await appleLogin(idToken, appleUser);
      navigate(returnUrl);
    } catch (err) {
      setApiError(err.response?.data?.message || "Apple sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-card__title">Create Account</h1>
        <p className="auth-card__subtitle">Sign up to get started with MYCARBOY</p>

        <div className="auth-card__oauth-buttons">
          <button
            type="button"
            className="auth-card__oauth-btn"
            onClick={() => googleLogin_()}
            disabled={loading}
          >
            <FcGoogle size={22} />
            <span>Google</span>
          </button>

          {/* Apple Sign-In temporarily hidden — waiting on the Apple
              Developer account purchase. Uncomment once credentials are
              set in VITE_APPLE_CLIENT_ID and the backend route is live.
              Also remove the `auth-card__apple-note` below when re-enabling. */}
          {/*
          <AppleSignin
            authOptions={{
              clientId: import.meta.env.VITE_APPLE_CLIENT_ID || "com.mycarboy.web",
              scope: "email name",
              redirectURI: window.location.origin,
              usePopup: true,
            }}
            onSuccess={handleAppleSuccess}
            onError={() => setApiError("Apple sign-in failed.")}
            render={(props) => (
              <button
                type="button"
                className="auth-card__oauth-btn"
                onClick={props.onClick}
                disabled={loading}
              >
                <FaApple size={22} />
                <span>Apple</span>
              </button>
            )}
          />
          */}
        </div>

        <p className="auth-card__apple-note">
          Apple Sign-In is coming soon — please use email or Google to continue.
        </p>

        <div className="auth-card__divider">
          <span>or</span>
        </div>

        {apiError && <div className="auth-card__error">{apiError}</div>}

        <form onSubmit={handleSubmit} className="auth-card__form">
          <div className="auth-card__field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
            {errors.name && <span className="auth-card__field-error">{errors.name}</span>}
          </div>

          <div className="auth-card__field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />
            {errors.email && <span className="auth-card__field-error">{errors.email}</span>}
          </div>

          <div className="auth-card__field">
            <label htmlFor="phone">Phone Number (optional)</label>
            <input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={(e) => handleChange("phone", sanitizePhone(e.target.value))}
              maxLength={10}
            />
            {errors.phone && <span className="auth-card__field-error">{errors.phone}</span>}
          </div>

          <div className="auth-card__field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Create a password"
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
            />
            <span className="auth-card__field-hint">Must be 8 characters at least</span>
            {errors.password && <span className="auth-card__field-error">{errors.password}</span>}
          </div>

          <div className="auth-card__field">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
            />
            {errors.confirmPassword && (
              <span className="auth-card__field-error">{errors.confirmPassword}</span>
            )}
          </div>

          <label className="auth-card__terms">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
            />
            <span>
              I agree to the <a href="/terms">Terms and Conditions</a> and{" "}
              <a href="/privacy">Privacy Policy</a>
            </span>
          </label>

          <button
            type="submit"
            className="auth-card__submit-btn"
            disabled={loading || !agreedToTerms}
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
