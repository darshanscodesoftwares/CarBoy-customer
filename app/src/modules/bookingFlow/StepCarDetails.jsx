export default function StepCarDetails({
  vehicleBrandId,
  vehicleBrand,
  vehicleModelId,
  vehicleModel,
  vehicleYear,
  onBrandChange,
  onModelChange,
  onYearChange,
  brands,
  models,
  loadingBrands,
  loadingModels,
  errors,
  vehicleError,
  onFetchModels,
  getYearOptions,
}) {
  const handleBrandChange = (e) => {
    const selectedBrandId = e.target.value;
    const selectedBrand = brands.find((b) => b.id === selectedBrandId);

    onBrandChange(selectedBrandId, selectedBrand?.name || "");

    if (selectedBrandId) {
      onFetchModels(selectedBrandId);
    }
  };

  const handleModelChange = (e) => {
    const selectedModelId = e.target.value;
    const selectedModel = models.find((m) => m.id === selectedModelId);

    onModelChange(selectedModelId, selectedModel?.name || "");
  };

  const handleYearChange = (e) => {
    const { value } = e.target;
    onYearChange(value);
  };

  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Select Your Car</h2>
      <p className="booking-flow__step-description">
        Choose your vehicle brand, model, and year.
      </p>

      {vehicleError && (
        <p style={{ color: "#e74c3c", marginBottom: "1rem" }}>{vehicleError}</p>
      )}

      <div className="book-inspection__field">
        <label htmlFor="brand">Brand *</label>
        <select
          id="brand"
          value={vehicleBrandId}
          onChange={handleBrandChange}
          disabled={loadingBrands}
          required
        >
          <option value="">
            {loadingBrands ? "Loading brands..." : "Select a brand"}
          </option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
        {errors.vehicleBrand && (
          <span className="book-inspection__error">{errors.vehicleBrand}</span>
        )}
      </div>

      <div className="book-inspection__field">
        <label htmlFor="model">Model *</label>
        <select
          id="model"
          value={vehicleModelId}
          onChange={handleModelChange}
          disabled={!vehicleBrandId || loadingModels}
          required
        >
          <option value="">
            {!vehicleBrandId
              ? "Select a brand first"
              : loadingModels
                ? "Loading models..."
                : "Select a model"}
          </option>
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>
        {errors.vehicleModel && (
          <span className="book-inspection__error">{errors.vehicleModel}</span>
        )}
      </div>

      <div className="book-inspection__field">
        <label htmlFor="year">Year *</label>
        <select
          id="year"
          value={vehicleYear}
          onChange={handleYearChange}
          required
        >
          <option value="">Select a year</option>
          {getYearOptions().map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        {errors.vehicleYear && (
          <span className="book-inspection__error">{errors.vehicleYear}</span>
        )}
      </div>
    </div>
  );
}
