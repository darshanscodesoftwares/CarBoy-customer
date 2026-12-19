import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import InspectionBookingButton from "../components/InspectionBookingButton";
import "./HeroCarousel.css";

const SLIDE_DURATION = 4;

export default function HeroCarousel({ slides }) {
  const [selection, setSelection] = useState({ current: 0, previous: -1 });
  const [loadedImages, setLoadedImages] = useState(() => new Set());
  const [hovered, setHovered] = useState(false);
  const [reading, setReading] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const progressRef = useRef(null);
  const progressTweenRef = useRef(null);
  const playbackPausedRef = useRef(false);

  const current = slides.length ? selection.current % slides.length : 0;
  const next = slides.length ? (current + 1) % slides.length : 0;
  const currentImage = slides[current]?.image;
  const nextImage = slides[next]?.image;
  const currentReady = !currentImage || loadedImages.has(currentImage);
  const nextReady = !nextImage || loadedImages.has(nextImage);

  const markImageReady = (image) => {
    setLoadedImages((loaded) => loaded.has(image) ? loaded : new Set(loaded).add(image));
  };

  useLayoutEffect(() => {
    playbackPausedRef.current = hovered || reading || touchPaused;
    progressTweenRef.current?.paused(playbackPausedRef.current);
  }, [hovered, reading, touchPaused]);

  useLayoutEffect(() => {
    if (slides.length < 2 || !currentReady || !nextReady) return;
    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const progress = gsap.fromTo(progressRef.current, { scaleX: 0 }, {
        scaleX: 1,
        duration: SLIDE_DURATION,
        ease: "none",
        paused: playbackPausedRef.current,
        onComplete: () => setSelection({ current: next, previous: current }),
      });
      progressTweenRef.current = progress;

      return () => {
        progress.kill();
        progressTweenRef.current = null;
      };
    });

    return () => motion.revert();
  }, [current, currentImage, currentReady, next, nextReady, slides.length]);

  if (!slides.length) return null;

  return (
    <div
      className="hero-carousel"
      role="region"
      aria-label="Featured services"
      onMouseMove={(event) => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const overImageSide = event.clientX >= bounds.left + bounds.width / 2;
        const overBookingButton = Boolean(event.target.closest(".inspection-booking-button"));
        setHovered(overImageSide || overBookingButton);
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={(event) => {
        if (window.matchMedia("(hover: none) and (max-width: 680px)").matches && !event.target.closest("button, a")) {
          setTouchPaused((value) => !value);
        }
      }}
    >
      <div className="hero-carousel__visual" aria-hidden="true">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`hero-carousel__frame${index === current ? " is-current" : index === selection.previous ? " is-previous" : ""}`}
          >
            {slide.image && (
              <img
                src={slide.image}
                alt=""
                draggable={false}
                fetchPriority={index === 0 ? "high" : "low"}
                onLoad={() => markImageReady(slide.image)}
                onError={() => markImageReady(slide.image)}
              />
            )}
          </div>
        ))}
      </div>

      <div
        className="hero-carousel__content"
        onFocus={(event) => { if (event.target.matches(":focus-visible")) setReading(true); }}
        onBlur={() => setReading(false)}
      >
        <div className="hero-carousel__copy">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`hero-carousel__slide${index === current ? " is-current" : ""}`}
              aria-hidden={index !== current}
            >
              <h1>
                {slide.title}
                {slide.highlight && <span>{slide.highlight}</span>}
              </h1>
              <p>{slide.description}</p>
            </div>
          ))}
        </div>
        <InspectionBookingButton
          serviceType={slides[current].serviceType === "VSH" ? "VSH" : undefined}
          label={slides[current].serviceType === "VSH" ? "Check Service History" : undefined}
        />
      </div>

      {slides.length > 1 && (
        <div className={`hero-carousel__controls${hovered || touchPaused ? " is-paused" : ""}`} aria-label="Carousel controls">
          <span className="hero-carousel__paused" aria-hidden={!hovered && !touchPaused}>Paused</span>
          {slides.map((slide, index) => (
            <button
              key={index}
              className="hero-carousel__indicator"
              type="button"
              aria-label={`Go to slide ${index + 1}: ${slide.highlight || slide.title}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => {
                if (current !== index) setSelection({ current: index, previous: current });
              }}
            >
              <span className="hero-carousel__track">
                {index === current && <span ref={progressRef} className="hero-carousel__progress" />}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
