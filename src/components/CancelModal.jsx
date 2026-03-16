import { useState, useEffect, useMemo } from "react";
import api from "../services/api";
import "./Modal.css";

export default function CancelModal({ booking, onClose, onSuccess }) {
  const [reason, setReason] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [agreedToFee, setAgreedToFee] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [policy, setPolicy] = useState({ cutoffHours: 1, feePercent: 20 });

  useEffect(() => {
    api.get("/api/customer/settings/cancellation-policy")
      .then((res) => {
        const data = res.data?.data;
        if (data) setPolicy(data);
      })
      .catch(() => {});
  }, []);

  const paidAmount = booking?.payment?.amount ?? null;

  const isLateCancel = useMemo(() => {
    const scheduleDate = booking?.schedule?.date ? new Date(booking.schedule.date) : null;
    if (!scheduleDate) return false;
    const diffMs = scheduleDate.getTime() - Date.now();
    return diffMs >= 0 && diffMs <= policy.cutoffHours * 60 * 60 * 1000;
  }, [booking, policy.cutoffHours]);

  const cancellationFee = isLateCancel && paidAmount ? Math.round(paidAmount * (policy.feePercent / 100)) : 0;
  const refundAmount = paidAmount != null ? paidAmount - cancellationFee : null;

  const canSubmit = reason.trim() && agreed && (!isLateCancel || agreedToFee);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for cancellation.");
      return;
    }
    if (!agreed) {
      setError("You must agree to the Terms and Conditions.");
      return;
    }
    if (isLateCancel && !agreedToFee) {
      setError("You must acknowledge the cancellation fee to proceed.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const requestId = booking.requestId || booking._id;
      await api.post(`/api/customer/inspection-requests/${requestId}/cancel`, {
        reason: reason.trim(),
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Cancel Booking</h2>
          <button className="modal__close" onClick={onClose}>&times;</button>
        </div>

        <p className="modal__subtitle">Are you sure you want to cancel your booking?</p>

        {error && <div className="modal__error">{error}</div>}

        <div className="modal__field">
          <label>Reason for Cancellation</label>
          <textarea
            placeholder="Enter the reason for cancellation..."
            value={reason}
            onChange={(e) => { setReason(e.target.value); setError(""); }}
            maxLength={500}
            rows={4}
          />
        </div>

        <label className="modal__terms">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => { setAgreed(e.target.checked); setError(""); }}
          />
          <span>
            By proceeding you agree to the{" "}
            <a href="/terms" target="_blank" rel="noreferrer">Terms and Conditions</a>, and our{" "}
            <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>
          </span>
        </label>

        {isLateCancel ? (
          <div className="modal__late-warning">
            <div className="modal__late-warning-title">⚠️ Late Cancellation Warning</div>
            <p>Your inspection is scheduled within the next {policy.cutoffHours} {policy.cutoffHours === 1 ? "hour" : "hours"}.</p>
            {paidAmount != null && (
              <div className="modal__fee-breakdown">
                <div className="modal__fee-row">
                  <span>Paid Amount</span>
                  <span>₹{paidAmount}</span>
                </div>
                <div className="modal__fee-row modal__fee-row--deduct">
                  <span>Cancellation Fee ({policy.feePercent}%)</span>
                  <span>-₹{cancellationFee}</span>
                </div>
                <div className="modal__fee-row modal__fee-row--total">
                  <span>You will receive</span>
                  <span>₹{refundAmount}</span>
                </div>
              </div>
            )}
            <label className="modal__terms modal__terms--fee">
              <input
                type="checkbox"
                checked={agreedToFee}
                onChange={(e) => { setAgreedToFee(e.target.checked); setError(""); }}
              />
              <span>I understand and agree to the cancellation fee</span>
            </label>
          </div>
        ) : (
          <div className="modal__policy">
            <div className="modal__policy-title">ℹ️ Cancellation Policy</div>
            <p>Free cancellation is available up to {policy.cutoffHours} {policy.cutoffHours === 1 ? "hour" : "hours"} before your scheduled inspection.</p>
            <p>Cancellations within {policy.cutoffHours} {policy.cutoffHours === 1 ? "hour" : "hours"} of the inspection time will incur a {policy.feePercent}% cancellation fee.</p>
          </div>
        )}

        <div className="modal__actions">
          <button
            className="btn btn--outline"
            onClick={handleSubmit}
            disabled={loading || !canSubmit}
          >
            {loading ? "Submitting..." : "Confirm Cancellation"}
          </button>
          <button className="btn btn--primary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
