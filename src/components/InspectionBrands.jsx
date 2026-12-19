import { useEffect, useMemo, useRef, useState } from "react";
import { useVehicleMaster } from "../hooks/useVehicleMaster";
import "./InspectionBrands.css";

const logos = import.meta.glob("../assets/brand-logos/*.{png,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

const logoByBrand = Object.fromEntries(
  Object.entries(logos).map(([path, url]) => [path.split("/").pop().split(".")[0], url]),
);

const featuredBrands = ["skoda", "volkswagen", "mahindra", "tata", "kia", "hyundai"];

export default function InspectionBrands() {
  const { brands } = useVehicleMaster();
  const brandLogos = useMemo(() => brands.map(({ id, name }) => {
    const slug = name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const logoKey = slug === "maruti-suzuki" ? "maruti" : slug;
    return { id, name, logoKey, logo: logoByBrand[logoKey] };
  }).filter(({ logo }) => logo).sort((a, b) => (
    (featuredBrands.indexOf(a.logoKey) + 1 || Infinity) -
    (featuredBrands.indexOf(b.logoKey) + 1 || Infinity)
  )), [brands]);
  const trackRef = useRef(null);
  const pageWidthRef = useRef(0);
  const manualUntil = useRef(0);
  const [navigation, setNavigation] = useState({ page: 0, count: 0 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let count = 1;
    let previous;
    const updateNavigation = () => {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      const page = atEnd ? count - 1 : Math.min(count - 1, Math.floor((track.scrollLeft + 1) / pageWidthRef.current));
      if (previous?.page === page && previous.count === count) return;
      previous = { page, count };
      setNavigation(previous);
    };
    const measurePages = () => {
      const perPage = Number(getComputedStyle(track).getPropertyValue("--brands-per-page"));
      const gap = parseFloat(getComputedStyle(track).columnGap);
      pageWidthRef.current = track.clientWidth + gap;
      count = Math.ceil(brandLogos.length / perPage);
      updateNavigation();
    };
    const observer = new ResizeObserver(measurePages);
    observer.observe(track);
    track.addEventListener("scroll", updateNavigation, { passive: true });
    measurePages();

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateNavigation);
    };
  }, [brandLogos]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || brandLogos.length < 2) return;

    const carousel = track.parentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hoverAvailable = window.matchMedia("(hover: hover)");
    let frame;
    let lastTime;
    let loopWidth = 0;
    let position = track.scrollLeft;

    const measure = () => {
      const first = track.firstElementChild;
      const repeat = track.children[brandLogos.length];
      loopWidth = repeat.getBoundingClientRect().left - first.getBoundingClientRect().left;
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(track);
    reducedMotion.addEventListener("change", measure);
    measure();

    const advance = (time) => {
      const elapsed = Math.min(time - (lastTime ?? time), 40);
      lastTime = time;
      const interacting = carousel.matches(":focus-within") || (hoverAvailable.matches && carousel.matches(":hover"));

      if (!document.hidden && !reducedMotion.matches && !interacting && time >= manualUntil.current && loopWidth > track.clientWidth) {
        if (Math.abs(position - track.scrollLeft) > 1) position = track.scrollLeft;
        position = (position + elapsed * 0.031) % loopWidth;
        track.scrollLeft = position;
      } else {
        position = track.scrollLeft;
      }
      frame = requestAnimationFrame(advance);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      lastTime = undefined;
      if (entry.isIntersecting) frame = requestAnimationFrame(advance);
    });
    observer.observe(track);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      reducedMotion.removeEventListener("change", measure);
      cancelAnimationFrame(frame);
    };
  }, [brandLogos]);

  const scrollToPage = (page, timeStamp) => {
    const track = trackRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    manualUntil.current = timeStamp + 900;
    track.scrollTo({ left: page * pageWidthRef.current, behavior: reduceMotion ? "instant" : "smooth" });
  };

  if (!brandLogos.length) return null;

  return (
    <section className="inspection-brands" aria-labelledby="inspection-brands-title">
      <h2 id="inspection-brands-title">Inspection Available Brands</h2>
      <div className="inspection-brands__carousel">
        <ul
          ref={trackRef}
          id="inspection-brand-list"
          className="inspection-brands__track"
          tabIndex={0}
          aria-label="Available vehicle brands"
          onTouchStart={() => { manualUntil.current = Infinity; }}
          onTouchEnd={() => { manualUntil.current = performance.now() + 1200; }}
          onTouchCancel={() => { manualUntil.current = performance.now() + 1200; }}
        >
          {[...brandLogos, ...brandLogos].map(({ id, name, logoKey, logo }, index) => {
            const repeated = index >= brandLogos.length;
            return (
              <li key={repeated ? `repeat-${id}` : id} aria-hidden={repeated || undefined}>
                <img src={logo} alt="" data-brand={logoKey} loading="lazy" decoding="async" />
                <span>{name}</span>
              </li>
            );
          })}
        </ul>
      </div>
      {navigation.count > 1 && (
        <div className="inspection-brands__dots" role="group" aria-label="Brand pages">
          {Array.from({ length: navigation.count }, (_, page) => (
            <button
              key={page}
              type="button"
              aria-label={`Show brand page ${page + 1}`}
              aria-current={page === navigation.page ? "true" : undefined}
              aria-controls="inspection-brand-list"
              onClick={(event) => scrollToPage(page, event.timeStamp)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
