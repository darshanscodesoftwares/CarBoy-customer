import { useState } from "react";
import api from "../../services/api";
import { FiX } from "react-icons/fi";
import { sanitizePhone, isValidIndianPhone } from "../../utils/phoneValidation";
import InputWithClear from "./InputWithClear";

export default function EnquiryModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => {
    const value = field === "phone" ? sanitizePhone(e.target.value) : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleClear = (field) => {
    setFormData((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!isValidIndianPhone(formData.phone)) {
      setError("Enter a valid 10-digit Indian phone number.");
      return;
    }

    try {
      setLoading(true);
      // TODO: Replace with actual enquiry endpoint when available
      await api.post("/api/customer/enquiry", formData);
      setSubmitted(true);
      setTimeout(() => {
        onClose();
        setSubmitted(false);
        setFormData({ name: "", phone: "", address: "", message: "" });
      }, 2000);
    } catch (err) {
      console.error("Error submitting enquiry:", err);
      setError("Failed to submit enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="enquiry-modal-overlay" onClick={onClose}>
      <div className="enquiry-modal" onClick={(e) => e.stopPropagation()}>
        <div className="enquiry-modal__header">
          <h2>Enquire About Service</h2>
          <button
            type="button"
            className="enquiry-modal__close"
            onClick={onClose}
            aria-label="Close enquiry modal"
          >
            <FiX size={24} />
          </button>
        </div>

        {submitted ? (
          <div className="enquiry-modal__success">
            <p>✓ Thank you! We'll contact you soon.</p>
          </div>
        ) : (
          <form className="enquiry-modal__form" onSubmit={handleSubmit}>
            <div className="book-inspection__field">
              <label htmlFor="enquiry-name">Full Name *</label>
              <InputWithClear
                id="enquiry-name"
                type="text"
                value={formData.name}
                onChange={handleChange("name")}
                onClear={() => handleClear("name")}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="book-inspection__field">
              <label htmlFor="enquiry-phone">Phone Number *</label>
              <InputWithClear
                id="enquiry-phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange("phone")}
                onClear={() => handleClear("phone")}
                placeholder="Enter your phone number"
                maxLength={10}
                required
              />
            </div>

            <div className="book-inspection__field">
              <label htmlFor="enquiry-address">Address *</label>
              <InputWithClear
                id="enquiry-address"
                type="text"
                value={formData.address}
                onChange={handleChange("address")}
                onClear={() => handleClear("address")}
                placeholder="Enter your address"
                required
              />
            </div>

            <div className="book-inspection__field">
              <label htmlFor="enquiry-message">Message</label>
              <textarea
                id="enquiry-message"
                value={formData.message}
                onChange={handleChange("message")}
                placeholder="Tell us more about your needs..."
                rows="2"
              />
            </div>

            {error && <p className="book-inspection__error">{error}</p>}

            <div className="enquiry-modal__actions">
              <button
                type="button"
                className="book-inspection__secondary-btn"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="book-inspection__primary-btn"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Enquiry"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
