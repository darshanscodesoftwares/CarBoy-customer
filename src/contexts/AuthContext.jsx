import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  signupLocal,
  loginLocal,
  googleAuth,
  appleAuth,
  getMe,
  verifyEmail as verifyEmailService,
} from "../services/auth.service";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!token && !!user;

  // Save auth data to state + localStorage
  const saveAuth = useCallback((data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  }, []);

  // Clear auth
  const clearAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  // Validate existing token on app load
  useEffect(() => {
    const validateToken = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        setIsLoading(false);
        return;
      }
      try {
        const userData = await getMe();
        setUser(userData);
        setToken(storedToken);
      } catch {
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };
    validateToken();
  }, [clearAuth]);

  const signup = async (name, email, password, phone) => {
    // Returns { email, message } — no token until email is verified
    const data = await signupLocal({ name, email, password, phone });
    return data;
  };

  const verifyEmail = async (email, otp) => {
    const data = await verifyEmailService({ email, otp });
    saveAuth(data);
    return data;
  };

  const login = async (email, password) => {
    const data = await loginLocal({ email, password });
    saveAuth(data);
    return data;
  };

  const googleLogin = async (tokenValue, tokenType = "credential") => {
    const data = await googleAuth(tokenValue, tokenType);
    saveAuth(data);
    return data;
  };

  const appleLogin = async (idToken, appleUser) => {
    const data = await appleAuth(idToken, appleUser);
    saveAuth(data);
    return data;
  };

  const logout = () => {
    clearAuth();
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        signup,
        login,
        verifyEmail,
        googleLogin,
        appleLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
