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
  refreshKey = 0,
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
  }, [scheduledDate, district, serviceType, refreshKey]);

  const handleDateChange = (e) => {
    onDateChange(e.target.value);
    onSlotChange(""); // reset slot when date changes
  };

  const getSlotStatus = (slotName) => {
    if (!slotData?.slots) return "available"; // fallback if API fails
    const normalized = normalizeSlot(slotName);
    const found = slotData.slots.find((s) => normalizeSlot(s.slot) === normalized);
    if (!found) return "available";
    if (found.available) return "available";
    // Full because of a temporary hold (someone on the payment screen) vs a real
    // paid booking → "reserved" lets us label it differently.
    return found.reserved ? "reserved" : "full";
  };

  const isSlotExpired = (slotName) => {
    const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const todayStr = `${nowIST.getFullYear()}-${String(nowIST.getMonth() + 1).padStart(2, "0")}-${String(nowIST.getDate()).padStart(2, "0")}`;
    if (scheduledDate !== todayStr) return false;

    const startPart = slotName.split(/\s*[-–—]\s*/)[0].trim();
    const [time, meridiem] = startPart.split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    if (meridiem?.toUpperCase() === "PM" && hours !== 12) hours += 12;
    if (meridiem?.toUpperCase() === "AM" && hours === 12) hours = 0;

    const slotStart = new Date(nowIST);
    slotStart.setHours(hours, minutes, 0, 0);
    return nowIST >= slotStart;
  };

  // If the currently selected slot is now unavailable (full or expired),
  // clear it so the user must pick again.
  useEffect(() => {
    if (!scheduledSlot) return;
    const st = getSlotStatus(scheduledSlot);
    if (st === "full" || st === "reserved" || isSlotExpired(scheduledSlot)) {
      onSlotChange("");
    }
  }, [slotData, scheduledSlot, scheduledDate]);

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
                const isReserved = status === "reserved";
                const isExpired = !isFull && !isReserved && isSlotExpired(slot);
                const isDisabled = isFull || isReserved || isExpired;

                return (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-card ${isSelected ? "slot-card--selected" : ""} ${(isFull || isReserved) ? "slot-card--full" : ""} ${isExpired ? "slot-card--expired" : ""}`}
                    disabled={isDisabled}
                    onClick={() => onSlotChange(slot)}
                  >
                    <span className="slot-card__time">{slot}</span>
                    {isFull && <span className="slot-card__label">Fully Booked</span>}
                    {isReserved && <span className="slot-card__label">Reserved</span>}
                    {isExpired && <span className="slot-card__label slot-card__label--expired">Expired</span>}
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
