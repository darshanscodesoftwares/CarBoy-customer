import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import BookingSelectionProvider from "./components/BookingSelectionProvider";
import MaintenancePage from "./MaintenancePage.jsx";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

if (/^\/services\/(pdi|uci|vsh)\/?$/.test(window.location.pathname)) {
  window.history.scrollRestoration = "manual";
}

ReactDOM.createRoot(document.getElementById("root")).render(
  import.meta.env.VITE_MAINTENANCE_MODE === "true" ? <MaintenancePage /> : (
  <HelmetProvider>
    <BrowserRouter>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <AuthProvider>
          <BookingSelectionProvider>
            <App />
          </BookingSelectionProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </BrowserRouter>
  </HelmetProvider>
  )
);
