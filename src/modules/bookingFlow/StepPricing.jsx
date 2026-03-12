export default function StepPricing({
  serviceType,
  vehicleBrand,
  vehicleModel,
  vehicleYear,
  selectedModel,
}) {
  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Review Pricing</h2>
      <p className="booking-flow__step-description">
        Here's the service and pricing details for your inspection.
      </p>

      <div className="booking-flow__pricing-card">
        <div className="booking-flow__pricing-row">
          <span className="booking-flow__pricing-label">Service Type:</span>
          <span className="booking-flow__pricing-value">{serviceType}</span>
        </div>

        <div className="booking-flow__pricing-row">
          <span className="booking-flow__pricing-label">Vehicle:</span>
          <span className="booking-flow__pricing-value">
            {vehicleBrand} {vehicleModel} ({vehicleYear})
          </span>
        </div>

        <div className="booking-flow__pricing-divider" />

        <div className="booking-flow__pricing-row booking-flow__pricing-row--highlight">
          <span className="booking-flow__pricing-label booking-flow__pricing-label--bold">
            Inspection Price:
          </span>
          <span className="booking-flow__pricing-value booking-flow__pricing-value--bold">
            {selectedModel?.price ? `₹${selectedModel.price}` : "Pricing on request"}
          </span>
        </div>

        <p className="booking-flow__pricing-note">
          * This is an estimated price. Final pricing may vary based on location and
          service requirements.
        </p>
      </div>
    </div>
  );
}
