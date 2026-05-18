import { useState, useEffect, useCallback, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useJsApiLoader, GoogleMap, AdvancedMarker } from "@react-google-maps/api";
import api from "../services/api";
import useVehicleMaster from "../hooks/useVehicleMaster";
import { AuthContext } from "../contexts/AuthContext";
import styles from "./SYC.module.css";

const CITY_CENTERS = {
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Others: { lat: 11.1271, lng: 78.6569 },
};

const SYC = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { brands, models, getYearOptions, fetchModels } = useVehicleMaster();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    brandId: "",
    customBrand: "",
    modelId: "",
    customModel: "",
    year: "",
    city: "Chennai",
    notes: "",
  });

  const [markerLocation, setMarkerLocation] = useState(CITY_CENTERS.Chennai);
  const [resolvedAddress, setResolvedAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState("");

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ["places"],
  });

  useEffect(() => {
    if (!user) {
      navigate(`/login?return=/services/syc`);
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user?.name && !formData.fullName) {
      setFormData((prev) => ({ ...prev, fullName: user.name }));
    }
  }, [user, formData.fullName]);

  const handleCityChange = (e) => {
    const city = e.target.value;
    const center = CITY_CENTERS[city] || CITY_CENTERS.Others;
    setFormData((prev) => ({ ...prev, city }));
    setMarkerLocation(center);
    setResolvedAddress("");
  };

  const geocodeAddress = useCallback(async (lat, lng) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${
          import.meta.env.VITE_GOOGLE_MAPS_API_KEY
        }`
      );
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        setResolvedAddress(data.results[0].formatted_address);
      } else {
        setResolvedAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      }
    } catch (err) {
      console.error("Geocoding error:", err);
      setResolvedAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    }
  }, []);

  const handleMarkerDragEnd = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerLocation({ lat, lng });
    geocodeAddress(lat, lng);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      const numOnly = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: numOnly }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleBrandChange = (e) => {
    const selectedId = e.target.value;
    setFormData((prev) => ({
      ...prev,
      brandId: selectedId,
      customBrand: "",
      modelId: "",
      customModel: "",
    }));
    if (selectedId) {
      fetchModels(selectedId);
    }
  };

  const handleModelChange = (e) => {
    setFormData((prev) => ({ ...prev, modelId: e.target.value, customModel: "" }));
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) return "Full name is required";
    if (!formData.phone || formData.phone.length !== 10 || !/^[6-9]\d{9}$/.test(formData.phone)) {
      return "Valid 10-digit phone number is required";
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      return "Valid email is required";
    }
    if (!formData.brandId && !formData.customBrand.trim()) {
      return "Car brand is required";
    }
    if (!formData.modelId && !formData.customModel.trim()) {
      return "Car model is required";
    }
    if (!formData.year) return "Manufacturing year is required";
    if (!resolvedAddress.trim()) return "Car location is required — drag the marker on the map";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    try {
      const brandName = formData.brandId === "other"
        ? formData.customBrand.trim()
        : brands.find((b) => b._id === formData.brandId)?.name || "";
      const modelName = formData.modelId === "other"
        ? formData.customModel.trim()
        : models.find((m) => m._id === formData.modelId)?.name || formData.customModel.trim();

      await api.post("/api/customer/enquiry", {
        fullName: formData.fullName.trim(),
        phone: formData.phone,
        email: formData.email.trim(),
        address: resolvedAddress,
        city: formData.city,
        location: { lat: markerLocation.lat, lng: markerLocation.lng },
        vehicle: { brand: brandName, model: modelName, year: formData.year },
        notes: formData.notes.trim(),
      });
      setSubmitSuccess(true);
      setFormData({
        fullName: "",
        phone: "",
        email: "",
        brandId: "",
        customBrand: "",
        modelId: "",
        customModel: "",
        year: "",
        city: "Chennai",
        notes: "",
      });
      setMarkerLocation(CITY_CENTERS.Chennai);
      setResolvedAddress("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  if (loadError) {
    return <div className={styles.error}>Error loading map. Please refresh the page.</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* Left Column — Info */}
        <div className={styles.infoSection}>
          <h1>Sell Your Car</h1>
          <p>
            Have you decided to sell your car? We make the process simple and transparent. Our expert team will
            evaluate your vehicle and provide you with a fair, competitive offer based on its current market value.
          </p>
          <h3>Why Choose Us?</h3>
          <ul>
            <li>Professional vehicle evaluation</li>
            <li>Transparent pricing</li>
            <li>Quick process</li>
            <li>Expert consultation</li>
          </ul>
          <p>Fill out the form to get started. Our team will contact you shortly with an evaluation.</p>
        </div>

        {/* Right Column — Form */}
        <div className={styles.formSection}>
          {submitSuccess ? (
            <div className={styles.successCard}>
              <h3>Thank You!</h3>
              <p>Your enquiry has been received. Our team will contact you soon with more information.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2>SYC Enquiry Form</h2>

              {error && <div className={styles.errorMessage}>{error}</div>}

              <div className={styles.formGroup}>
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. 9876543210"
                  maxLength="10"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your.email@example.com"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Car Brand *</label>
                <select name="brandId" value={formData.brandId} onChange={handleBrandChange} required={!formData.customBrand}>
                  <option value="">Select a brand</option>
                  {brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                  <option value="other">Other</option>
                </select>
                {formData.brandId === "other" && (
                  <input
                    type="text"
                    name="customBrand"
                    value={formData.customBrand}
                    onChange={handleInputChange}
                    placeholder="Enter brand name"
                  />
                )}
              </div>

              <div className={styles.formGroup}>
                <label>Car Model *</label>
                {formData.brandId && formData.brandId !== "other" ? (
                  <>
                    <select name="modelId" value={formData.modelId} onChange={handleModelChange} required={!formData.customModel}>
                      <option value="">Select model</option>
                      {models.map((model) => (
                        <option key={model._id} value={model._id}>
                          {model.name}
                        </option>
                      ))}
                      <option value="other">Other</option>
                    </select>
                    {formData.modelId === "other" && (
                      <input
                        type="text"
                        name="customModel"
                        value={formData.customModel}
                        onChange={handleInputChange}
                        placeholder="Enter model name"
                      />
                    )}
                  </>
                ) : (
                  <input
                    type="text"
                    name="customModel"
                    value={formData.customModel}
                    onChange={handleInputChange}
                    placeholder="Enter model name"
                    required={!formData.modelId}
                  />
                )}
              </div>

              <div className={styles.formGroup}>
                <label>Manufacturing Year *</label>
                <select name="year" value={formData.year} onChange={handleInputChange} required>
                  <option value="">Select year</option>
                  {getYearOptions().map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>City *</label>
                <select name="city" value={formData.city} onChange={handleCityChange} required>
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div className={styles.mapContainer}>
                <label>Car Location (Drag marker on map) *</label>
                {isLoaded && (
                  <GoogleMap
                    zoom={10}
                    center={markerLocation}
                    mapContainerClassName={styles.map}
                    options={{
                      mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID,
                      gestureHandling: "greedy",
                    }}
                  >
                    <AdvancedMarker
                      position={markerLocation}
                      draggable={true}
                      onDragEnd={handleMarkerDragEnd}
                    />
                  </GoogleMap>
                )}
                {resolvedAddress && (
                  <div className={styles.addressDisplay}>
                    <strong>Location:</strong> {resolvedAddress}
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label>Additional Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Any additional details about your car (optional)"
                  rows="3"
                />
              </div>

              <button type="submit" disabled={isLoading} className={styles.submitBtn}>
                {isLoading ? "Submitting..." : "Submit Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SYC;
