import { useMemo, useState, useEffect } from "react";

const TIME_SLOTS = [
  "09:00 AM – 10:00 AM",
  "10:00 AM – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 PM – 01:00 PM",
  "01:00 PM – 02:00 PM",
  "02:00 PM – 03:00 PM",
  "03:00 PM – 04:00 PM",
  "04:00 PM – 05:00 PM",
  "05:00 PM – 06:00 PM",
];

const API_BASE =
  import.meta.env.VITE_ADMIN_API_BASE_URL ||
  `http://${window.location.hostname}:5000/api/admin`;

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
        const res = await fetch(
          `${API_BASE}/availability?date=${scheduledDate}&district=${encodeURIComponent(district)}&serviceType=${serviceType}`
        );
        const json = await res.json();
        if (json.success) {
          setSlotData(json.data);
        } else {
          setSlotData(null);
        }
      } catch (err) {
        console.error("Error fetching slot availability:", err);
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
    const found = slotData.slots.find((s) => s.slot === slotName);
    if (!found) return "available";
    return found.available ? "available" : "full";
  };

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
