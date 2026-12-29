import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useVehicleMaster } from "../../hooks/useVehicleMaster";
import { isValidIndianPhone } from "../../utils/phoneValidation";
import { resolveChennaiZone } from "../../utils/resolveDistrict";
import StepProgressBar from "./StepProgressBar";
import StepLocation from "./StepLocation";
import StepCarDetails from "./StepCarDetails";
import StepPricing from "./StepPricing";
import StepUserInfo from "./StepUserInfo";
import StepDateTime from "./StepDateTime";
import StepPayment from "./StepPayment";
import EnquiryModal from "./EnquiryModal";
import VSHBookingFlow from "./VSHBookingFlow";
import VSHAddOnModal from "./VSHAddOnModal";
import "./BookingFlow.css";

// Tiruchirappalli on hold — client paused this area
// const SERVICEABLE_DISTRICTS = ["Chennai", "Coimbatore", "Tiruchirappalli", "Madurai", "Tiruppur"];
const SERVICEABLE_DISTRICTS = ["Chennai", "Coimbatore", "Madurai", "Tiruppur"];

export default function BookingFlowPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlServiceType = searchParams.get("type") || "PDI";
  const { isAuthenticated, user } = useAuth();

  const {
    brands,
    models,
    loadingBrands,
    loadingModels,
    error: vehicleError,
    fetchModels,
    getYearOptions,
  } = useVehicleMaster();

  // Shared booking state
  const [bookingState, setBookingState] = useState(() => {
    const defaults = {
      district: "",
      isServiceable: false,
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerNotes: "",
      vehicleBrandId: "",
      vehicleBrand: "",
      vehicleModelId: "",
      vehicleModel: "",
      vehicleYear: "",
      scheduledDate: "",
      scheduledSlot: "",
      locationAddress: "",
      coordinates: { lat: null, lng: null },
      addOnVSH: false,
      addOnVSHPrice: 0,
      addOnVSHRegNo: "",
    };
    const saved = sessionStorage.getItem("booking_progress");
    if (saved) {
      try { return { ...defaults, ...JSON.parse(saved).bookingState }; } catch { return defaults; }
    }
    return defaults;
  });

  const [currentStep, setCurrentStep] = useState(() => {
    const saved = sessionStorage.getItem("booking_progress");
    if (saved) {
      try {
        const progress = JSON.parse(saved);
        return progress.stepOrderVersion !== 3 && progress.currentStep <= 3 ? 1 : (progress.currentStep || 1);
      } catch { return 1; }
    }
    return 1;
  });
  const [errors, setErrors] = useState({});
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serviceType, setServiceType] = useState(() => {
    const saved = sessionStorage.getItem("booking_progress");
    if (saved) {
      try { return JSON.parse(saved).serviceType || urlServiceType; } catch { return urlServiceType; }
    }
    return urlServiceType;
  });
  const [requestId, setRequestId] = useState(null);
  const [paymentStatus] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  const [showAddOnModal, setShowAddOnModal] = useState(false);
  // Refresh counter — bumps every time currentStep changes so slot
  // availability re-fetches on each back/forward navigation.
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    setRefreshKey((k) => k + 1);
  }, [currentStep]);

  // Persist booking progress to sessionStorage on every change
  useEffect(() => {
    sessionStorage.setItem("booking_progress", JSON.stringify({
      bookingState,
      currentStep,
      serviceType,
      stepOrderVersion: 3,
    }));
  }, [bookingState, currentStep, serviceType]);

  // Load models whenever the brand changes, including when a saved booking is
  // restored. The price comes from this list, so a saved car must be in it.
  useEffect(() => {
    const { vehicleBrandId, vehicleModelId, vehicleModel } = bookingState;
    if (!vehicleBrandId) return;
    fetchModels(vehicleBrandId).then((list) => {
      if (!list || !vehicleModelId || list.some((m) => m.id === vehicleModelId)) return;
      const sameName = list.find((m) => m.name === vehicleModel);
      setBookingState((prev) => ({
        ...prev,
        vehicleModelId: sameName?.id || "",
        vehicleModel: sameName?.name || "",
      }));
      if (!sameName) setCurrentStep(1);
    });
  }, [bookingState.vehicleBrandId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddOnDecision = (accepted, regNo = "") => {
    const updatedBooking = {
      ...bookingState,
      addOnVSH: accepted,
      addOnVSHPrice: accepted ? 588 : 0,
      addOnVSHRegNo: accepted ? regNo : "",
    };
    setBookingState(updatedBooking);
    setShowAddOnModal(false);
    if (!accepted) {
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const minDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split("T")[0];
  }, []);

  // Find selected model object for pricing display
  const selectedModel = models.find((m) => m.id === bookingState.vehicleModelId);

  useEffect(() => {
    setServiceType(urlServiceType);
  }, [urlServiceType]);

  // Restore booking draft saved before login redirect
  useEffect(() => {
    if (!isAuthenticated) return;
    const saved = sessionStorage.getItem("booking_draft");
    if (!saved) return;
    try {
      const draft = JSON.parse(saved);
      sessionStorage.removeItem("booking_draft");
      setBookingState(draft.bookingState);
      setServiceType(draft.serviceType);
      setCurrentStep(4);
    } catch {
      sessionStorage.removeItem("booking_draft");
    }
  }, [isAuthenticated]);

  // Auto-fill user details when reaching step 4
  useEffect(() => {
    if (currentStep !== 4 || !isAuthenticated || !user) return;
    setBookingState((prev) => ({
      ...prev,
      customerName: prev.customerName || user.name || "",
      customerEmail: prev.customerEmail || user.email || "",
      customerPhone: prev.customerPhone || user.phone || "",
    }));
  }, [currentStep, isAuthenticated, user]);

  // Update booking state helper
  const updateBooking = (field, value) => {
    setBookingState((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // Validation logic per step
  const validateStep = (step) => {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const maxYear = currentYear + 1;

    if (step === 3) {
      if (!bookingState.district) {
        nextErrors.district = "District is required.";
      }
      if (
        bookingState.district &&
        !SERVICEABLE_DISTRICTS.includes(bookingState.district)
      ) {
        nextErrors.district = "This district is not serviceable.";
      }
      if (
        bookingState.district &&
        SERVICEABLE_DISTRICTS.includes(bookingState.district)
      ) {
        if (!bookingState.locationAddress.trim()) {
          nextErrors.locationAddress = "Address is required.";
        } else {
          const wrongDistrict = SERVICEABLE_DISTRICTS.find(
            (d) =>
              d.toLowerCase() !== bookingState.district.toLowerCase() &&
              bookingState.locationAddress.toLowerCase().includes(d.toLowerCase())
          );
          if (wrongDistrict) {
            nextErrors.locationAddress = `Your address mentions "${wrongDistrict}" but you selected "${bookingState.district}". Please correct your district or address.`;
          }
        }
        if (
          bookingState.coordinates.lat === null ||
          bookingState.coordinates.lng === null
        ) {
          nextErrors.locationCoordinates =
            "Please confirm the location pin on the map.";
        }
      }
    }

    if (step === 1) {
      if (!bookingState.vehicleBrandId) {
        nextErrors.vehicleBrand = "Brand is required.";
      }
      if (!bookingState.vehicleModelId) {
        nextErrors.vehicleModel = "Model is required.";
      }
      if (!bookingState.vehicleYear) {
        nextErrors.vehicleYear = "Year is required.";
      } else {
        const yearValue = Number(bookingState.vehicleYear);
        if (Number.isNaN(yearValue)) {
          nextErrors.vehicleYear = "Enter a valid year.";
        } else if (yearValue < 1900 || yearValue > maxYear) {
          nextErrors.vehicleYear = `Year must be between 1900 and ${maxYear}.`;
        }
      }
    }

    if (step === 4) {
      if (!bookingState.customerName.trim()) {
        nextErrors.customerName = "Full name is required.";
      }
      if (!bookingState.customerPhone.trim()) {
        nextErrors.customerPhone = "Phone number is required.";
      } else if (!isValidIndianPhone(bookingState.customerPhone)) {
        nextErrors.customerPhone = "Enter a valid 10-digit Indian phone number.";
      }
      if (!bookingState.customerEmail.trim()) {
        nextErrors.customerEmail = "Email is required.";
      } else if (!emailPattern.test(bookingState.customerEmail)) {
        nextErrors.customerEmail = "Enter a valid email address.";
      }
    }

    if (step === 5) {
      if (!bookingState.scheduledDate) {
        nextErrors.scheduledDate = "Scheduled date is required.";
      } else if (bookingState.scheduledDate < minDate) {
        nextErrors.scheduledDate = "Date cannot be in the past.";
      }
      if (!bookingState.scheduledSlot) {
        nextErrors.scheduledSlot = "Time slot is required.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const advanceFromLocation = (nextBooking = bookingState) => {
    if (!isAuthenticated) {
      sessionStorage.setItem("booking_draft", JSON.stringify({ bookingState: nextBooking, serviceType }));
      navigate("/login?return=/book-inspection");
      return;
    }
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle next step
  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 2 && serviceType === "UCI" && !bookingState.addOnVSH && selectedModel?.price > 0) {
        setShowAddOnModal(true);
        return;
      }
      if (currentStep === 3) {
        advanceFromLocation();
        return;
      }
      if (currentStep < 6) {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  // Handle back step
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handle step click from progress bar
  const handleStepClick = (step) => {
    if (step < currentStep) {
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handle location change (Step 3)
  const handleDistrictChange = (district) => {
    updateBooking("district", district);
    if (SERVICEABLE_DISTRICTS.includes(district)) {
      updateBooking("isServiceable", true);
    } else {
      updateBooking("isServiceable", false);
    }
  };

  // Handle brand change (Step 1)
  const handleBrandChange = (brandId, brandName) => {
    updateBooking("vehicleBrandId", brandId);
    updateBooking("vehicleBrand", brandName);
    updateBooking("vehicleModelId", "");
    updateBooking("vehicleModel", "");
  };

  // Handle model change (Step 1)
  const handleModelChange = (modelId, modelName) => {
    updateBooking("vehicleModelId", modelId);
    updateBooking("vehicleModel", modelName);
  };

  // Handle year change (Step 1)
  const handleYearChange = (year) => {
    updateBooking("vehicleYear", year);
  };

  // Handle customer info change (Step 4)
  const handleCustomerChange = (field, value) => {
    updateBooking(field, value);
  };

  // Handle address change (Step 4) — clears coords so customer must re-pin
  const handleAddressChange = (address) => {
    updateBooking("locationAddress", address);
    if (bookingState.coordinates.lat !== null || bookingState.coordinates.lng !== null) {
      updateBooking("coordinates", { lat: null, lng: null });
    }
  };

  // Handle location confirmation (Step 4)
  const handleConfirmLocation = (lat, lng) => {
    updateBooking("coordinates", { lat, lng });
  };

  // Resolve the effective district sent to backend.
  // "Chennai" → "Chennai North" / "Chennai South" once lat is known.
  // Everything else passes through as-is.
  const resolvedDistrict =
    bookingState.district === "Chennai" && bookingState.coordinates?.lat != null
      ? resolveChennaiZone(bookingState.coordinates.lat)
      : bookingState.district;

  // Handle date change (Step 5)
  const handleDateChange = (date) => {
    updateBooking("scheduledDate", date);
  };

  // Handle slot change (Step 5)
  const handleSlotChange = (slot) => {
    updateBooking("scheduledSlot", slot);
  };

  // Handle final submission - Create inspection request
  const handleSubmit = async (paymentResult = null) => {
    // If payment just succeeded
    if (requestId && paymentResult?.status === 'PAID') {
      sessionStorage.removeItem("booking_progress");
      navigate(`/booking-success?requestId=${requestId}`);
      return;
    }

    // Create inspection request (first time only)
    if (!requestId) {
      const notesText = bookingState.customerNotes?.trim() || "";
      const payload = {
        serviceType,
        district: resolvedDistrict,
        customerSnapshot: {
          name: bookingState.customerName,
          phone: bookingState.customerPhone,
          email: bookingState.customerEmail,
          notes: notesText,
        },
        vehicleSnapshot: {
          brand: bookingState.vehicleBrand,
          model: bookingState.vehicleModel,
          year: Number(bookingState.vehicleYear),
        },
        schedule: {
          date: new Date(bookingState.scheduledDate).toISOString(),
          slot: bookingState.scheduledSlot,
        },
        location: {
          address: bookingState.locationAddress.toLowerCase().includes(bookingState.district.toLowerCase())
            ? bookingState.locationAddress
            : `${bookingState.locationAddress}, ${bookingState.district}`,
          coordinates: {
            lat: bookingState.coordinates.lat,
            lng: bookingState.coordinates.lng,
          },
        },
        customerNotes: notesText,
        addOnVSH: bookingState.addOnVSH === true,
        addOnVSHPrice: bookingState.addOnVSH === true ? (bookingState.addOnVSHPrice || 588) : 0,
        addOnVSHRegNo: bookingState.addOnVSH === true ? (bookingState.addOnVSHRegNo || "") : "",
      };

      try {
        setLoading(true);
        const res = await api.post(
          `/api/customer/inspection-request`,
          payload
        );

        setRequestId(res.data.data.requestId);
        sessionStorage.removeItem("booking_progress");

        if (!selectedModel?.price) {
          navigate(`/booking-success?requestId=${res.data.data.requestId}`);
        }
        // Otherwise, PaymentModal will show for Step 6
      } catch (err) {
        setPaymentError("Failed to create booking. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  if (serviceType === "VSH") return <VSHBookingFlow />;

  return (
    <div className="booking-flow">
      <header className="booking-flow__header">
        <span className="booking-flow__service-badge">
          {serviceType === "PDI" ? "Pre-Delivery Inspection (PDI)" : "Used Car Inspection (UCI)"}
        </span>
        <h1>Book Your Inspection</h1>
        <p>Fill in the details to schedule your inspection.</p>
      </header>

      <StepProgressBar currentStep={currentStep} onStepClick={handleStepClick} />

      <div className="booking-flow__content">
        {currentStep === 3 && (
          <StepLocation
            district={bookingState.district}
            locationAddress={bookingState.locationAddress}
            coordinates={bookingState.coordinates}
            onDistrictChange={handleDistrictChange}
            onAddressChange={handleAddressChange}
            onConfirmLocation={handleConfirmLocation}
            errors={errors}
            onEnquiry={setShowEnquiry}
          />
        )}

        {currentStep === 1 && (
          <StepCarDetails
            vehicleBrandId={bookingState.vehicleBrandId}
            vehicleBrand={bookingState.vehicleBrand}
            vehicleModelId={bookingState.vehicleModelId}
            vehicleModel={bookingState.vehicleModel}
            vehicleYear={bookingState.vehicleYear}
            onBrandChange={handleBrandChange}
            onModelChange={handleModelChange}
            onYearChange={handleYearChange}
            brands={brands}
            models={models}
            loadingBrands={loadingBrands}
            loadingModels={loadingModels}
            errors={errors}
            vehicleError={vehicleError}
            getYearOptions={getYearOptions}
          />
        )}

        {currentStep === 2 && (
          <StepPricing
            serviceType={serviceType}
            vehicleBrand={bookingState.vehicleBrand}
            vehicleModel={bookingState.vehicleModel}
            vehicleYear={bookingState.vehicleYear}
            selectedModel={selectedModel}
            addOnVSH={bookingState.addOnVSH}
            addOnVSHPrice={bookingState.addOnVSHPrice}
            addOnVSHRegNo={bookingState.addOnVSHRegNo}
            onAddOnToggle={(active) => {
              updateBooking("addOnVSH", active);
              updateBooking("addOnVSHPrice", active ? 588 : 0);
              if (!active) updateBooking("addOnVSHRegNo", "");
            }}
            onVSHRegNoChange={(val) => updateBooking("addOnVSHRegNo", val)}
          />
        )}

        {currentStep === 4 && (
          <StepUserInfo
            customerName={bookingState.customerName}
            customerPhone={bookingState.customerPhone}
            customerEmail={bookingState.customerEmail}
            customerNotes={bookingState.customerNotes}
            locationAddress={bookingState.locationAddress}
            coordinates={bookingState.coordinates}
            onCustomerChange={handleCustomerChange}
            errors={errors}
          />
        )}

        {currentStep === 5 && (
          <StepDateTime
            scheduledDate={bookingState.scheduledDate}
            scheduledSlot={bookingState.scheduledSlot}
            onDateChange={handleDateChange}
            onSlotChange={handleSlotChange}
            district={resolvedDistrict}
            serviceType={serviceType}
            errors={errors}
            refreshKey={refreshKey}
          />
        )}

        {currentStep === 6 && (
          <StepPayment
            bookingState={bookingState}
            serviceType={serviceType}
            selectedModel={selectedModel}
            addOnVSH={bookingState.addOnVSH}
            addOnVSHPrice={bookingState.addOnVSHPrice}
            onAddOnToggle={(active) => {
              updateBooking("addOnVSH", active);
              updateBooking("addOnVSHPrice", active ? 588 : 0);
            }}
            onSubmit={handleSubmit}
            loading={loading}
            requestId={requestId}
            paymentStatus={paymentStatus}
            paymentError={paymentError}
            onChooseAnotherSlot={() => setCurrentStep(5)}
            onSlotExpired={() => {
              // Hold expired → go back to Location (step 3) and hard-refresh so
              // the whole flow + slot availability reload clean. Persist step 3
              // first, else the reload would restore the saved Payment step.
              try {
                const saved = JSON.parse(sessionStorage.getItem("booking_progress") || "{}");
                sessionStorage.setItem("booking_progress", JSON.stringify({ ...saved, currentStep: 3, stepOrderVersion: 3 }));
              } catch { /* ignore — reload still proceeds */ }
              window.location.reload();
            }}
          />
        )}
      </div>

      <div className="booking-flow__navigation">
        <button
          type="button"
          className="book-inspection__secondary-btn"
          onClick={handleBack}
          disabled={currentStep === 1 || loading}
        >
          Back
        </button>

        {currentStep < 6 ? (
          <button
            type="button"
            className="book-inspection__primary-btn"
            onClick={handleNext}
            disabled={loading}
          >
            Continue
          </button>
        ) : null}
      </div>

      <EnquiryModal isOpen={showEnquiry} onClose={() => { setShowEnquiry(false); updateBooking("district", ""); }} />

      {showAddOnModal && (
        <VSHAddOnModal
          onAccept={(regNo) => handleAddOnDecision(true, regNo)}
          onDecline={() => handleAddOnDecision(false)}
        />
      )}
    </div>
  );
}
