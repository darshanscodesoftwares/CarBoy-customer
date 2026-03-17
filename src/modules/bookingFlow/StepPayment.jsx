import { useState } from "react";
import PaymentModal from "./PaymentModal";

export default function StepPayment({
  bookingState,
  serviceType,
  selectedModel,
  onSubmit,
  loading,
  requestId,
  paymentStatus,
  paymentError,
}) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState("FULL");

  const fullPrice = selectedModel?.price || 0;
  const partialPrice = Math.ceil(fullPrice / 2);

  const handleProceedToPayment = async () => {
    if (!requestId) {
      await onSubmit();
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (paymentResult) => {
    setShowPaymentModal(false);
    onSubmit(paymentResult);
  };

  const handlePaymentError = (err) => {
    console.error("Payment error:", err);
  };

  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Confirm Booking</h2>
      <p className="booking-flow__step-description">
        Review your booking details and confirm to proceed.
      </p>

      <div className="booking-flow__summary-card">
        <div className="booking-flow__summary-section">
          <h3>Service Information</h3>
          <div className="booking-flow__summary-row">
            <span>Service Type:</span>
            <strong>{serviceType}</strong>
          </div>
        </div>

        <div className="booking-flow__summary-section">
          <h3>Vehicle Details</h3>
          <div className="booking-flow__summary-row">
            <span>Brand:</span>
            <strong>{bookingState.vehicleBrand}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Model:</span>
            <strong>{bookingState.vehicleModel}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Year:</span>
            <strong>{bookingState.vehicleYear}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Price:</span>
            <strong>{fullPrice ? `₹${fullPrice}` : "Pricing on request"}</strong>
          </div>
        </div>

        <div className="booking-flow__summary-section">
          <h3>Your Information</h3>
          <div className="booking-flow__summary-row">
            <span>Name:</span>
            <strong>{bookingState.customerName}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Phone:</span>
            <strong>{bookingState.customerPhone}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Email:</span>
            <strong>{bookingState.customerEmail}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Address:</span>
            <strong>{bookingState.locationAddress}</strong>
          </div>
          {bookingState.customerNotes && (
            <div className="booking-flow__summary-row">
              <span>Notes:</span>
              <strong>{bookingState.customerNotes}</strong>
            </div>
          )}
        </div>

        <div className="booking-flow__summary-section">
          <h3>Inspection Schedule</h3>
          <div className="booking-flow__summary-row">
            <span>Date:</span>
            <strong>{bookingState.scheduledDate}</strong>
          </div>
          <div className="booking-flow__summary-row">
            <span>Time Slot:</span>
            <strong>{bookingState.scheduledSlot}</strong>
          </div>
        </div>

        <div className="booking-flow__summary-divider" />

        {/* Payment Type Selection */}
        {fullPrice > 0 && paymentStatus !== "PAID" && (
          <div className="booking-flow__summary-section">
            <h3>Choose Payment Option</h3>
            <div className="payment-type-options">
              <label
                className={`payment-type-option ${paymentType === "FULL" ? "payment-type-option--selected" : ""}`}
                onClick={() => setPaymentType("FULL")}
              >
                <input
                  type="radio"
                  name="paymentType"
                  value="FULL"
                  checked={paymentType === "FULL"}
                  onChange={() => setPaymentType("FULL")}
                />
                <div className="payment-type-option__content">
                  <div className="payment-type-option__label">
                    Full Payment
                    <span className="payment-type-option__amount">₹{fullPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <p className="payment-type-option__desc">Pay the full amount now</p>
                </div>
              </label>

              <label
                className={`payment-type-option ${paymentType === "PARTIAL" ? "payment-type-option--selected" : ""}`}
                onClick={() => setPaymentType("PARTIAL")}
              >
                <input
                  type="radio"
                  name="paymentType"
                  value="PARTIAL"
                  checked={paymentType === "PARTIAL"}
                  onChange={() => setPaymentType("PARTIAL")}
                />
                <div className="payment-type-option__content">
                  <div className="payment-type-option__label">
                    Partial Payment
                    <span className="payment-type-option__amount">₹{partialPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <p className="payment-type-option__desc">Pay 50% now, rest later</p>
                </div>
              </label>
            </div>
          </div>
        )}

        {paymentStatus === "PAID" && (
          <div className="booking-flow__success-message">
            ✓ Payment Confirmed!
          </div>
        )}

        {paymentError && (
          <div className="booking-flow__error-message">
            {paymentError}
          </div>
        )}

        <p className="booking-flow__summary-note">
          By clicking "Confirm Booking", you agree to our terms and conditions. Our
          inspection expert will contact you to confirm the booking.
        </p>
      </div>

      {fullPrice > 0 ? (
        <button
          type="button"
          className="book-inspection__primary-btn booking-flow__confirm-button"
          onClick={handleProceedToPayment}
          disabled={loading || paymentStatus === "PAID"}
        >
          {paymentStatus === "PAID" ? "Payment Confirmed ✓" : "Proceed to Payment"}
        </button>
      ) : null}

      {showPaymentModal && requestId && (
        <PaymentModal
          requestId={requestId}
          paymentType={paymentType}
          amount={paymentType === "PARTIAL" ? partialPrice * 100 : fullPrice * 100}
          customerName={bookingState.customerName}
          customerEmail={bookingState.customerEmail}
          customerPhone={bookingState.customerPhone}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
