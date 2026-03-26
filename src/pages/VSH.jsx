import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import PaymentModal from "../modules/bookingFlow/PaymentModal";
import "./VSH.css";

import heroImg from "../assets/1309.jpg";
import img1 from "../assets/16351.jpg";
import img2 from "../assets/21186.jpg";

const ADMIN_BASE =
  import.meta.env.MODE === "development"
    ? `http://${window.location.hostname}:5000/api/admin`
    : import.meta.env.VITE_ADMIN_API_BASE_URL || "https://api.mycarboy.in/api/admin";

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => currentYear - i);

export default function VSH() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    vehicleNumber: "",
  });
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [requestId, setRequestId] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    axios.get(`${ADMIN_BASE}/vehicle-master/public/brands`).then((res) => {
      const data = res.data?.data || [];
      setBrands(data.filter((b) => b.isActive).sort((a, b) => a.name.localeCompare(b.name)));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!brand) { setModels([]); setModel(""); return; }
    const selected = brands.find((b) => b.name.toLowerCase() === brand.trim().toLowerCase());
    if (!selected) { setModels([]); return; }
    axios.get(`${ADMIN_BASE}/vehicle-master/public/brands/${selected.id}/models`).then((res) => {
      const data = res.data?.data || [];
      setModels(data.filter((m) => m.isActive).sort((a, b) => a.name.localeCompare(b.name)));
    }).catch(() => {});
  }, [brand]);

  const handleChange = (field) => (e) => {
    let val = e.target.value;
    if (field === "vehicleNumber") val = val.toUpperCase();
    if (field === "phone") val = val.replace(/[^0-9]/g, "").slice(0, 10);
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setSubmitError("");
  };

  const handleBrandChange = (e) => {
    setBrand(e.target.value);
    setModel("");
    setYear("");
    setErrors((prev) => ({ ...prev, brand: "", model: "", year: "" }));
  };

  const handleModelChange = (e) => {
    setModel(e.target.value);
    setYear("");
    setErrors((prev) => ({ ...prev, model: "", year: "" }));
  };

  const handleYearChange = (e) => {
    setYear(e.target.value.replace(/[^0-9]/g, "").slice(0, 4));
    setErrors((prev) => ({ ...prev, year: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required.";
    const phone = form.phone.trim();
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) errs.phone = "Enter a valid 10-digit Indian phone number.";
    if (!form.vehicleNumber.trim()) errs.vehicleNumber = "Vehicle number is required.";
    if (!brand.trim()) errs.brand = "Enter or select a car brand.";
    if (!model.trim()) errs.model = "Enter or select a car model.";
    const y = parseInt(year, 10);
    if (!year || isNaN(y) || y < 1980 || y > currentYear) errs.year = `Enter a year between 1980 and ${currentYear}.`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const vehicleModelStr = `${brand} ${model} ${year}`.trim();

  const handleBookNow = async () => {
    if (!isAuthenticated) {
      navigate("/login?return=/services/vsh");
      return;
    }
    if (!validate()) return;
    try {
      setLoading(true);
      setSubmitError("");
      const res = await api.post("/api/customer/inspection-request", {
        serviceType: "VSH",
        customerSnapshot: {
          name: form.fullName.trim(),
          phone: form.phone.trim(),
          email: user.email,
        },
        vehicleSnapshot: {
          registrationNumber: form.vehicleNumber.trim(),
          brand: brand,
          model: `${model} ${year}`.trim(),
          year: parseInt(year, 10),
        },
      });
      const id = res.data.data.requestId || res.data.data._id;
      setRequestId(id);
      setShowPaymentModal(true);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    navigate(`/booking-success?requestId=${requestId}&type=VSH`);
  };

  return (
    <div className="vsh-page">

      {/* HERO */}
      <section className="vsh-hero">
        <img src={heroImg} className="vsh-hero-img" alt="Vehicle Service History" />
        <div className="vsh-hero-content">
          <button className="vsh-back-btn" onClick={() => window.history.back()}>
            <FaArrowLeft /> Back
          </button>
          <h1 className="vsh-title">Car Service History Report</h1>
          <p className="vsh-subtitle">
            Get a complete record of your car's previous service history to understand its condition.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="vsh-content">

        {/* LEFT */}
        <div className="vsh-left">
          <h2>VEHICLE SERVICE HISTORY CHECK</h2>
          <p className="vsh-sub">
            Know the vehicle's past before making a decision — avoid tampered odometers, hidden accidents, or unpaid loans.
          </p>
          <p className="vsh-desc">
            This service does not require physical inspection. Our expert admin team collects verified
            service history directly from OEMs, dealerships, previous owners, insurance portals,
            and government records to prepare a complete background report for you.
          </p>

          <h3>1. Previous Service Records</h3>
          <ul>
            <li>Last service date</li>
            <li>Service center name</li>
            <li>Air Conditioning System &amp; Test Drive</li>
            <li>Brakes, Clutch &amp; Suspension</li>
            <li>Tyres &amp; Battery</li>
            <li>Detection of Major Accidents, Flood Damage &amp; Hidden Repairs</li>
          </ul>

          <h3>2. Onboard Diagnostics (OBD) Scan</h3>
          <p className="vsh-desc">Advanced diagnostic scan includes:</p>
          <ul>
            <li>Engine &amp; Electrical Systems</li>
            <li>Sensors, Actuators &amp; ECM</li>
            <li>ABS, Airbags &amp; More</li>
          </ul>

          <h3>3. Background Verification</h3>
          <ul>
            <li>Challan / Fine verification</li>
            <li>Blacklist verification</li>
            <li>RC, loan, hypothecation status</li>
            <li>Previous owner details (when available)</li>
          </ul>

          <div className="vsh-meta-cards">
            <div className="vsh-meta-item">
              <span className="vsh-meta-label">Report Preparation Time</span>
              <span className="vsh-meta-value">4–12 hours</span>
            </div>
            <div className="vsh-meta-item">
              <span className="vsh-meta-label">Data Sources</span>
              <span className="vsh-meta-value">Dealerships, OEM, Insurance, Govt Portals</span>
            </div>
            <div className="vsh-meta-item">
              <span className="vsh-meta-label">Delivery Method</span>
              <span className="vsh-meta-value">Email Delivery</span>
            </div>
          </div>
        </div>

        {/* RIGHT — Booking Form */}
        <div className="vsh-right">
          <div className="vsh-booking-card">
            <h4 className="vsh-booking-card__title">Enter Service History Details</h4>

            <div className="vsh-field">
              <label className="vsh-label">FULL NAME <span className="vsh-required">*</span></label>
              <input
                className={`vsh-input ${errors.fullName ? "vsh-input--error" : ""}`}
                type="text"
                placeholder="Your full name"
                value={form.fullName}
                onChange={handleChange("fullName")}
              />
              {errors.fullName && <p className="vsh-error">{errors.fullName}</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">PHONE NUMBER <span className="vsh-required">*</span></label>
              <input
                className={`vsh-input ${errors.phone ? "vsh-input--error" : ""}`}
                type="tel"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={handleChange("phone")}
                maxLength={10}
              />
              {errors.phone && <p className="vsh-error">{errors.phone}</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">VEHICLE NUMBER <span className="vsh-required">*</span></label>
              <input
                className={`vsh-input ${errors.vehicleNumber ? "vsh-input--error" : ""}`}
                type="text"
                placeholder="e.g. TN09AB1234"
                value={form.vehicleNumber}
                onChange={handleChange("vehicleNumber")}
              />
              {errors.vehicleNumber && <p className="vsh-error">{errors.vehicleNumber}</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">CAR BRAND <span className="vsh-required">*</span></label>
              <input
                className={`vsh-input ${errors.brand ? "vsh-input--error" : ""}`}
                type="text"
                list="brand-list"
                placeholder="e.g. Maruti, Hyundai"
                value={brand}
                onChange={handleBrandChange}
                autoComplete="off"
              />
              <datalist id="brand-list">
                {brands.map((b) => (
                  <option key={b.id} value={b.name} />
                ))}
              </datalist>
              {errors.brand && <p className="vsh-error">{errors.brand}</p>}
              {!brand && !errors.brand && <p className="vsh-hint">Select or type your car brand</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">CAR MODEL <span className="vsh-required">*</span></label>
              <input
                className={`vsh-input ${errors.model ? "vsh-input--error" : ""}`}
                type="text"
                list="model-list"
                placeholder={brand ? "e.g. Swift, Creta" : "Enter brand first"}
                value={model}
                onChange={handleModelChange}
                autoComplete="off"
              />
              <datalist id="model-list">
                {models.map((m) => (
                  <option key={m.id} value={m.name} />
                ))}
              </datalist>
              {errors.model && <p className="vsh-error">{errors.model}</p>}
              {brand && !model && !errors.model && <p className="vsh-hint">Select or type your car model</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">MANUFACTURING YEAR <span className="vsh-required">*</span></label>
              <input
                className={`vsh-input ${errors.year ? "vsh-input--error" : ""}`}
                type="text"
                list="year-list"
                placeholder="e.g. 2022"
                value={year}
                onChange={handleYearChange}
                maxLength={4}
                autoComplete="off"
              />
              <datalist id="year-list">
                {YEARS.map((y) => (
                  <option key={y} value={y} />
                ))}
              </datalist>
              {errors.year && <p className="vsh-error">{errors.year}</p>}
              {model && !year && !errors.year && <p className="vsh-hint">Select or type the year</p>}
            </div>

            {vehicleModelStr && (
              <div className="vsh-vehicle-preview">
                <span className="vsh-vehicle-preview__label">Vehicle:</span> {vehicleModelStr}
              </div>
            )}

            {submitError && <p className="vsh-submit-error">{submitError}</p>}

            <button
              className="vsh-book-now-btn"
              onClick={handleBookNow}
              disabled={loading}
            >
              {loading ? "Submitting..." : isAuthenticated ? "Book Now" : "Login to Book"}
            </button>
          </div>

          <img src={img1} alt="Report Sample" className="vsh-side-img" />
          <img src={img2} alt="Verification Process" className="vsh-side-img" />
        </div>

      </section>

      {/* FAQ */}
      <section className="vsh-faq">
        <h2>Frequently Asked Questions</h2>

        <details>
          <summary>Where do you get the service history from?</summary>
          <p>From authorized dealerships, OEM databases, and verified owner records.</p>
        </details>
        <details>
          <summary>Do you need the car physically?</summary>
          <p>No physical inspection is required for this service.</p>
        </details>
        <details>
          <summary>Is the report guaranteed to be accurate?</summary>
          <p>We only use verified data sources; however, some older records may not be fully available.</p>
        </details>
        <details>
          <summary>How will I receive the final report?</summary>
          <p>Your report will be delivered via email once it's ready.</p>
        </details>
      </section>

      <footer className="footer">
        © {new Date().getFullYear()} MYCARBOY — All Rights Reserved.
      </footer>

      {showPaymentModal && requestId && (
        <PaymentModal
          requestId={requestId}
          paymentType="FULL"
          customerName={form.fullName}
          customerEmail={user?.email}
          customerPhone={form.phone || user?.phone}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
