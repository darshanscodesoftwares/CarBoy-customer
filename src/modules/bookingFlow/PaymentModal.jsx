import { useEffect, useState } from "react";
import { processPayment } from "../../services/payment.service";

const COUPON_ERRORS = [
  "Invalid coupon code",
  "This coupon has expired",
  "This coupon is not valid for your account",
  "You have already used this coupon",
  "This coupon has reached its maximum usage limit",
];

const mmss = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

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
  onChooseAnotherSlot,
  onSlotExpired,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Slot was reserved by another customer (Coimbatore single-expert race).
  const [slotConflict, setSlotConflict] = useState(false);
  // The customer's own 2-min hold ran out and Razorpay auto-closed. Distinct from
  // slotConflict (someone else's hold): here we hide Pay Now and send them back
  // to Location (step 1) to start over.
  const [slotExpired, setSlotExpired] = useState(false);
  const [holdExpiresAt, setHoldExpiresAt] = useState(null);
  const [remaining, setRemaining] = useState(0);

  // Live countdown so the customer can see the slot is held only temporarily.
  useEffect(() => {
    if (!holdExpiresAt) return;
    const tick = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000)
      );
      setRemaining(diff);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [holdExpiresAt]);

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
      setSlotConflict(false);
      setSlotExpired(false);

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
      const data = err.response?.data;
      const errorMessage = data?.message || err.message || "Payment failed";

      // Slot was just taken by another customer → guide them to pick another.
      if (data?.slotConflict) {
        setSlotConflict(true);
        setHoldExpiresAt(data.expiresAt || null);
        setError(errorMessage);
        onError?.(err, false);
        return;
      }

      // The 2-minute hold expired (Razorpay auto-closed). No retry from here —
      // hide Pay Now and route them back to Location to start again.
      if (err?.message && err.message.toLowerCase().includes("slot reservation expired")) {
        setSlotExpired(true);
        setError(errorMessage);
        onError?.(err, false);
        return;
      }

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
          onClick={slotExpired ? (onSlotExpired || onClose) : onClose}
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

          {slotConflict ? (
            <div
              className="payment-modal__error"
              style={{ background: "#fff7ed", border: "1px solid #fdba74" }}
            >
              <p style={{ color: "#9a3412", fontWeight: 600 }}>{error}</p>
              {/* Timer hidden per request — countdown machinery kept intact. */}
            </div>
          ) : (
            error && (
              <div className="payment-modal__error">
                <p>{error}</p>
                <small>
                  {slotExpired
                    ? "Please go back and select a slot again"
                    : 'You can retry by clicking "Pay Now" again'}
                </small>
              </div>
            )
          )}

          <div className="payment-modal__actions">
            {slotConflict ? (
              <button
                type="button"
                className="book-inspection__primary-btn"
                onClick={onChooseAnotherSlot || onClose}
              >
                Choose Another Slot
              </button>
            ) : slotExpired ? (
              // Hold expired: no Pay Now. Back (and the X) route to Location.
              <button
                type="button"
                className="book-inspection__primary-btn"
                onClick={onSlotExpired || onClose}
              >
                Back
              </button>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
