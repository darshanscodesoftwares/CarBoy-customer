import { useBookingSelection } from "../contexts/BookingSelectionContext";

export default function InspectionBookingButton({ buttonRef, serviceType, label = "Book Your Inspection Now" }) {
  const openBooking = useBookingSelection();

  return (
    <button ref={buttonRef} type="button" className="inspection-booking-button" onClick={() => openBooking(serviceType)}>
      {label} <span aria-hidden="true">→</span>
    </button>
  );
}
