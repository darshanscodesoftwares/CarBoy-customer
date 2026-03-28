import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import PaymentModal from "./PaymentModal";
import "./BookingFlow.css";

export default function VSHBookingFlow() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({ phone: user?.phone || "", vehicleNumber: "", vehicleModel: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [requestId, setRequestId] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleChange = (field) => (e) => {
    let val = e.target.value;
    if (field === "vehicleNumber") val = val.toUpperCase();
    if (field === "phone") val = val.replace(/[^0-9]/g, "").slice(0, 10);
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setSubmitError("");
  };

  const validate = () => {
    const errs = {};
    const phone = form.phone.trim();
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) errs.phone = "Enter a valid 10-digit Indian phone number.";
    if (!form.vehicleNumber.trim()) errs.vehicleNumber = "Vehicle registration number is required.";
    if (!form.vehicleModel.trim()) errs.vehicleModel = "Vehicle model is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      setSubmitError("");
      const res = await api.post("/api/customer/inspection-request", {
        serviceType: "VSH",
        customerSnapshot: {
          name: user.name,
          phone: form.phone.trim(),
          email: user.email,
        },
        vehicleSnapshot: {
          registrationNumber: form.vehicleNumber.trim(),
          model: form.vehicleModel.trim(),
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
    <div className="booking-flow">
      <header className="booking-flow__header">
        <h1>Vehicle Service History</h1>
        <p>Enter your vehicle details to get a full verified service history report.</p>
      </header>

      <div className="booking-flow__content">
        <div className="booking-flow__step-content" style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2 className="booking-flow__step-title" style={{ textAlign: "center" }}>Vehicle Details</h2>
          <p className="booking-flow__step-description" style={{ textAlign: "center" }}>
            We'll retrieve your vehicle's complete service history from official records.
          </p>

          <div className="vsh-form">
            <div className="vsh-form__group">
              <label className="vsh-form__label">
                Phone Number <span className="vsh-form__required">*</span>
              </label>
              <input
                className={`vsh-form__input ${errors.phone ? "vsh-form__input--error" : ""}`}
                type="tel"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={handleChange("phone")}
                maxLength={10}
              />
              {errors.phone && <p className="vsh-form__error">{errors.phone}</p>}
            </div>

            <div className="vsh-form__group">
              <label className="vsh-form__label">
                Vehicle Registration Number <span className="vsh-form__required">*</span>
              </label>
              <input
                className={`vsh-form__input ${errors.vehicleNumber ? "vsh-form__input--error" : ""}`}
                type="text"
                placeholder="e.g. TN09AB1234"
                value={form.vehicleNumber}
                onChange={handleChange("vehicleNumber")}
              />
              {errors.vehicleNumber && <p className="vsh-form__error">{errors.vehicleNumber}</p>}
            </div>

            <div className="vsh-form__group">
              <label className="vsh-form__label">
                Vehicle Model <span className="vsh-form__required">*</span>
              </label>
              <input
                className={`vsh-form__input ${errors.vehicleModel ? "vsh-form__input--error" : ""}`}
                type="text"
                placeholder="e.g. Maruti Swift 2020"
                value={form.vehicleModel}
                onChange={handleChange("vehicleModel")}
              />
              {errors.vehicleModel && <p className="vsh-form__error">{errors.vehicleModel}</p>}
            </div>

            <div className="vsh-customer-info">
              <p className="vsh-customer-info__label">Booking as</p>
              <p className="vsh-customer-info__value">
                {user?.name} &middot; {user?.phone} &middot; {user?.email}
              </p>
            </div>

            {submitError && <p className="vsh-form__submit-error">{submitError}</p>}

            <label className="terms-checkbox">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <a href="/terms-vsh" target="_blank" rel="noopener noreferrer">
                  Terms & Conditions
                </a>
              </span>
            </label>

            <button
              type="button"
              className="vsh-form__submit-btn"
              onClick={handleSubmit}
              disabled={loading || !termsAccepted}
            >
              {loading ? "Submitting..." : "Confirm & Pay"}
            </button>
          </div>
        </div>
      </div>

      {showPaymentModal && requestId && (
        <PaymentModal
          requestId={requestId}
          paymentType="FULL"
          customerName={user?.name}
          customerEmail={user?.email}
          customerPhone={form.phone || user?.phone}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
