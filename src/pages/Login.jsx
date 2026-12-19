import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import AppleSignin from "react-apple-signin-auth";
import { useAuth } from "../contexts/AuthContext";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import "./Auth.css";

export default function Login() {
  const { login, googleLogin, appleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = new URLSearchParams(location.search).get("return") || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    }
    if (!form.password) {
      nextErrors.password = "Password is required.";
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
      await login(form.email, form.password);
      navigate(returnUrl);
    } catch (err) {
      if (err.response?.status === 403) {
        const params = new URLSearchParams({ email: form.email });
        if (returnUrl !== "/") params.set("return", returnUrl);
        navigate(`/verify-email?${params.toString()}`);
        return;
      }
      setApiError(err.response?.data?.message || "Login failed. Please try again.");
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
        <h1 className="auth-card__title">Welcome Back</h1>
        <p className="auth-card__subtitle">Sign in to your MYCARBOY account</p>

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
            <label htmlFor="password">Password</label>
            <div className="auth-card__password">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
            />
            <button type="button" className="auth-card__password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
            </button>
            </div>
            {errors.password && <span className="auth-card__field-error">{errors.password}</span>}
          </div>

          <button type="submit" className="auth-card__submit-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="auth-card__switch">
          Don't have an account? <Link to={returnUrl !== "/" ? `/signup?return=${returnUrl}` : "/signup"}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
