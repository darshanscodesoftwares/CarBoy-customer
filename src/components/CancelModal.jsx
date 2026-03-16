import { useState } from "react";
import api from "../services/api";
import "./Modal.css";

export default function CancelModal({ booking, onClose, onSuccess }) {
  const [reason, setReason] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for cancellation.");
      return;
    }
    if (!agreed) {
      setError("You must agree to the Terms and Conditions.");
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

        <div className="modal__actions">
          <button
            className="btn btn--outline"
            onClick={handleSubmit}
            disabled={loading}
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
