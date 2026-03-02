import { useState } from "react";
import { processPayment } from "../../services/payment.service";

export default function PaymentModal({
  requestId,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onError,
  onClose,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const formatAmount = (paise) => {
    return `₹${(paise / 100).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  };

  const handlePaymentClick = async () => {
    try {
      setLoading(true);
      setError(null);

      const paymentResult = await processPayment({
        requestId,
        customerName,
        customerEmail,
        customerPhone,
      });

      onSuccess(paymentResult);
    } catch (err) {
      const errorMessage = err.message || "Payment failed";
      setError(errorMessage);
      onError?.(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <button
          type="button"
          className="payment-modal__close"
          onClick={onClose}
          disabled={loading}
        >
          ✕
        </button>

        <div className="payment-modal__content">
          <h2>Confirm Payment</h2>
          <p className="payment-modal__description">
            Complete your payment to confirm the inspection booking
          </p>

          <div className="payment-modal__details">
            <div className="payment-modal__row">
              <span>Request ID:</span>
              <strong>{requestId}</strong>
            </div>
            <div className="payment-modal__row">
              <span>Customer:</span>
              <strong>{customerName}</strong>
            </div>
            <div className="payment-modal__row payment-modal__amount">
              <span>Amount:</span>
              <strong>{formatAmount(amount)}</strong>
            </div>
          </div>

          {error && (
            <div className="payment-modal__error">
              <p>{error}</p>
            </div>
          )}

          <div className="payment-modal__actions">
            <button
              type="button"
              className="book-inspection__secondary-btn"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="book-inspection__primary-btn"
              onClick={handlePaymentClick}
              disabled={loading}
            >
              {loading ? "Processing..." : "Pay Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
