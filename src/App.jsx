import { useState } from "react";
import "./App.css";

import { Routes, Route, Link } from "react-router-dom";
import { FaArrowRightLong } from "react-icons/fa6";
import { HiOutlineMenuAlt3, HiX } from "react-icons/hi";
import { IoChevronForward } from "react-icons/io5";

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
  const [servicesOpen, setServicesOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    setMobileMenuOpen(false);
    setServicesOpen(false);
    setLocked(false);
  };

  return (
    <div className="app-container">
      {/* NAVBAR */}
      <nav className="navbar">
        <Link to="/" className="logo-link"><h1 className="logo"><span className="logo-my">MY</span><span className="logo-carboy">CARBOY</span></h1></Link>

        {/* Hamburger button - mobile only */}
        <button
          className="hamburger"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <HiX size={26} /> : <HiOutlineMenuAlt3 size={26} />}
        </button>

        {/* Overlay for mobile menu */}
        <div
          className={`mobile-overlay ${mobileMenuOpen ? "mobile-overlay--visible" : ""}`}
          onClick={closeMobileMenu}
        />

        <ul className={`nav-links ${mobileMenuOpen ? "nav-links--open" : ""}`}>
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
                <li>Used-Car Inspection (UCI)</li>
              </Link>

              <Link to="/services/vsh" onClick={(e) => { closeDropdown(e); closeMobileMenu(); }}>
                <li>Vehicle Service History (VSH)</li>
              </Link>

              <Link className="view-services" to="/services" onClick={(e) => { closeDropdown(e); closeMobileMenu(); }}>
                <li className="view-services-link">
                  View all services <FaArrowRightLong />
                </li>
              </Link>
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
    </div>
  );
}
