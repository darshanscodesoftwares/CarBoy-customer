import { getServiceLabel } from "../../utils/serviceLabels";
import { useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import PaymentModal from "./PaymentModal";

export default function StepPayment({
  bookingState,
  serviceType,
  selectedModel,
  addOnVSH = false,
  addOnVSHPrice = 0,
  onAddOnToggle,
  onSubmit,
  loading,
  requestId,
  paymentStatus,
  paymentError,
  onChooseAnotherSlot,
  onSlotExpired,
}) {
  const { user } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState("FULL");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const basePrice = selectedModel?.price || 0;
  const fullPrice = basePrice + (addOnVSH ? addOnVSHPrice : 0);
  const partialPrice = Math.ceil(fullPrice / 2);

  const effectivePrice = appliedCoupon ? appliedCoupon.finalAmount : fullPrice;
  const effectivePartialPrice = partialPrice; // coupon never applies to partial

  const handleApplyCoupon = async () => {
    const trimmedCode = couponInput.trim().toUpperCase();
    if (!trimmedCode) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await api.post("/api/customer/coupons/validate", {
        code: trimmedCode,
        phone: user?.phone || bookingState.customerPhone,
        orderAmount: fullPrice,
      });
      setAppliedCoupon(res.data.data);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || "Invalid coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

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
            <strong>{getServiceLabel(serviceType)}</strong>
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
            <strong>{basePrice ? `₹${basePrice.toLocaleString("en-IN")}` : "Pricing on request"}</strong>
          </div>
          {addOnVSH && (
            <div className="booking-flow__summary-row">
              <span>Add-on: Car Service History:</span>
              <strong>+₹{addOnVSHPrice.toLocaleString("en-IN")}</strong>
            </div>
          )}
          {addOnVSH && bookingState.addOnVSHRegNo && (
            <div className="booking-flow__summary-row">
              <span>Vehicle Registration No.:</span>
              <strong>{bookingState.addOnVSHRegNo}</strong>
            </div>
          )}
          {addOnVSH && (
            <div className="booking-flow__summary-row booking-flow__summary-row--total">
              <span>Total:</span>
              <strong>₹{fullPrice.toLocaleString("en-IN")}</strong>
            </div>
          )}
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

        {/* VSH Add-on toggle — UCI only, before payment is initiated */}
        {serviceType === "UCI" && basePrice > 0 && !requestId && onAddOnToggle && (
          <div className="booking-flow__summary-section">
            <div className="addon-toggle">
              {addOnVSH ? (
                <div className="addon-toggle__active">
                  <div className="addon-toggle__active-info">
                    <span className="addon-toggle__check">✓</span>
                    <div>
                      <p className="addon-toggle__name">Car Service History added</p>
                      <p className="addon-toggle__desc">+₹{addOnVSHPrice} · Report delivered via email</p>
                      {bookingState.addOnVSHRegNo && (
                        <p className="addon-toggle__desc" style={{ marginTop: 4 }}>
                          Reg No: <strong>{bookingState.addOnVSHRegNo}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                  <button className="addon-toggle__remove-btn" onClick={() => onAddOnToggle(false)}>
                    Remove
                  </button>
                </div>
              ) : (
                <div className="addon-toggle__inactive">
                  <div className="addon-toggle__inactive-info">
                    <p className="addon-toggle__name">Car Service History</p>
                    <p className="addon-toggle__desc">Add a verified history report — ₹588</p>
                  </div>
                  <button className="addon-toggle__add-btn" onClick={() => onAddOnToggle(true)}>
                    + Add
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Coupon Code Section — full payment only */}
        {basePrice > 0 && paymentStatus !== "PAID" && paymentType === "FULL" && (
          <div className="booking-flow__summary-section coupon-section">
            <h3>Have a coupon code?</h3>
            {appliedCoupon ? (
              <div className="coupon-applied">
                <div className="coupon-applied__header">
                  <span className="coupon-applied__tag">
                    <span className="coupon-applied__check">✓</span> {appliedCoupon.code} applied
                  </span>
                  <button type="button" className="coupon-applied__remove" onClick={handleRemoveCoupon}>
                    Remove
                  </button>
                </div>
                <div className="coupon-applied__breakdown">
                  <div className="coupon-breakdown__row">
                    <span>Service Price:</span>
                    <span>₹{fullPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="coupon-breakdown__row coupon-breakdown__row--discount">
                    <span>
                      Discount{appliedCoupon.discountType === "PERCENTAGE" ? ` (${appliedCoupon.discountValue}%)` : ""}:
                    </span>
                    <span>−₹{appliedCoupon.discount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="coupon-breakdown__divider" />
                  <div className="coupon-breakdown__row coupon-breakdown__row--total">
                    <span>You Pay:</span>
                    <strong>₹{appliedCoupon.finalAmount.toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="coupon-input-row">
                <input
                  type="text"
                  className="coupon-input"
                  placeholder="ENTER CODE..."
                  value={couponInput}
                  onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError(null); }}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                  disabled={couponLoading}
                />
                <button
                  type="button"
                  className="coupon-apply-btn"
                  onClick={handleApplyCoupon}
                  disabled={couponLoading || !couponInput.trim()}
                >
                  {couponLoading ? <span className="coupon-spinner" /> : "Apply"}
                </button>
              </div>
            )}
            {couponError && <p className="coupon-error">❌ {couponError}</p>}
          </div>
        )}

        {/* Payment Type Selection */}
        {basePrice > 0 && paymentStatus !== "PAID" && (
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
                    <span className="payment-type-option__amount">₹{effectivePrice.toLocaleString("en-IN")}</span>
                  </div>
                  <p className="payment-type-option__desc">Pay the full amount now</p>
                </div>
              </label>

              <label
                className={`payment-type-option ${paymentType === "PARTIAL" ? "payment-type-option--selected" : ""}`}
                onClick={() => { setPaymentType("PARTIAL"); handleRemoveCoupon(); }}
              >
                <input
                  type="radio"
                  name="paymentType"
                  value="PARTIAL"
                  checked={paymentType === "PARTIAL"}
                  onChange={() => { setPaymentType("PARTIAL"); handleRemoveCoupon(); }}
                />
                <div className="payment-type-option__content">
                  <div className="payment-type-option__label">
                    Partial Payment
                    <span className="payment-type-option__amount">₹{effectivePartialPrice.toLocaleString("en-IN")}</span>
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
          Your payment is secured via Razorpay. Once confirmed, our inspection expert will reach out to schedule your visit.
        </p>
      </div>

      {basePrice > 0 && paymentStatus !== "PAID" && (
        <label className="terms-checkbox">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
          />
          <span>
            I agree to the{" "}
            <a href="/terms">
              Terms & Conditions
            </a>
          </span>
        </label>
      )}

      {basePrice > 0 ? (
        <button
          type="button"
          className="book-inspection__primary-btn booking-flow__confirm-button"
          onClick={handleProceedToPayment}
          disabled={loading || paymentStatus === "PAID" || !termsAccepted}
        >
          {paymentStatus === "PAID"
            ? "Payment Confirmed ✓"
            : `Pay ₹${(paymentType === "PARTIAL" ? effectivePartialPrice : effectivePrice).toLocaleString("en-IN")}`}
        </button>
      ) : (
        <p className="booking-flow__error-message">
          We couldn't load the price for your car. Please refresh the page, or go back and select your car again.
        </p>
      )}

      {showPaymentModal && requestId && (
        <PaymentModal
          requestId={requestId}
          paymentType={paymentType}
          couponCode={appliedCoupon?.code}
          amount={paymentType === "PARTIAL" ? effectivePartialPrice * 100 : effectivePrice * 100}
          customerName={bookingState.customerName}
          customerEmail={bookingState.customerEmail}
          customerPhone={bookingState.customerPhone}
          onSuccess={handlePaymentSuccess}
          onError={(err, isCouponError) => {
            if (isCouponError) {
              handleRemoveCoupon();
              setCouponError(err);
            }
          }}
          onClose={() => setShowPaymentModal(false)}
          onChooseAnotherSlot={() => {
            setShowPaymentModal(false);
            onChooseAnotherSlot?.();
          }}
          onSlotExpired={() => {
            setShowPaymentModal(false);
            onSlotExpired?.();
          }}
        />
      )}
    </div>
  );
}
