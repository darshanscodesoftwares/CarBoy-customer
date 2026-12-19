import { getServiceLabel } from "../../utils/serviceLabels";
export default function StepPricing({
  serviceType,
  vehicleBrand,
  vehicleModel,
  vehicleYear,
  selectedModel,
  addOnVSH,
  addOnVSHPrice,
  addOnVSHRegNo,
  onAddOnToggle,
  onVSHRegNoChange,
}) {
  const basePrice = selectedModel?.price || 0;
  const totalPrice = basePrice + (addOnVSH ? addOnVSHPrice : 0);

  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Review Pricing</h2>
      <p className="booking-flow__step-description">
        Here's the service and pricing details for your inspection.
      </p>

      <div className="booking-flow__pricing-card">
        <div className="booking-flow__pricing-row">
          <span className="booking-flow__pricing-label">Service Type:</span>
          <span className="booking-flow__pricing-value">{getServiceLabel(serviceType)}</span>
        </div>

        {vehicleModel && <div className="booking-flow__pricing-row">
          <span className="booking-flow__pricing-label">Vehicle:</span>
          <span className="booking-flow__pricing-value">
            {vehicleBrand} {vehicleModel} ({vehicleYear})
          </span>
        </div>}

        <div className="booking-flow__pricing-divider" />

        {basePrice > 0 ? (
          <>
            <div className="booking-flow__pricing-row">
              <span className="booking-flow__pricing-label">
                {serviceType === "UCI" ? "Used Car Inspection (UCI)" : "Inspection Price"}:
              </span>
              <span className="booking-flow__pricing-value">₹{basePrice.toLocaleString("en-IN")}</span>
            </div>

            {addOnVSH && (
              <>
                <div className="booking-flow__pricing-row booking-flow__pricing-row--addon-header">
                  <span className="booking-flow__pricing-label">Add-on Services:</span>
                </div>
                <div className="booking-flow__pricing-row booking-flow__pricing-row--addon">
                  <span className="booking-flow__pricing-label">↳ Car Service History</span>
                  <span className="booking-flow__pricing-value">₹{addOnVSHPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="booking-flow__pricing-divider" />
                <div className="booking-flow__pricing-row booking-flow__pricing-row--highlight">
                  <span className="booking-flow__pricing-label booking-flow__pricing-label--bold">Total Amount:</span>
                  <span className="booking-flow__pricing-value booking-flow__pricing-value--bold">
                    ₹{totalPrice.toLocaleString("en-IN")}
                  </span>
                </div>
              </>
            )}

            {!addOnVSH && (
              <div className="booking-flow__pricing-row booking-flow__pricing-row--highlight">
                <span className="booking-flow__pricing-label booking-flow__pricing-label--bold">
                  Inspection Price:
                </span>
                <span className="booking-flow__pricing-value booking-flow__pricing-value--bold">
                  ₹{basePrice.toLocaleString("en-IN")}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="booking-flow__pricing-row booking-flow__pricing-row--highlight">
            <span className="booking-flow__pricing-label booking-flow__pricing-label--bold">
              Inspection Price:
            </span>
            <span className="booking-flow__pricing-value booking-flow__pricing-value--bold">
              {vehicleModel ? "Pricing on request" : "Available after selecting your car"}
            </span>
          </div>
        )}

        <p style={{ fontSize: 11, color: "#6b7280", margin: "4px 0 0" }}>* All prices are inclusive of GST</p>
        <p className="booking-flow__pricing-note">
          * Confirm car availability with seller and inform about our inspection, before scheduling inspection to avoid last minute confusions.
        </p>
      </div>

      {/* UCI add-on toggle — always visible so user can change their mind */}
      {serviceType === "UCI" && onAddOnToggle && (
        <div className="addon-toggle">
          {addOnVSH ? (
            <div className="addon-toggle__active" style={{ flexDirection: "column", alignItems: "stretch" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div className="addon-toggle__active-info">
                  <span className="addon-toggle__check">✓</span>
                  <div>
                    <p className="addon-toggle__name">Car Service History added</p>
                    <p className="addon-toggle__desc">+₹{addOnVSHPrice} · Report delivered via email</p>
                  </div>
                </div>
                <button className="addon-toggle__remove-btn" onClick={() => onAddOnToggle(false)}>
                  Remove
                </button>
              </div>
              <div className="addon-modal__reg-field" style={{ marginTop: 12 }}>
                <label className="addon-modal__reg-label">
                  Vehicle Registration No. <span className="addon-modal__reg-optional">(optional)</span>
                </label>
                <input
                  className="addon-modal__reg-input"
                  type="text"
                  placeholder="e.g. TN09AB1234"
                  value={addOnVSHRegNo || ""}
                  onChange={(e) => onVSHRegNoChange && onVSHRegNoChange(e.target.value.toUpperCase())}
                  maxLength={15}
                />
              </div>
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
      )}
    </div>
  );
}
