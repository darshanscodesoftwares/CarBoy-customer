import { useState } from "react";
import "./BookingFlow.css";

const ADDON_PRICE = 588;

export default function VSHAddOnModal({ onAccept, onDecline }) {
  const [regNo, setRegNo] = useState("");

  return (
    <div className="addon-modal-overlay">
      <div className="addon-modal">
        <h3 className="addon-modal__title">Add a Service</h3>
        <p className="addon-modal__subtitle">
          Enhance your inspection with these additional services
        </p>

        <div className="addon-modal__card">
          <div className="addon-modal__card-header">
            <span className="addon-modal__card-name">Car Service History</span>
            <span className="addon-modal__card-price">+₹{ADDON_PRICE}</span>
          </div>
          <ul className="addon-modal__benefits">
            <li>Check your car's complete service and repair history in one place</li>
            <li>Service History Cost may differ based on brand, if cost increases we will notify before record purchase</li>
            <li>It will take 15 hours to get</li>
            <li>Delivered via email along with your inspection report</li>
          </ul>
          <div className="addon-modal__reg-field">
            <label className="addon-modal__reg-label">Vehicle Registration No. <span className="addon-modal__reg-optional">(optional)</span></label>
            <input
              className="addon-modal__reg-input"
              type="text"
              placeholder="e.g. TN09AB1234"
              value={regNo}
              onChange={(e) => setRegNo(e.target.value.toUpperCase())}
              maxLength={15}
            />
          </div>
        </div>

        <div className="addon-modal__actions">
          <button className="addon-modal__decline-btn" onClick={onDecline}>
            No, Continue
          </button>
          <button className="addon-modal__accept-btn" onClick={() => onAccept(regNo.trim())}>
            Add Service — ₹{ADDON_PRICE}
          </button>
        </div>
      </div>
    </div>
  );
}
