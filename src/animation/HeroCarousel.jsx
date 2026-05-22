import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import "./HeroCarousel.css";

const SERVICE_LABELS = {
  PDI: "Pre-Delivery Inspection",
  UCI: "Used-Car Inspection",
  VSH: "Vehicle Service History",
};

export default function HeroCarousel({ slides }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);
  const [confirmSlide, setConfirmSlide] = useState(null);
  const intervalRef = useRef(null);
  const touchedRef = useRef(false);

  // Preload every slide image on mount so the carousel doesn't stutter
  // through partial loads on first open. Auto-advance only starts once
  // every slide's image is in the browser cache.
  useEffect(() => {
    if (!slides?.length) return;
    let loaded = 0;
    let cancelled = false;
    const finish = () => {
      loaded += 1;
      if (!cancelled && loaded === slides.length) setImagesReady(true);
    };
    slides.forEach((slide) => {
      if (!slide?.image) {
        finish();
        return;
      }
      const img = new Image();
      img.onload = finish;
      img.onerror = finish; // advance even on error; don't block the UI
      img.src = slide.image;
    });
    return () => { cancelled = true; };
  }, [slides]);

  useEffect(() => {
    if (!paused && imagesReady && !confirmSlide) {
      startAutoPlay();
    }
    return stopAutoPlay;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, imagesReady, confirmSlide]);

  const startAutoPlay = () => {
    stopAutoPlay();
    intervalRef.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 2700);
  };

  const stopAutoPlay = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleTap = () => {
    touchedRef.current = true;
    setPaused((prev) => !prev);
    setTimeout(() => { touchedRef.current = false; }, 400);
  };

  return (
    <div
      className={`hero-carousel${paused ? " hero-carousel--paused" : ""}`}
      onTouchStart={handleTap}
    >

      <div className="hero-content"
        onMouseEnter={() => { if (!touchedRef.current) { stopAutoPlay(); setPaused(true); } }}
        onMouseLeave={() => { if (!touchedRef.current) setPaused(false); }}
      >
        {/* key remounts the text block on every slide change so the slide-in
            animation re-fires — mirrors the image's slide-in-right but from
            the opposite direction so the two halves feel coordinated. */}
        <div key={index} className="hero-text slide-in-left">
          <h1 className="hero-heading">
            {slides[index].title}{" "}
            <span className="hero-highlight">{slides[index].highlight}</span>
          </h1>

          <p className="hero-description">{slides[index].description}</p>
        </div>

        <div className="hero-buttons">
          {slides[index].serviceType ? (
            <button
              className="primary-btn"
              onClick={() => setConfirmSlide(slides[index])}
            >
              Book Inspection Now →
            </button>
          ) : (
            <button className="primary-btn" disabled>
              Coming Soon
            </button>
          )}
          <button className="outline-btn" onClick={() => navigate("/services")}>
            View All Services
          </button>
        </div>
      </div>

      <div className="hero-image-wrapper" aria-hidden={false}>
        {/* key changes on index so the img mounts fresh and animation runs */}
        <img
          key={index}
          src={slides[index].image}
          className="hero-image slide-in-right"
          alt="service"
          draggable={false}
        />
      </div>

      <div className="hero-dots">
        {slides.map((_, i) => (
          <span
            key={i}
            className={`dot ${i === index ? "active" : ""}`}
            onClick={() => setIndex(i)}
            role="button"
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {confirmSlide && createPortal(
        <div className="service-confirm-overlay" onClick={() => setConfirmSlide(null)}>
          <div className="service-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="service-confirm-close"
              onClick={() => setConfirmSlide(null)}
              aria-label="Close"
            >
              ×
            </button>
            <div className="service-confirm-tag">{confirmSlide.serviceType}</div>
            <h3 className="service-confirm-title">
              {SERVICE_LABELS[confirmSlide.serviceType] || confirmSlide.highlight}
            </h3>
            <p className="service-confirm-blurb">
              {confirmSlide.popupBlurb || confirmSlide.description}
            </p>
            <div className="service-confirm-actions">
              <button
                type="button"
                className="service-confirm-cancel"
                onClick={() => setConfirmSlide(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="service-confirm-continue"
                onClick={() => {
                  const type = confirmSlide.serviceType;
                  setConfirmSlide(null);
                  navigate(`/book-inspection?type=${type}`);
                }}
              >
                Continue to Booking →
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
