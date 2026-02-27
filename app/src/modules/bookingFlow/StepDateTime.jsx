import { useMemo } from "react";

export default function StepDateTime({
  scheduledDate,
  scheduledSlot,
  onDateChange,
  onSlotChange,
  errors,
}) {
  const minDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split("T")[0];
  }, []);

  const handleDateChange = (e) => {
    const { value } = e.target;
    onDateChange(value);
  };

  const handleSlotChange = (e) => {
    const { value } = e.target;
    onSlotChange(value);
  };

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

      <div className="book-inspection__field">
        <label htmlFor="scheduledSlot">Time Slot *</label>
        <select
          id="scheduledSlot"
          value={scheduledSlot}
          onChange={handleSlotChange}
          required
        >
          <option value="">Select a time slot</option>
          <option value="11:00 AM – 01:00 PM">11:00 AM – 01:00 PM</option>
          <option value="01:00 PM – 03:00 PM">01:00 PM – 03:00 PM</option>
          <option value="03:00 PM – 05:00 PM">03:00 PM – 05:00 PM</option>
        </select>
        {errors.scheduledSlot && (
          <span className="book-inspection__error">{errors.scheduledSlot}</span>
        )}
      </div>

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
