import { useState } from "react";
import { LuClipboardList, LuBell, LuClock, LuMail, LuTrendingUp } from "react-icons/lu";
import "./BookingFlow.css";

const ADDON_PRICE = 588;

const BENEFITS = [
  { icon: LuClipboardList, text: "Complete service & repair history in one place" },
  { icon: LuBell,          text: "We notify you before purchase if cost differs by brand" },
  { icon: LuClock,         text: "Delivered within 15 hours" },
  { icon: LuMail,          text: "Sent to your email with the inspection report" },
];

export default function VSHAddOnModal({ onAccept, onDecline }) {
  const [regNo, setRegNo] = useState("");

  return (
    <div className="addon-modal-overlay">
      <div className="addon-modal">

        {/* Social proof banner */}
        <div className="addon-modal__social-proof">
          <LuTrendingUp className="addon-modal__social-proof-icon" size={15} />
          <span>80% of customers add this to their inspection</span>
        </div>

        <div className="addon-modal__header">
          <h3 className="addon-modal__title">Car Service History</h3>
          <span className="addon-modal__price-badge">+₹{ADDON_PRICE}</span>
        </div>
        <p className="addon-modal__subtitle">
          Know your car's full past before you commit to buying it.
        </p>

        <ul className="addon-modal__benefits">
          {BENEFITS.map((b, i) => (
            <li key={i} className="addon-modal__benefit-item">
              <b.icon className="addon-modal__benefit-icon" size={15} />
              <span className="addon-modal__benefit-text">{b.text}</span>
            </li>
          ))}
        </ul>

        <div className="addon-modal__reg-field">
          <label className="addon-modal__reg-label">
            Vehicle Registration No. <span className="addon-modal__reg-optional">(optional)</span>
          </label>
          <input
            className="addon-modal__reg-input"
            type="text"
            placeholder="e.g. TN09AB1234"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value.toUpperCase())}
            maxLength={15}
          />
        </div>

        <div className="addon-modal__actions">
          <button className="addon-modal__decline-btn" onClick={onDecline}>
            No, thanks
          </button>
          <button className="addon-modal__accept-btn" onClick={() => onAccept(regNo.trim())}>
            Add — ₹{ADDON_PRICE}
          </button>
        </div>

      </div>
    </div>
  );
}
