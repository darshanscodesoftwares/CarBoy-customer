import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import { sanitizePhone, isValidIndianPhone } from "../utils/phoneValidation";
import AdvancedMarker from "./AdvancedMarker";
import { useVehicleMaster } from "../hooks/useVehicleMaster";
import "./BookInspection.css";

const CUSTOMER_API_URL =
  import.meta.env.VITE_CUSTOMER_API_BASE_URL || "http://localhost:5005";

const GOOGLE_MAPS_LIBRARIES = ["marker"];

const TIME_SLOTS = [
  "11:00 AM – 01:00 PM",
  "01:00 PM – 03:00 PM",
  "03:00 PM – 05:00 PM",
];

// Min lead time before a slot can be booked. Gives admin/tech time to coordinate.
const SLOT_LEAD_MINUTES = 180; // 3 hours

function parseSlotStartTime(slot) {
  const startStr = (slot || "").split(/[–-]/)[0].trim();
  const match = startStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hh = parseInt(match[1], 10);
  const mm = parseInt(match[2], 10);
  const ampm = match[3].toUpperCase();
  if (ampm === "PM" && hh !== 12) hh += 12;
  if (ampm === "AM" && hh === 12) hh = 0;
  return { hh, mm };
}

function isSlotBookable(slot, dateStr) {
  if (!slot || !dateStr) return true;
  const todayStr = new Date().toISOString().split("T")[0];
  if (dateStr !== todayStr) return true;
  const parsed = parseSlotStartTime(slot);
  if (!parsed) return true;
  const slotStart = new Date();
  slotStart.setHours(parsed.hh, parsed.mm, 0, 0);
  const cutoff = new Date(Date.now() + SLOT_LEAD_MINUTES * 60_000);
  return slotStart > cutoff;
}

async function geocodeAddress(address) {
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
  );
  const data = await res.json();
  const { lat, lng } = data.results[0].geometry.location;
  return { lat, lng };
}

export default function BookInspection() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlServiceType = searchParams.get("type") || "PDI";

  const {
    brands,
    models,
    loadingBrands,
    loadingModels,
    error: vehicleError,
    fetchModels,
    getYearOptions,
  } = useVehicleMaster();

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    vehicleBrandId: "",
    vehicleBrand: "",
    vehicleModelId: "",
    vehicleModel: "",
    vehicleYear: "",
    scheduledDate: "",
    scheduledSlot: "",
    locationAddress: "",
  });
  const [serviceType, setServiceType] = useState(urlServiceType);
  const [mapOpen, setMapOpen] = useState(false);
  const [selectedLat, setSelectedLat] = useState(null);
  const [selectedLng, setSelectedLng] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [mapError, setMapError] = useState("");

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const minDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split("T")[0];
  }, []);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  useEffect(() => {
    setServiceType(urlServiceType);
  }, [urlServiceType]);

  // Clear selected slot if it becomes unbookable (e.g. user picks today and the
  // previously-selected slot has now passed the lead-time cutoff).
  useEffect(() => {
    if (form.scheduledSlot && !isSlotBookable(form.scheduledSlot, form.scheduledDate)) {
      setForm((prev) => ({ ...prev, scheduledSlot: "" }));
    }
  }, [form.scheduledDate, form.scheduledSlot]);

  const handleChange = (field) => (event) => {
    const value = field === "customerPhone" ? sanitizePhone(event.target.value) : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const maxYear = currentYear + 1;

    if (!form.customerName.trim()) {
      nextErrors.customerName = "Full name is required.";
    }

    if (!form.customerPhone.trim()) {
      nextErrors.customerPhone = "Phone number is required.";
    } else if (!isValidIndianPhone(form.customerPhone)) {
      nextErrors.customerPhone = "Enter a valid 10-digit Indian phone number.";
    }

    if (!form.customerEmail.trim()) {
      nextErrors.customerEmail = "Email is required.";
    } else if (!emailPattern.test(form.customerEmail)) {
      nextErrors.customerEmail = "Enter a valid email address.";
    }

    if (!form.vehicleBrandId) {
      nextErrors.vehicleBrand = "Brand is required.";
    }

    if (!form.vehicleModelId) {
      nextErrors.vehicleModel = "Model is required.";
    }

    if (!form.vehicleYear) {
      nextErrors.vehicleYear = "Year is required.";
    } else {
      const yearValue = Number(form.vehicleYear);
      if (Number.isNaN(yearValue)) {
        nextErrors.vehicleYear = "Enter a valid year.";
      } else if (yearValue < 1900 || yearValue > maxYear) {
        nextErrors.vehicleYear = `Year must be between 1900 and ${maxYear}.`;
      }
    }

    if (!form.scheduledDate) {
      nextErrors.scheduledDate = "Scheduled date is required.";
    } else if (form.scheduledDate < minDate) {
      nextErrors.scheduledDate = "Date cannot be in the past.";
    }

    if (!form.scheduledSlot) {
      nextErrors.scheduledSlot = "Time slot is required.";
    } else if (!isSlotBookable(form.scheduledSlot, form.scheduledDate)) {
      nextErrors.scheduledSlot =
        "Selected slot has already started or is too soon. Pick a later slot.";
    }

    if (!form.locationAddress.trim()) {
      nextErrors.locationAddress = "Address is required.";
    }

    if (selectedLat === null || selectedLng === null) {
      nextErrors.locationCoordinates =
        "Please confirm the location pin on the map.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePickOnMap = async () => {
    setMapError("");
    if (!form.locationAddress.trim()) {
      setErrors((prev) => ({
        ...prev,
        locationAddress: "Address is required before opening the map.",
      }));
      return;
    }

    try {
      const { lat, lng } = await geocodeAddress(form.locationAddress);
      setMarkerPosition({ lat, lng });
      setMapOpen(true);
    } catch (error) {
      setMapError("Unable to find the address. Please refine it and try again.");
    }
  };

  const handleConfirmLocation = () => {
    if (!markerPosition) {
      setMapError("Please drop the pin on the correct location.");
      return;
    }
    setSelectedLat(markerPosition.lat);
    setSelectedLng(markerPosition.lng);
    setMapOpen(false);
    setMapError("");
    setErrors((prev) => ({ ...prev, locationCoordinates: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    const payload = {
      serviceType,
      customerSnapshot: {
        name: form.customerName,
        phone: form.customerPhone,
        email: form.customerEmail,
      },
      vehicleSnapshot: {
        brand: form.vehicleBrand,
        model: form.vehicleModel,
        year: Number(form.vehicleYear),
      },
      schedule: {
        date: form.scheduledDate,
        slot: form.scheduledSlot,
      },
      location: {
        address: form.locationAddress,
        coordinates: {
          lat: selectedLat,
          lng: selectedLng,
        },
      },
    };

    try {
      setLoading(true);

      const res = await axios.post(
        `${CUSTOMER_API_URL}/api/customer/inspection-request`,
        payload
      );

      const { requestId } = res.data.data;

      // STEP 2 — PAYMENT PLACEHOLDER (DO NOT IMPLEMENT NOW)
      // --------------------------------------------------
      // Later you will add:
      // const paymentRes = await axios.post(
      //   CUSTOMER_API_URL + "/api/customer/create-payment",
      //   { requestId }
      // );
      //
      // Then redirect to payment page / gateway
      // --------------------------------------------------

      navigate(`/booking-success?requestId=${requestId}`);
    } catch (err) {
      alert("Failed to submit booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const mapContainerStyle = {
    width: "100%",
    height: "400px",
  };

  return (
    <div className="book-inspection">
      <header className="book-inspection__header">
        <h1>Book Your Inspection</h1>
        <p>Fill in the details to schedule your inspection.</p>
      </header>

      <form className="book-inspection__form" onSubmit={handleSubmit}>
        <section className="book-inspection__card">
          <h2>Customer Information</h2>

          <div className="book-inspection__field">
            <label htmlFor="customerName">Full Name *</label>
            <input
              id="customerName"
              type="text"
              value={form.customerName}
              onChange={handleChange("customerName")}
              placeholder="Enter your full name"
              required
            />
            {errors.customerName && (
              <span className="book-inspection__error">{errors.customerName}</span>
            )}
          </div>

          <div className="book-inspection__field">
            <label htmlFor="customerPhone">Phone *</label>
            <input
              id="customerPhone"
              type="tel"
              value={form.customerPhone}
              onChange={handleChange("customerPhone")}
              placeholder="Enter your phone number"
              maxLength={10}
              required
            />
            {errors.customerPhone && (
              <span className="book-inspection__error">{errors.customerPhone}</span>
            )}
          </div>

          <div className="book-inspection__field">
            <label htmlFor="customerEmail">Email *</label>
            <input
              id="customerEmail"
              type="email"
              value={form.customerEmail}
              onChange={handleChange("customerEmail")}
              placeholder="Enter your email"
              required
            />
            {errors.customerEmail && (
              <span className="book-inspection__error">{errors.customerEmail}</span>
            )}
          </div>
        </section>

        <section className="book-inspection__card">
          <h2>Vehicle Information</h2>

          {vehicleError && (
            <p style={{ color: "#e74c3c", marginBottom: "1rem" }}>{vehicleError}</p>
          )}

          <div className="book-inspection__field">
            <label htmlFor="vehicleBrand">Brand *</label>
            <select
              id="vehicleBrand"
              value={form.vehicleBrandId}
              onChange={(e) => {
                const selectedBrand = brands.find((b) => b.id === e.target.value);
                setForm((prev) => ({
                  ...prev,
                  vehicleBrandId: e.target.value,
                  vehicleBrand: selectedBrand?.name || "",
                  vehicleModelId: "",
                  vehicleModel: "",
                }));
                if (e.target.value) {
                  fetchModels(e.target.value);
                }
                setErrors((prev) => ({ ...prev, vehicleBrand: "" }));
              }}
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
            <label htmlFor="vehicleModel">Model *</label>
            <select
              id="vehicleModel"
              value={form.vehicleModelId}
              onChange={(e) => {
                const selectedModel = models.find((m) => m.id === e.target.value);
                setForm((prev) => ({
                  ...prev,
                  vehicleModelId: e.target.value,
                  vehicleModel: selectedModel?.name || "",
                }));
                setErrors((prev) => ({ ...prev, vehicleModel: "" }));
              }}
              disabled={!form.vehicleBrandId || loadingModels}
              required
            >
              <option value="">
                {!form.vehicleBrandId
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
            <label htmlFor="vehicleYear">Year *</label>
            <select
              id="vehicleYear"
              value={form.vehicleYear}
              onChange={handleChange("vehicleYear")}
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
        </section>

        <section className="book-inspection__card">
          <h2>Service Details</h2>

          <div className="book-inspection__field">
            <label htmlFor="serviceType">Service Type *</label>
            <input
              id="serviceType"
              type="text"
              value={serviceType}
              readOnly
              aria-readonly="true"
            />
          </div>

          <div className="book-inspection__field">
            <label htmlFor="scheduledDate">Scheduled Date *</label>
            <input
              id="scheduledDate"
              type="date"
              min={minDate}
              value={form.scheduledDate}
              onChange={handleChange("scheduledDate")}
              required
            />
            {errors.scheduledDate && (
              <span className="book-inspection__error">{errors.scheduledDate}</span>
            )}
          </div>

          <div className="book-inspection__field">
            <label htmlFor="scheduledSlot">Time Slot *</label>
            <select
              id="scheduledSlot"
              value={form.scheduledSlot}
              onChange={handleChange("scheduledSlot")}
              required
            >
              <option value="">Select a slot</option>
              {TIME_SLOTS.map((slot) => {
                const bookable = isSlotBookable(slot, form.scheduledDate);
                return (
                  <option key={slot} value={slot} disabled={!bookable}>
                    {bookable ? slot : `${slot} — Too soon`}
                  </option>
                );
              })}
            </select>
            {errors.scheduledSlot && (
              <span className="book-inspection__error">{errors.scheduledSlot}</span>
            )}
          </div>
        </section>

        <section className="book-inspection__card">
          <h2>Location</h2>

          <div className="book-inspection__field">
            <label htmlFor="locationAddress">Address *</label>
            <input
              id="locationAddress"
              type="text"
              value={form.locationAddress}
              onChange={handleChange("locationAddress")}
              placeholder="Enter address for inspection"
              required
            />
            {errors.locationAddress && (
              <span className="book-inspection__error">{errors.locationAddress}</span>
            )}
          </div>

          <div className="book-inspection__map-actions">
            <button
              type="button"
              className="book-inspection__secondary-btn"
              onClick={handlePickOnMap}
            >
              Pick on Map
            </button>
          </div>

          {mapOpen && (
            <div className="book-inspection__map-wrapper">
              {isLoaded ? (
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
                onClick={handleConfirmLocation}
              >
                Confirm Location
              </button>
            </div>
          )}

          <div className="book-inspection__coordinates">
            <div>
              <strong>Latitude:</strong> {selectedLat ?? "Not set"}
            </div>
            <div>
              <strong>Longitude:</strong> {selectedLng ?? "Not set"}
            </div>
            {errors.locationCoordinates && (
              <span className="book-inspection__error">
                {errors.locationCoordinates}
              </span>
            )}
          </div>
        </section>

        <section className="book-inspection__submit">
          <button
            type="submit"
            className="book-inspection__primary-btn"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Proceed to Booking"}
          </button>
        </section>
      </form>
    </div>
  );
}
