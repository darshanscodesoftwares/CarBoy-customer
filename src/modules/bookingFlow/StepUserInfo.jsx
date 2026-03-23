import { sanitizePhone } from "../../utils/phoneValidation";
import InputWithClear from "./InputWithClear";

export default function StepUserInfo({
  customerName,
  customerPhone,
  customerEmail,
  customerNotes,
  locationAddress,
  coordinates,
  onCustomerChange,
  errors,
}) {
  const handleChange = (field) => (e) => {
    const value = field === "customerPhone" ? sanitizePhone(e.target.value) : e.target.value;
    onCustomerChange(field, value);
  };

  const handleClear = (field) => {
    onCustomerChange(field, "");
  };

  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Your Information</h2>
      <p className="booking-flow__step-description">
        Provide your contact details.
      </p>

      <div className="book-inspection__field">
        <label htmlFor="customerName">Full Name *</label>
        <InputWithClear
          id="customerName"
          type="text"
          value={customerName}
          onChange={handleChange("customerName")}
          onClear={() => handleClear("customerName")}
          placeholder="Enter your full name"
          required
        />
        {errors.customerName && (
          <span className="book-inspection__error">{errors.customerName}</span>
        )}
      </div>

      <div className="book-inspection__field">
        <label htmlFor="customerPhone">Phone Number *</label>
        <InputWithClear
          id="customerPhone"
          type="tel"
          value={customerPhone}
          onChange={handleChange("customerPhone")}
          onClear={() => handleClear("customerPhone")}
          placeholder="Enter your phone number"
          maxLength={10}
          required
        />
        {errors.customerPhone && (
          <span className="book-inspection__error">{errors.customerPhone}</span>
        )}
      </div>

      <div className="book-inspection__field">
        <label htmlFor="customerEmail">Email *</label>
        <InputWithClear
          id="customerEmail"
          type="email"
          value={customerEmail}
          onChange={handleChange("customerEmail")}
          onClear={() => handleClear("customerEmail")}
          placeholder="Enter your email address"
          required
        />
        {errors.customerEmail && (
          <span className="book-inspection__error">{errors.customerEmail}</span>
        )}
      </div>

      <div className="booking-flow__info-box">
        <strong>Service Location:</strong>
        <p>{locationAddress}</p>
        <div>
          <small>📍 Latitude: {coordinates.lat ?? "Not set"}</small>
        </div>
        <div>
          <small>📍 Longitude: {coordinates.lng ?? "Not set"}</small>
        </div>
      </div>

      <div className="book-inspection__field">
        <label htmlFor="customerNotes">Customer Notes (Optional)</label>
        <textarea
          id="customerNotes"
          value={customerNotes}
          onChange={handleChange("customerNotes")}
          placeholder="Any specific concerns or instructions for the inspection?"
          maxLength={500}
        />
        <small style={{ color: "var(--color-text-muted)", fontSize: "0.8rem", marginTop: "4px" }}>
          {customerNotes.length}/500 characters
        </small>
      </div>
    </div>
  );
}
