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

  const amount = selectedModel?.price ? selectedModel.price * 100 : 0; // Convert to paise

  const handlePaymentSuccess = (paymentResult) => {
    setShowPaymentModal(false);
    onSubmit(paymentResult);
  };

  const handlePaymentError = (err) => {
    console.error("Payment error:", err);
    // Error is handled in the modal, user can retry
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
            <strong>{selectedModel?.price ? `₹${selectedModel.price}` : "Pricing on request"}</strong>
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

      {requestId && amount > 0 ? (
        <button
          type="button"
          className="book-inspection__primary-btn booking-flow__confirm-button"
          onClick={() => setShowPaymentModal(true)}
          disabled={loading || paymentStatus === "PAID"}
        >
          {paymentStatus === "PAID" ? "Payment Confirmed ✓" : "Proceed to Payment"}
        </button>
      ) : (
        <button
          type="button"
          className="book-inspection__primary-btn booking-flow__confirm-button"
          onClick={() => onSubmit(null)}
          disabled={loading}
        >
          {loading ? "Confirming..." : "Confirm Booking"}
        </button>
      )}

      {showPaymentModal && requestId && amount > 0 && (
        <PaymentModal
          requestId={requestId}
          amount={amount}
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
