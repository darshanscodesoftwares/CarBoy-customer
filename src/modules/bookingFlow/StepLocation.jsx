import { useState } from "react";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import AdvancedMarker from "../../pages/AdvancedMarker";
import InputWithClear from "./InputWithClear";

const GOOGLE_MAPS_LIBRARIES = ["marker"];

async function geocodeAddress(address) {
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
  );
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("Address not found");
  }
  const { lat, lng } = data.results[0].geometry.location;
  return { lat, lng };
}

export default function StepLocation({
  district,
  locationAddress,
  coordinates,
  onDistrictChange,
  onAddressChange,
  onConfirmLocation,
  errors,
  onEnquiry,
}) {
  // Tiruchirappalli on hold — client paused this area
  // const SERVICEABLE_DISTRICTS = ["Chennai", "Coimbatore", "Tiruchirappalli", "Madurai", "Tiruppur"];
  const SERVICEABLE_DISTRICTS = ["Chennai", "Coimbatore", "Madurai", "Tiruppur"];

  const [mapOpen, setMapOpen] = useState(false);
  const [markerPosition, setMarkerPosition] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [mapError, setMapError] = useState("");

  const { isLoaded: mapsLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const mapContainerStyle = {
    width: "100%",
    height: "400px",
  };

  const handleDistrictChange = (e) => {
    const selectedDistrict = e.target.value;
    onDistrictChange(selectedDistrict);

    // If user selects "Other", open enquiry modal
    if (selectedDistrict === "Other") {
      onEnquiry(true);
    }

    // Clear address when switching districts
    if (SERVICEABLE_DISTRICTS.includes(selectedDistrict)) {
      if (locationAddress.trim()) {
        const prevDistrictOnly = SERVICEABLE_DISTRICTS.some(
          (d) => locationAddress.trim().toLowerCase() === d.toLowerCase()
        );
        if (prevDistrictOnly) onAddressChange("");
      }
    }
  };

  const handleAddressChange = (e) => {
    onAddressChange(e.target.value);
  };

  // Check if address contains a different district than the selected one
  const otherDistrict = SERVICEABLE_DISTRICTS.find(
    (d) =>
      d.toLowerCase() !== district?.toLowerCase() &&
      locationAddress.toLowerCase().includes(d.toLowerCase())
  );

  // Build full address with district for geocoding
  const getFullAddress = () => {
    const trimmed = locationAddress.trim();
    if (!trimmed || !district) return trimmed;
    if (trimmed.toLowerCase().includes(district.toLowerCase())) return trimmed;
    return `${trimmed}, ${district}`;
  };

  const handlePickOnMap = async () => {
    setMapError("");
    if (!locationAddress.trim()) {
      setMapError("Address is required before opening the map.");
      return;
    }

    try {
      const { lat, lng } = await geocodeAddress(getFullAddress());
      setMarkerPosition({ lat, lng });
      setMapOpen(true);
    } catch (error) {
      setMapError("Unable to find the address. Please refine it and try again.");
    }
  };

  const handleConfirmLocationClick = () => {
    if (!markerPosition) {
      setMapError("Please drop the pin on the correct location.");
      return;
    }
    onConfirmLocation(markerPosition.lat, markerPosition.lng);
    setMapOpen(false);
    setMapError("");
  };

  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Select Your Location</h2>
      <p className="booking-flow__step-description">
        Choose your district and confirm your exact location on the map.
      </p>

      <div className="book-inspection__field">
        <label htmlFor="district">District *</label>
        <select
          id="district"
          value={district}
          onChange={handleDistrictChange}
          required
        >
          <option value="">Select a district</option>
          <option value="Chennai">Chennai</option>
          <option value="Coimbatore">Coimbatore</option>
          {/* Tiruchirappalli on hold — client paused this area */}
          {/* <option value="Tiruchirappalli">Tiruchirappalli</option> */}
          <option value="Madurai">Madurai</option>
          <option value="Tiruppur">Tiruppur</option>
          <option value="Other">Other</option>
        </select>
        {errors.district && (
          <span className="book-inspection__error">{errors.district}</span>
        )}
      </div>

      {district && SERVICEABLE_DISTRICTS.includes(district) && (
        <>
          <div className="book-inspection__field">
            <label htmlFor="locationAddress">Service Address *</label>
            <InputWithClear
              id="locationAddress"
              type="text"
              value={locationAddress}
              onChange={handleAddressChange}
              onClear={() => {
                handleAddressChange({ target: { value: "" } });
              }}
              placeholder={district ? `e.g., 12 Gandhi Nagar, ${district}` : "Enter the address for inspection"}
              required
            />
            {errors.locationAddress && (
              <span className="book-inspection__error">
                {errors.locationAddress}
              </span>
            )}
            {otherDistrict && !errors.locationAddress && (
              <span className="book-inspection__hint">
                Your address mentions "{otherDistrict}" but you selected "{district}". Please check your district selection.
              </span>
            )}
          </div>

          <div className="book-inspection__map-actions">
            <button
              type="button"
              className="book-inspection__secondary-btn"
              onClick={handlePickOnMap}
            >
              Choose on Map
            </button>
          </div>

          {mapOpen && (
            <div className="book-inspection__map-wrapper">
              {mapsLoaded ? (
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={markerPosition}
                  zoom={14}
                  options={{
                    mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID,
                  }}
                  onLoad={(map) => setMapInstance(map)}
                >
                  {markerPosition && (
                    <AdvancedMarker
                      map={mapInstance}
                      position={markerPosition}
                      onDragEnd={(coords) => setMarkerPosition(coords)}
                    />
                  )}
                </GoogleMap>
              ) : (
                <div className="book-inspection__map-loading">Loading map...</div>
              )}
              {mapError && <p className="book-inspection__error">{mapError}</p>}
              <button
                type="button"
                className="book-inspection__primary-btn"
                onClick={handleConfirmLocationClick}
              >
                Confirm Location
              </button>
            </div>
          )}

          <div className="book-inspection__coordinates">
            <div>
              <strong>Latitude:</strong> {coordinates.lat ?? "Not set"}
            </div>
            <div>
              <strong>Longitude:</strong> {coordinates.lng ?? "Not set"}
            </div>
            {errors.locationCoordinates && (
              <span className="book-inspection__error">
                {errors.locationCoordinates}
              </span>
            )}
          </div>

          {locationAddress.trim() && coordinates.lat !== null && !otherDistrict && (
            <div className="booking-flow__info-box">
              <p>✓ Your location is serviceable. Address and coordinates confirmed.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
