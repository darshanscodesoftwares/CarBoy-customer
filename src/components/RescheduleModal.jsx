import { useState, useMemo, useEffect } from "react";
import api from "../services/api";
import "./Modal.css";

const TIME_SLOTS = [
  "10:00 AM – 11:30 AM",
  "12:00 PM – 01:30 PM",
  "02:30 PM – 04:00 PM",
  "04:30 PM – 06:00 PM",
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function RescheduleModal({ booking, onClose, onSuccess }) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const district = booking?.district || booking?.location?.district || "";
  const serviceType = booking?.serviceType || "";
  const canCheckAvailability = Boolean(district && serviceType);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [reason, setReason] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState(null);
  const [loadingAvail, setLoadingAvail] = useState(false);

  const monthName = new Date(viewYear, viewMonth).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const isPastDate = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    return d < today;
  };

  const isSelected = (day) => {
    if (!selectedDate) return false;
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === viewMonth &&
      selectedDate.getFullYear() === viewYear
    );
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const canGoPrev = () => {
    return viewYear > today.getFullYear() || viewMonth > today.getMonth();
  };

  const handleDayClick = (day) => {
    if (isPastDate(day)) return;
    setSelectedDate(new Date(viewYear, viewMonth, day));
    setError("");
  };

  // Fetch availability when date changes (and district + serviceType available)
  useEffect(() => {
    if (!selectedDate || !canCheckAvailability) {
      setAvailability(null);
      return;
    }

    let cancelled = false;
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;

    setLoadingAvail(true);
    api
      .get("/api/customer/availability", {
        params: { date: dateStr, district, serviceType },
      })
      .then((res) => {
        if (cancelled) return;
        setAvailability(res.data?.data || res.data);
      })
      .catch(() => {
        if (cancelled) return;
        setAvailability(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingAvail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, district, serviceType, canCheckAvailability]);

  // Clear selected slot if it became unavailable after a date change
  useEffect(() => {
    if (!availability || !selectedSlot) return;
    const match = availability.slots?.find((s) => s.slot === selectedSlot);
    if (match && !match.available) {
      setSelectedSlot("");
    }
  }, [availability, selectedSlot]);

  const slotInfoMap = useMemo(() => {
    const map = {};
    (availability?.slots || []).forEach((s) => {
      map[s.slot] = s;
    });
    return map;
  }, [availability]);

  const handleSubmit = async () => {
    if (!selectedDate) {
      setError("Please select a date.");
      return;
    }
    if (!selectedSlot) {
      setError("Please select a time slot.");
      return;
    }
    const info = slotInfoMap[selectedSlot];
    if (info && !info.available) {
      setError("Selected slot is full. Please pick another.");
      return;
    }
    if (!agreed) {
      setError("You must agree to the Terms and Conditions.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const requestId = booking.requestId || booking._id;
      const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;
      const body = {
        schedule: { date: dateStr, slot: selectedSlot },
      };
      if (reason.trim()) body.reason = reason.trim();

      await api.post(`/api/customer/inspection-requests/${requestId}/reschedule`, body);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reschedule booking.");
    } finally {
      setLoading(false);
    }
  };

  const dayHeaders = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--reschedule" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Reschedule Booking</h2>
          <button className="modal__close" onClick={onClose}>&times;</button>
        </div>

        <p className="modal__subtitle">Select a new date and time for your inspection</p>

        {error && <div className="modal__error">{error}</div>}

        <div className="modal__field">
          <label>Reason for Rescheduling</label>
          <textarea
            placeholder="Enter the reason for rescheduling..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={3}
          />
        </div>

        {/* Calendar */}
        <div className="calendar">
          <div className="calendar__nav">
            <button
              className="calendar__nav-btn"
              onClick={handlePrevMonth}
              disabled={!canGoPrev()}
            >
              &lsaquo;
            </button>
            <span className="calendar__month">{monthName}</span>
            <button className="calendar__nav-btn" onClick={handleNextMonth}>
              &rsaquo;
            </button>
          </div>

          <div className="calendar__grid">
            {dayHeaders.map((d) => (
              <div key={d} className="calendar__day-header">{d}</div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="calendar__day calendar__day--empty" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const past = isPastDate(day);
              const sel = isSelected(day);
              return (
                <button
                  key={day}
                  className={`calendar__day ${past ? "calendar__day--disabled" : ""} ${sel ? "calendar__day--selected" : ""}`}
                  onClick={() => handleDayClick(day)}
                  disabled={past}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div className="modal__field">
          <label>
            Select Time Slot
            {loadingAvail && <span style={{ fontWeight: 400, color: "#888", marginLeft: 8 }}>checking availability...</span>}
          </label>
          <div className="time-slots">
            {TIME_SLOTS.map((slot) => {
              const info = slotInfoMap[slot];
              const isFull = info && !info.available;
              const label = info
                ? info.available
                  ? `${slot} (${info.remaining} available)`
                  : `${slot} — Full`
                : slot;
              return (
                <button
                  key={slot}
                  type="button"
                  className={`time-slot ${selectedSlot === slot ? "time-slot--selected" : ""} ${isFull ? "time-slot--full" : ""}`}
                  onClick={() => {
                    if (isFull) return;
                    setSelectedSlot(slot);
                    setError("");
                  }}
                  disabled={isFull}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="modal__terms">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => { setAgreed(e.target.checked); setError(""); }}
          />
          <span>
            By proceeding you agree to the{" "}
            <a href="/terms" target="_blank" rel="noreferrer">Terms and Conditions</a>, and our{" "}
            <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>
          </span>
        </label>

        <div className="modal__actions">
          <button className="btn btn--outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={handleSubmit} disabled={loading}>
            {loading ? "Submitting..." : "Reschedule"}
          </button>
        </div>
      </div>
    </div>
  );
}
