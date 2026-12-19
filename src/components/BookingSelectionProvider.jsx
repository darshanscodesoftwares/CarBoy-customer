import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdDirectionsCar, MdAutoAwesome, MdClose } from "react-icons/md";
import { BookingSelectionContext } from "../contexts/BookingSelectionContext";
import "./BookingSelection.css";

export default function BookingSelectionProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const selectService = (type) => {
    // Keep progress when resuming the same service, and start fresh when switching.
    for (const key of ["booking_progress", "booking_draft"]) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(key));
        if (saved && saved.serviceType !== type) sessionStorage.removeItem(key);
      } catch {
        sessionStorage.removeItem(key);
      }
    }
    if (dialogRef.current?.open) dialogRef.current.close();
    navigate(`/book-inspection?type=${type}`);
  };

  return (
    <BookingSelectionContext.Provider value={(type) => {
      if (type === "PDI" || type === "UCI" || type === "VSH") selectService(type);
      else setIsOpen(true);
    }}>
      {children}
      <dialog
        ref={dialogRef}
        className="booking-selection"
        aria-labelledby="booking-selection-title"
        aria-describedby="booking-selection-description"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current.close();
        }}
      >
        <div className="booking-selection__content">
          <button type="button" className="booking-selection__close" aria-label="Close service selection" onClick={() => dialogRef.current.close()}>
            <MdClose aria-hidden="true" />
          </button>
          <h2 id="booking-selection-title">Which car are you buying?</h2>
          <p id="booking-selection-description">Choose your inspection to get started.</p>
          <div className="booking-selection__options">
            <Link className="booking-selection__option" to="/services/pdi" onClick={() => dialogRef.current.close()}>
              <MdAutoAwesome className="booking-selection__icon" aria-hidden="true" />
              <span><strong>Brand-new car</strong><span>Pre-Delivery Inspection (PDI)</span></span>
              <span className="booking-selection__details">See details <span aria-hidden="true">→</span></span>
            </Link>
            <Link className="booking-selection__option" to="/services/uci" onClick={() => dialogRef.current.close()}>
              <MdDirectionsCar className="booking-selection__icon" aria-hidden="true" />
              <span><strong>Used car</strong><span>Used Car Inspection (UCI)</span></span>
              <span className="booking-selection__details">See details <span aria-hidden="true">→</span></span>
            </Link>
          </div>
        </div>
      </dialog>
    </BookingSelectionContext.Provider>
  );
}
