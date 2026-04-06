import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./HeroCarousel.css";

export default function HeroCarousel({ slides }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef(null);
  const touchedRef = useRef(false);

  useEffect(() => {
    if (!paused) {
      startAutoPlay();
    }
    return stopAutoPlay;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused]);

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
        <h1 className="hero-heading">
          {slides[index].title}{" "}
          <span className="hero-highlight">{slides[index].highlight}</span>
        </h1>

        <p className="hero-description">{slides[index].description}</p>

        <div className="hero-buttons">
          {slides[index].serviceType ? (
            <button
              className="primary-btn"
              onClick={() => navigate(`/book-inspection?type=${slides[index].serviceType}`)}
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
    </div>
  );
}
