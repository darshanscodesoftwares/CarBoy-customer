import { useMemo, useState, useEffect } from "react";

const TIME_SLOTS = [
  "10:00 AM – 11:30 AM",
  "12:00 PM – 01:30 PM",
  "02:30 PM – 04:00 PM",
  "04:30 PM – 06:00 PM",
];

const API_BASE =
  import.meta.env.VITE_ADMIN_API_BASE_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:5000/api/admin"
    : "https://api.mycarboy.in/api/admin");

const normalizeSlot = (s) =>
  (s || "").replace(/\s*[-–—]\s*/g, " – ").replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase()).trim();

export default function StepDateTime({
  scheduledDate,
  scheduledSlot,
  onDateChange,
  onSlotChange,
  district,
  serviceType,
  errors,
}) {
  const [slotData, setSlotData] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const minDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split("T")[0];
  }, []);

  useEffect(() => {
    if (!scheduledDate || !district || !serviceType) {
      setSlotData(null);
      return;
    }
    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        const url = `${API_BASE}/availability?date=${scheduledDate}&district=${encodeURIComponent(district)}&serviceType=${serviceType}`;
        const res = await fetch(url);
        const json = await res.json();
        if (json.success) {
          setSlotData(json.data);
        } else {
          setSlotData(null);
        }
      } catch (err) {
        setSlotData(null);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [scheduledDate, district, serviceType]);

  const handleDateChange = (e) => {
    onDateChange(e.target.value);
    onSlotChange(""); // reset slot when date changes
  };

  const getSlotStatus = (slotName) => {
    if (!slotData?.slots) return "available"; // fallback if API fails
    const normalized = normalizeSlot(slotName);
    const found = slotData.slots.find((s) => normalizeSlot(s.slot) === normalized);
    if (!found) return "available";
    return found.available ? "available" : "full";
  };

  // If the currently selected slot is now unavailable (e.g. restored from
  // session or taken by another booking), clear it so the user must pick again.
  useEffect(() => {
    if (!slotData?.slots || !scheduledSlot) return;
    if (getSlotStatus(scheduledSlot) === "full") {
      onSlotChange("");
    }
  }, [slotData, scheduledSlot]);

  const allFull = slotData?.slots?.every((s) => !s.available);

  return (
    <div className="booking-flow__step-content">
      <h2 className="booking-flow__step-title">Choose Date & Time</h2>
      <p className="booking-flow__step-description">
        Select your preferred date and time slot for the inspection.
      </p>

      <div className="book-inspection__field">
        <label htmlFor="scheduledDate">Inspection Date *</label>
        <input
          id="scheduledDate"
          type="date"
          min={minDate}
          value={scheduledDate}
          onChange={handleDateChange}
          required
        />
        {errors.scheduledDate && (
          <span className="book-inspection__error">{errors.scheduledDate}</span>
        )}
      </div>

      {scheduledDate && (
        <div style={{ padding: 10, background: "#fffae6", border: "1px solid #f0c674", borderRadius: 6, fontSize: 12, marginBottom: 12, fontFamily: "monospace" }}>
          <div><strong>🔍 DEBUG</strong></div>
          <div>District: <b>{district || "EMPTY"}</b></div>
          <div>Service: <b>{serviceType || "EMPTY"}</b></div>
          <div>Loading: <b>{loadingSlots ? "yes" : "no"}</b></div>
          <div>slotData: <b>{slotData ? `loaded (${slotData.slots?.length} slots)` : "null"}</b></div>
          {slotData?.slots && (
            <div style={{ marginTop: 4 }}>
              {slotData.slots.map((s) => (
                <div key={s.slot}>
                  {s.slot} → available: {String(s.available)} | remaining: {s.remaining}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {scheduledDate && (
        <div className="book-inspection__field">
          <label>Time Slot *</label>

          {loadingSlots ? (
            <p style={{ color: "#888", fontSize: 14 }}>Checking availability...</p>
          ) : allFull ? (
            <div className="booking-flow__info-box" style={{ background: "#FFF3E0", borderColor: "#FFB74D" }}>
              <p style={{ color: "#E65100", margin: 0 }}>
                All slots are fully booked for this date. Please try another date.
              </p>
            </div>
          ) : (
            <div className="slot-grid">
              {TIME_SLOTS.map((slot) => {
                const status = getSlotStatus(slot);
                const isSelected = scheduledSlot === slot;
                const isFull = status === "full";

                return (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-card ${isSelected ? "slot-card--selected" : ""} ${isFull ? "slot-card--full" : ""}`}
                    disabled={isFull}
                    onClick={() => onSlotChange(slot)}
                  >
                    <span className="slot-card__time">{slot}</span>
                    {isFull && <span className="slot-card__label">Fully Booked</span>}
                  </button>
                );
              })}
            </div>
          )}

          {errors.scheduledSlot && (
            <span className="book-inspection__error">{errors.scheduledSlot}</span>
          )}
        </div>
      )}

      {scheduledDate && scheduledSlot && (
        <div className="booking-flow__confirmation-box">
          <p>
            📅 Scheduled for: <strong>{scheduledDate}</strong> at{" "}
            <strong>{scheduledSlot}</strong>
          </p>
        </div>
      )}
    </div>
  );
}
