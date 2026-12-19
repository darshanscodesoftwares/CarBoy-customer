import { useState } from "react";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { useAuth } from "../contexts/AuthContext";
import { useVehicleMaster } from "../hooks/useVehicleMaster";
import api from "../services/api";
import PaymentModal from "../modules/bookingFlow/PaymentModal";
import "./VSH.css";

import heroImg from "../assets/vsh-workshop-professional.png";
import img1 from "../assets/16351.jpg";
import img2 from "../assets/21186.jpg";

export default function VSH() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    vehicleNumber: "",
  });
  const {
    brands, models, loadingBrands, loadingModels, fetchModels, getYearOptions,
  } = useVehicleMaster();

  const [brandId, setBrandId] = useState("");
  const [brand, setBrand] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [modelId, setModelId] = useState("");
  const [model, setModel] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [year, setYear] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [requestId, setRequestId] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const handleChange = (field) => (e) => {
    let val = e.target.value;
    if (field === "vehicleNumber") val = val.toUpperCase();
    if (field === "phone") val = val.replace(/[^0-9]/g, "").slice(0, 10);
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setSubmitError("");
  };

  const handleBrandChange = (e) => {
    const id = e.target.value;
    if (id === "__other__") {
      setBrandId("__other__");
      setBrand("");
      setCustomBrand("");
    } else {
      const selected = brands.find((b) => b.id === id);
      setBrandId(id);
      setBrand(selected?.name || "");
      setCustomBrand("");
      if (id) fetchModels(id);
    }
    setModelId("");
    setModel("");
    setCustomModel("");
    setYear("");
    setErrors((prev) => ({ ...prev, brand: "", model: "", year: "" }));
  };

  const handleModelChange = (e) => {
    const id = e.target.value;
    if (id === "__other__") {
      setModelId("__other__");
      setModel("");
      setCustomModel("");
    } else {
      const selected = models.find((m) => m.id === id);
      setModelId(id);
      setModel(selected?.name || "");
      setCustomModel("");
    }
    setYear("");
    setErrors((prev) => ({ ...prev, model: "", year: "" }));
  };

  const handleYearChange = (e) => {
    setYear(e.target.value);
    setErrors((prev) => ({ ...prev, year: "" }));
  };

  const effectiveBrand = brandId === "__other__" ? customBrand.trim() : brand;
  const effectiveModel = modelId === "__other__" ? customModel.trim() : model;

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required.";
    const phone = form.phone.trim();
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) errs.phone = "Enter a valid 10-digit Indian phone number.";
    if (!form.vehicleNumber.trim()) errs.vehicleNumber = "Vehicle number is required.";
    if (!effectiveBrand) errs.brand = "Select or enter a car brand.";
    if (!effectiveModel) errs.model = "Select or enter a car model.";
    if (!year) errs.year = "Select the manufacturing year.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const vehicleModelStr = `${effectiveBrand} ${effectiveModel} ${year}`.trim();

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
          brand: effectiveBrand,
          model: `${effectiveModel} ${year}`.trim(),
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
      <Seo
        title="Vehicle Service History Check | Mycarboy"
        description="Verify a car's full service history before you buy. Mycarboy's VSH service surfaces past repairs, mileage records, and ownership data."
        keywords="service history check, vehicle service history, vehicle inspection, used car evaluation"
        path="/services/vsh"
      />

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
          <p className="vsh-desc">
            A Service History is a comprehensive record of a vehicle's past maintenance, repairs, and
            inspections. It serves as a "medical record" for a car, documenting every time it has been
            serviced by a mechanic or dealership.
          </p>

          <h3>Key Components</h3>
          <ul>
            <li><strong>Routine Maintenance:</strong> Records of oil changes, filter replacements, and fluid top-ups.</li>
            <li><strong>Major Repairs:</strong> Details on significant work, such as timing belt changes, brake overhauls, or transmission repairs.</li>
            <li><strong>Mileage Verification:</strong> Chronological odometer readings that help verify a vehicle's actual usage and prevent tampering.</li>
            <li><strong>Accident Repair History:</strong>Gain full visibility into previous structural or body repairs</li>
            <li><strong>Flooded Record Check:</strong>Do check water damage entries in OEM service records</li>
            <li><strong>Frequency:</strong> Proof of whether the car was serviced according to the manufacturer's recommended intervals (e.g., every 10,000 km or once a year).</li>
          </ul>

          <h3>Why It Matters</h3>
          <ul>
            <li><strong>Resale Value:</strong> A "Full Service History" (FSH) significantly increases a car's market value, as it proves the vehicle was well-maintained.</li>
            <li><strong>Safety &amp; Reliability:</strong> It provides peace of mind that critical safety components have been checked and replaced as needed.</li>
            <li><strong>Warranty Compliance:</strong> Many manufacturer warranties require proof of regular servicing to remain valid.</li>
            <li><strong>Transparency:</strong> For buyers, it eliminates guesswork regarding the mechanical health of a used vehicle.</li>
          </ul>

          <div className="vsh-meta-cards">
            <div className="vsh-meta-item">
              <span className="vsh-meta-label">Report Preparation Time</span>
              <span className="vsh-meta-value">12-15 hours</span>
            </div>
            {/* <div className="vsh-meta-item">
              <span className="vsh-meta-label">Data Sources</span>
              <span className="vsh-meta-value">Dealerships, OEM, Insurance, Govt Portals</span>
            </div> */}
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
              <select
                className={`vsh-input vsh-select ${errors.brand ? "vsh-input--error" : ""}`}
                value={brandId}
                onChange={handleBrandChange}
                disabled={loadingBrands}
              >
                <option value="">{loadingBrands ? "Loading brands..." : "Select a brand"}</option>
                <option value="__other__">Other (type manually)</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              {brandId === "__other__" && (
                <input
                  className={`vsh-input ${errors.brand ? "vsh-input--error" : ""}`}
                  type="text"
                  placeholder="Type brand name"
                  value={customBrand}
                  onChange={(e) => { setCustomBrand(e.target.value); setErrors((p) => ({ ...p, brand: "" })); }}
                  style={{ marginTop: 6 }}
                />
              )}
              {errors.brand && <p className="vsh-error">{errors.brand}</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">CAR MODEL <span className="vsh-required">*</span></label>
              <select
                className={`vsh-input vsh-select ${errors.model ? "vsh-input--error" : ""}`}
                value={modelId}
                onChange={handleModelChange}
                disabled={brandId === "__other__" ? false : (!brandId || loadingModels)}
              >
                <option value="">{!brandId ? "Select brand first" : loadingModels ? "Loading models..." : "Select a model"}</option>
                <option value="__other__">Other (type manually)</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              {modelId === "__other__" && (
                <input
                  className={`vsh-input ${errors.model ? "vsh-input--error" : ""}`}
                  type="text"
                  placeholder="Type model name"
                  value={customModel}
                  onChange={(e) => { setCustomModel(e.target.value); setErrors((p) => ({ ...p, model: "" })); }}
                  style={{ marginTop: 6 }}
                />
              )}
              {errors.model && <p className="vsh-error">{errors.model}</p>}
            </div>

            <div className="vsh-field">
              <label className="vsh-label">MANUFACTURING YEAR <span className="vsh-required">*</span></label>
              <select
                className={`vsh-input vsh-select ${errors.year ? "vsh-input--error" : ""}`}
                value={year}
                onChange={handleYearChange}
              >
                <option value="">Select year</option>
                {getYearOptions().map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              {errors.year && <p className="vsh-error">{errors.year}</p>}
            </div>

            {vehicleModelStr && (
              <div className="vsh-vehicle-preview">
                <span className="vsh-vehicle-preview__label">Vehicle:</span> {vehicleModelStr}
              </div>
            )}

            {submitError && <p className="vsh-submit-error">{submitError}</p>}

            {isAuthenticated && (
              <label className="terms-checkbox" style={{ padding: "10px 0" }}>
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <span>
                  I agree to the{" "}
                  <a href="/terms-vsh">
                    Terms & Conditions
                  </a>
                </span>
              </label>
            )}

            <button
              className="vsh-book-now-btn"
              onClick={handleBookNow}
              disabled={loading || (isAuthenticated && !termsAccepted)}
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
          <summary>What is a Service History check?</summary>
          <p>It is a verification process that tracks a vehicle's past maintenance, repairs, and insurance claims through authorized service center databases.</p>
        </details>
        <details>
          <summary>Why is verified service history important?</summary>
          <p>It proves that the car has been maintained according to manufacturer standards, which directly impacts the engine's longevity and the car's resale value.</p>
        </details>
        <details>
          <summary>Can service history verify the actual mileage?</summary>
          <p>Yes. By looking at the date and mileage of the last recorded service, we can confirm if the current odometer reading is logical and consistent.</p>
        </details>
        <details>
          <summary>Does it show if the car has had major engine work?</summary>
          <p>The records will list significant repairs, such as engine overhauls or transmission replacements, giving you a clear picture of the car's mechanical past.</p>
        </details>
        <details>
          <summary>What if a car has no official service history?</summary>
          <p>A lack of records is a major risk. It suggests the car was maintained at "roadside" garages with unknown part quality, making a professional physical inspection even more critical.</p>
        </details>
      </section>

      <Footer />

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
