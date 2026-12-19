import { useEffect, useLayoutEffect, useState } from "react";
import "./App.css";

import { Routes, Route, Link, NavLink, useLocation } from "react-router-dom";
import { HiOutlineHome, HiOutlineViewGrid, HiOutlinePhone, HiOutlineInformationCircle, HiX } from "react-icons/hi";
import { IoChevronForward } from "react-icons/io5";
import { FaInstagram, FaWhatsapp, FaRegUserCircle } from "react-icons/fa";

import { useAuth } from "./contexts/AuthContext";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Services from "./pages/Services";
import PDI from "./pages/PDI";
import UCI from "./pages/UCI";
import VSH from "./pages/VSH";
import SYC from "./pages/SYC";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Terms from "./pages/Terms";
import TermsVSH from "./pages/TermsVSH";
import BookingFlowPage from "./modules/bookingFlow/BookingFlowPage";
import BookingSuccess from "./pages/BookingSuccess";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";

export default function App() {
  const { isAuthenticated, user } = useAuth();
  const { pathname } = useLocation();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  useLayoutEffect(() => {
    const isInspectionServicePage = /^\/services\/(pdi|uci|vsh)\/?$/.test(pathname);
    window.history.scrollRestoration = isInspectionServicePage ? "manual" : "auto";

    if (isInspectionServicePage) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  useEffect(() => {
    if (!mobileServicesOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMobileServicesOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileServicesOpen]);

  const closeDropdown = (e) => {
    e.stopPropagation();
    setLocked(false);
    setServicesOpen(false);
  };

  const toggleDropdown = () => {
    const newLockState = !locked;
    setLocked(newLockState);
    setServicesOpen(newLockState);
  };

  const closeMobileMenu = () => {
    setServicesOpen(false);
    setLocked(false);
  };

  return (
    <div className="app-container">
      {/* NAVBAR */}
      <nav className="navbar">
        <Link to="/" className="logo-link"><h1 className="logo"><span className="logo-my">MY</span><span className="logo-carboy">CARBOY</span></h1></Link>

        <div className="mobile-nav-actions">
          <button type="button" className={`mobile-services-trigger${pathname.startsWith("/services") || mobileServicesOpen ? " is-active" : ""}`} aria-expanded={mobileServicesOpen} aria-controls="mobile-services-panel" onClick={() => setMobileServicesOpen(true)}>
            <HiOutlineViewGrid aria-hidden="true" /><span>Services</span>
          </button>
        </div>

        <ul className="nav-links">
          <li>
            <Link to="/" onClick={closeMobileMenu}>Home</Link>
          </li>

          {/* CLICK + HOVER DROPDOWN */}
          <li
            className={`dropdown-wrapper ${servicesOpen ? "force-open" : ""}`}
            onMouseEnter={() => {
              if (!locked) setServicesOpen(true);
            }}
            onMouseLeave={() => {
              if (!locked) setServicesOpen(false);
            }}
          >
            <div className="dropdown-trigger" onClick={toggleDropdown}>
              <span>Services</span>
              {/* Desktop arrow (CSS triangle) */}
              <span className={`arrow ${locked ? "down" : "up"}`} />
              {/* Mobile arrow (chevron icon) */}
              <IoChevronForward className={`mobile-arrow ${servicesOpen ? "mobile-arrow--open" : ""}`} />
            </div>

            <ul
              className={`services-dropdown ${servicesOpen ? "open" : ""}`}
              onClick={(e) => e.stopPropagation()}
            >
              <Link to="/services/pdi" onClick={(e) => { closeDropdown(e); closeMobileMenu(); }}>
                <li>Pre-Delivery Inspection (PDI)</li>
              </Link>

              <Link to="/services/uci" onClick={(e) => { closeDropdown(e); closeMobileMenu(); }}>
                <li>Used Car Inspection (UCI)</li>
              </Link>

              <Link to="/services/vsh" onClick={(e) => { closeDropdown(e); closeMobileMenu(); }}>
                <li>Vehicle Service History (VSH)</li>
              </Link>
              {/* Sell Your Car is temporarily hidden. */}


            </ul>
          </li>

          <li>
            <Link to="/contact" onClick={closeMobileMenu}>Contact</Link>
          </li>

          <li>
            <Link to="/about" onClick={closeMobileMenu}>About</Link>
          </li>

          {/* Auth Links */}
          <li className="nav-auth">
            {isAuthenticated ? (
              <Link to="/profile" className="nav-auth__profile" onClick={closeMobileMenu}>
                <span className="nav-auth__avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
                <span className="nav-auth__name">{user?.name?.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link to="/login" className="nav-auth__login-btn" onClick={closeMobileMenu}>
                Sign In
              </Link>
            )}
          </li>
        </ul>
      </nav>

      {mobileServicesOpen && (
        <div className="mobile-services-overlay" onClick={() => setMobileServicesOpen(false)}>
          <aside id="mobile-services-panel" className="mobile-services-panel" aria-label="Services" onClick={(event) => event.stopPropagation()}>
            <div className="mobile-services-panel__header">
              <h2>Services</h2>
              <button type="button" aria-label="Close services" onClick={() => setMobileServicesOpen(false)}><HiX aria-hidden="true" /></button>
            </div>
            <nav aria-label="Service pages">
              <Link to="/services/pdi" onClick={() => setMobileServicesOpen(false)}>Pre-Delivery Inspection (PDI)</Link>
              <Link to="/services/uci" onClick={() => setMobileServicesOpen(false)}>Used Car Inspection (UCI)</Link>
              <Link to="/services/vsh" onClick={() => setMobileServicesOpen(false)}>Vehicle Service History (VSH)</Link>

            </nav>
          </aside>
        </div>
      )}

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <NavLink to="/" end><HiOutlineHome aria-hidden="true" /><span>Home</span></NavLink>
        <NavLink to="/contact"><HiOutlinePhone aria-hidden="true" /><span>Contact</span></NavLink>
        <NavLink to="/about"><HiOutlineInformationCircle aria-hidden="true" /><span>About</span></NavLink>
        <NavLink to={isAuthenticated ? "/profile" : "/login"}><FaRegUserCircle aria-hidden="true" /><span>{isAuthenticated ? "Profile" : "Sign In"}</span></NavLink>
      </nav>

      {/* ROUTES */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/pdi" element={<PDI />} />
        <Route path="/services/uci" element={<UCI />} />
        <Route path="/services/vsh" element={<VSH />} />
        <Route path="/services/syc" element={<SYC />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/terms-vsh" element={<TermsVSH />} />

        {/* Auth Routes */}
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* Protected Routes */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/book-inspection" element={<BookingFlowPage />} />
        <Route path="/booking-success" element={<ProtectedRoute><BookingSuccess /></ProtectedRoute>} />
      </Routes>
      <div className="floating-social" aria-label="Social links">
        <a href="https://www.instagram.com/mycarboy.in?igsh=cWkyNjhlMGVoMnQ1" target="_blank" rel="noopener noreferrer" className="floating-social__instagram" aria-label="Visit MYCARBOY on Instagram">
          <FaInstagram aria-hidden="true" />
        </a>
        <a href="https://wa.me/919384820218" target="_blank" rel="noopener noreferrer" className="floating-social__whatsapp" aria-label="Chat on WhatsApp">
          <FaWhatsapp aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
