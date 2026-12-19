import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { HiArrowRight } from "react-icons/hi2";
import { useBookingSelection } from "../contexts/BookingSelectionContext";
import "./BookingCTA.css";

export default function BookingCTA({ targetRef }) {
  const openBooking = useBookingSelection();
  const stickyRef = useRef(null);
  const positionRef = useRef(null);
  const flightRef = useRef(null);
  const buttonRef = useRef(null);
  const arrowRef = useRef(null);
  const [isDocked, setIsDocked] = useState(false);
  const [isMerged, setIsMerged] = useState(false);

  useEffect(() => {
    const sticky = stickyRef.current;
    const position = positionRef.current;
    const flight = flightRef.current;
    const target = targetRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animation = { progress: 0 };
    let mergeTween;
    let arrivalPop;
    let merging = false;
    let docked = false;
    let merged = false;
    let frame = 0;
    let offsetX = 0;
    let offsetY = 0;

    const renderMerge = () => {
      const progress = animation.progress;
      if (reducedMotion.matches || progress === 0) {
        flight.style.transform = "";
        flight.style.opacity = "";
      } else {
        const scale = 1 - 0.45 * progress * progress;
        flight.style.transform = `translate3d(${offsetX * progress}px, ${offsetY * progress}px, 0) scale(${scale})`;
        flight.style.opacity = 1 - progress;
      }
      if (merged !== (progress === 1)) {
        merged = progress === 1;
        setIsMerged(merged);
        arrivalPop?.cancel();
        if (merged && !reducedMotion.matches) {
          arrivalPop = target.animate(
            [
              { transform: "scale(1)" },
              { transform: "scale(1.05)", offset: 0.4 },
              { transform: "scale(1)" },
            ],
            { duration: 260, easing: "ease-in-out" },
          );
        }
      }
    };

    const updatePosition = () => {
      frame = 0;
      const top = parseFloat(getComputedStyle(sticky).top);
      const shouldDock = sticky.getBoundingClientRect().top <= top + 0.5;
      if (docked !== shouldDock) {
        docked = shouldDock;
        setIsDocked(docked);
      }

      const sourceRect = position.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const sourceScale = sourceRect.width / position.offsetWidth;
      const viewportHeight = window.innerHeight;
      const targetY = targetRect.top + targetRect.height / 2;
      const remainingScroll = document.scrollingElement.scrollHeight - viewportHeight - window.scrollY;
      const trigger = viewportHeight * (merging ? 0.72 : 0.65);
      const shouldMerge = docked && (targetY <= trigger || (remainingScroll <= 12 && targetRect.bottom <= viewportHeight));
      offsetX = (targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2)) / sourceScale;
      offsetY = (targetY - (sourceRect.top + sourceRect.height / 2)) / sourceScale;

      if (shouldMerge !== merging) {
        merging = shouldMerge;
        mergeTween?.kill();
        const end = merging ? 1 : 0;
        if (reducedMotion.matches) {
          animation.progress = end;
        } else {
          mergeTween = gsap.to(animation, {
            progress: end,
            duration: 0.48,
            ease: "power2.out",
            onUpdate: renderMerge,
          });
        }
      }

      renderMerge();
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updatePosition);
    };

    updatePosition();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    position.addEventListener("transitionend", scheduleUpdate);
    const layoutObserver = new ResizeObserver(scheduleUpdate);
    layoutObserver.observe(sticky.parentElement);
    layoutObserver.observe(target);
    return () => {
      mergeTween?.kill();
      arrivalPop?.cancel();
      layoutObserver.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      position.removeEventListener("transitionend", scheduleUpdate);
    };
  }, [targetRef]);

  useEffect(() => {
    const button = buttonRef.current;
    const arrow = arrowRef.current;
    const media = gsap.matchMedia();

    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const x = gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
      const y = gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });
      const scale = gsap.quickTo(arrow, "scale", { duration: 0.5, ease: "power3.out" });
      const arrowX = gsap.quickTo(arrow, "x", { duration: 0.5, ease: "power3.out" });
      const move = (event) => {
        const rect = button.getBoundingClientRect();
        x(gsap.utils.clamp(-4, 4, (event.clientX - rect.left - rect.width / 2) * 0.025));
        y(gsap.utils.clamp(-3, 3, (event.clientY - rect.top - rect.height / 2) * 0.07));
      };
      const enter = () => { scale(1.08); arrowX(4); };
      const reset = () => { x(0); y(0); scale(1); arrowX(0); };
      button.addEventListener("pointermove", move);
      button.addEventListener("pointerenter", enter);
      button.addEventListener("pointerleave", reset);
      button.addEventListener("click", reset);
      return () => {
        button.removeEventListener("pointermove", move);
        button.removeEventListener("pointerenter", enter);
        button.removeEventListener("pointerleave", reset);
        button.removeEventListener("click", reset);
      };
    });

    return () => media.revert();
  }, []);
  return (
    <div ref={stickyRef} className={`home-booking${isDocked ? " home-booking--docked" : ""}`}>
      <div ref={positionRef} className="home-booking__position">
        <div ref={flightRef} className="home-booking__flight" inert={isMerged} data-merged={isMerged}>
          <button ref={buttonRef} type="button" className="home-booking__button" onClick={openBooking}>
            <span className="home-booking__label">
              Book Your Inspection Now
              <span ref={arrowRef} className="home-booking__arrow" aria-hidden="true"><HiArrowRight /></span>
            </span>
            <span className="home-booking__locations">Chennai · Coimbatore · Tiruppur</span>
          </button>
        </div>
      </div>
    </div>
  );
}
