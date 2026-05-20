import { useState } from "react";
import { processPayment } from "../../services/payment.service";

const COUPON_ERRORS = [
  "Invalid coupon code",
  "This coupon has expired",
  "This coupon is not valid for your account",
  "You have already used this coupon",
  "This coupon has reached its maximum usage limit",
];

export default function PaymentModal({
  requestId,
  paymentType = "FULL",
  couponCode,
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
        paymentType,
        couponCode,
        customerName,
        customerEmail,
        customerPhone,
      });

      onSuccess(paymentResult);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Payment failed";
      const isCouponError = COUPON_ERRORS.includes(errorMessage);
      if (isCouponError) {
        onError?.(errorMessage, true);
        onClose();
        return;
      }
      setError(errorMessage);
      onError?.(err, false);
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
              <span>Customer:</span>
              <strong>{customerName}</strong>
            </div>
            <div className="payment-modal__row">
              <span>Payment Type:</span>
              <strong>{paymentType === "PARTIAL" ? "Partial (50%)" : "Full Payment"}</strong>
            </div>
            {amount != null && (
              <div className="payment-modal__row payment-modal__amount">
                <span>Amount:</span>
                <strong>{formatAmount(amount)}</strong>
              </div>
            )}
          </div>
          <p style={{ fontSize: 11, color: "#6b7280", marginTop: 6 }}>* All prices are inclusive of GST</p>

          {error && (
            <div className="payment-modal__error">
              <p>{error}</p>
              <small>You can retry by clicking "Pay Now" again</small>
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
