import "./BookingFlow.css";

const ADDON_PRICE = 499;

export default function VSHAddOnModal({ onAccept, onDecline }) {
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
            <li>Avoid hidden issues and buy with confidence</li>
            <li>Verified from OEMs, dealerships &amp; government records</li>
            <li>Delivered via email along with your inspection report</li>
          </ul>
        </div>

        <div className="addon-modal__actions">
          <button className="addon-modal__decline-btn" onClick={onDecline}>
            No, Continue
          </button>
          <button className="addon-modal__accept-btn" onClick={onAccept}>
            Add Service — ₹{ADDON_PRICE}
          </button>
        </div>
      </div>
    </div>
  );
}
