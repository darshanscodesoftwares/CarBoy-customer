import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import "./Home.css";

import TiltedCard from "../animation/TiltedCard"
import HeroCarousel from "../animation/HeroCarousel";
import { HiOutlineShieldCheck, HiOutlineSearchCircle, HiOutlineDocumentText, HiOutlineShoppingCart, HiOutlineTag, HiOutlineBriefcase, HiOutlineEye, HiOutlineLightBulb } from "react-icons/hi";
import { HiChevronRight } from "react-icons/hi2";

import img1 from "../assets/4309.jpg"
import img2 from "../assets/20980.jpg"
import img3 from "../assets/6496.jpg"
import img4 from "../assets/1309.jpg"
import img5 from "../assets/16351.jpg"
import img6 from "../assets/21186.jpg"
// import img7 from "../assets/Forbrand-NewCar.jpeg"
// import img8 from "../assets/ForPre-OwnedUsed-Ca.jpeg"
const img7 = "/PDI.png";
const img8 = "/UCI.png";
import img9 from "../assets/ServiceHistory.jpeg"


const ADMIN_BASE =
  import.meta.env.MODE === "development"
    ? `http://${window.location.hostname}:5000/api/admin`
    : import.meta.env.VITE_ADMIN_API_BASE_URL || "https://api.mycarboy.in/api/admin";

const fallbackSlides = [
  {
    title: "Get A Complete",
    highlight: "Pre-Delivery Inspection",
    description:
      "Get peace of mind knowing your new vehicle meets the highest standards before taking it home.",
    popupBlurb: "For brand-new cars — verifies your new vehicle meets factory standards before delivery.",
    image: img1,
    serviceType: "PDI",
  },
  {
    title: "Thorough",
    highlight: "Used-Car Inspection",
    description:
      "Detect hidden mechanical or electrical issues before buying a used car. Includes full OBD scan and Service History as add-on.",
    popupBlurb: "A 360° check on a used car — detects hidden mechanical, electrical, and accident issues.",
    image: img3,
    serviceType: "UCI",
  },
  {
    title: "Verified",
    highlight: "Service History",
    description:
      "Access real past service records, mileage verification, and background checks.",
    popupBlurb: "Verified service records, mileage check, and background verification of the vehicle.",
    image: img6,
    serviceType: "VSH",
  },
];

const fallbackTestimonials = [
  {
    name: "Kabilan",
    location: "Chennai",
    quote: "I recently used MYCARBOY for a used-car inspection, and I couldn't be happier. Extremely professional team, detailed report, and complete peace of mind. Highly recommended!",
    rating: 5,
  },
];

function fullUrl(url) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  const base = ADMIN_BASE.replace("/api/admin", "");
  return `${base}${url}`;
}

export default function Home() {
  const [slides, setSlides] = useState(fallbackSlides);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [tIndex, setTIndex] = useState(0);
  const tInterval = useRef(null);
  const [tPaused, setTPaused] = useState(false);
  const tTouchedRef = useRef(false);
  const [servicePopup, setServicePopup] = useState(null);
  const serviceGridRef = useRef(null);
  const [showScrollHint, setShowScrollHint] = useState(true);

  // video testimonials
  const [videoTestimonials, setVideoTestimonials] = useState([]);
  const [vIndex, setVIndex] = useState(0);
  const [playingVideo, setPlayingVideo] = useState(false);
  const videoRef = useRef(null);
  const vInterval = useRef(null);

  const SERVICES_DATA = [
    { key: "uci", title: "Used-Car Inspection (UCI)       ", desc: "Know the Car's Condition Before You Pay. Get a 360° deep-dive inspection to avoid costly post-purchase surprises and hidden repairs.", image: img8, link: "/services/uci", icon: <HiOutlineSearchCircle />, color: "#1565c0" },
    { key: "pdi", title: "Pre-Delivery Inspection (PDI)", desc: "Is your brand-new car actually brand-new? Let's confirm the truth together with a true professional factory-standard check.", image: img7, link: "/services/pdi", icon: <HiOutlineShieldCheck />, color: "#0d745e" },
    { key: "vsh", title: "Vehicle Service History (VSH)", desc: "The Record Gives Confidence. Uncover the car's true past with a verified history of maintenance, mileage, odometer tampering and official service records.", image: img9, link: "/services/vsh", icon: <HiOutlineDocumentText />, color: "#7c3aed" },
    { key: "syc", title: "Sell Your Car (SYC)", desc: "Ready to sell your car? Get a professional evaluation with transparent pricing. Our experts will assess your vehicle and provide you with a fair market offer.", image: img5, link: "/services/syc", icon: <HiOutlineTag />, color: "#c62828" },
    { key: "buc", title: "Buy Used Car (BUC)", desc: "Service coming soon...", image: img2, comingSoon: true, icon: <HiOutlineShoppingCart />, color: "#e65100" },
    { key: "b2b", title: "B2B Inspection (B2B)", desc: "Service coming soon...", image: img4, comingSoon: true, icon: <HiOutlineBriefcase />, color: "#37474f" },
  ];

  useEffect(() => {
    axios.get(`${ADMIN_BASE}/cms/banners/active`).then((res) => {
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) {
        setSlides(data.map((b) => ({
          title: b.title,
          highlight: b.highlight,
          description: b.description,
          popupBlurb: b.popupBlurb || "",
          image: fullUrl(b.image),
          serviceType: b.serviceType || "",
        })));
      }
    }).catch(() => {});

    axios.get(`${ADMIN_BASE}/cms/testimonials/active`).then((res) => {
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) {
        setTestimonials(data.filter((t) => t.type !== "video"));
        const vids = data.filter((t) => t.type === "video");
        if (vids.length > 0) setVideoTestimonials(vids);
      }
    }).catch(() => {});
  }, []);

  // Testimonial auto-rotate
  const startTRotate = () => {
    if (testimonials.length <= 1) return;
    stopTRotate();
    tInterval.current = setInterval(() => {
      setTIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
  };
  const stopTRotate = () => {
    if (tInterval.current) clearInterval(tInterval.current);
  };

  const handleTTap = () => {
    tTouchedRef.current = true;
    setTPaused((prev) => {
      if (prev) {
        startTRotate();
      } else {
        stopTRotate();
      }
      return !prev;
    });
    setTimeout(() => { tTouchedRef.current = false; }, 400);
  };

  useEffect(() => {
    startTRotate();
    return stopTRotate;
  }, [testimonials]);

  const currentT = testimonials[tIndex] || testimonials[0];

  // Video testimonial helpers
  const startVRotate = () => {
    if (videoTestimonials.length <= 1) return;
    stopVRotate();
    vInterval.current = setInterval(() => {
      setVIndex((prev) => (prev + 1) % videoTestimonials.length);
      setPlayingVideo(false);
    }, 6000);
  };
  const stopVRotate = () => { if (vInterval.current) clearInterval(vInterval.current); };

  useEffect(() => {
    if (!playingVideo) startVRotate();
    return stopVRotate;
  }, [videoTestimonials, playingVideo]);

  const goToVideo = (i) => { setVIndex(i); setPlayingVideo(false); };

  const handleVideoPlay = () => { stopVRotate(); setPlayingVideo(true); };
  const handleVideoEnded = () => {
    setPlayingVideo(false);
    setVIndex((prev) => (prev + 1) % videoTestimonials.length);
  };

  const currentV = videoTestimonials[vIndex];

  const buildVideoUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${ADMIN_BASE.replace("/api/admin", "")}${url}`;
  };

  return (
    <div className="home-page">
      <Seo
        title="Mycarboy — Car Inspection & Evaluation Services in Coimbatore & Chennai"
        description="Mycarboy offers expert car inspection, PDI, used-car evaluation, and vehicle service history checks across Coimbatore and Chennai. 150+ checkpoints, certified inspectors."
        keywords="Mycarboy, carboy, carboys, carboy.in, mycarboy.in, vehicle inspection, car evaluation service, car inspection services"
        path="/"
      />

      <section className="hero">
        <HeroCarousel slides={slides} />
      </section>


      <section className="about">
        <h3 className="about-title">Why Choose MYCARBOY?</h3>

        <p className="about-short">
          At <strong>MYCARBOY</strong>, we believe that buying a car should be a journey defined by
          excitement, not uncertainty. As a premier automotive consultancy, we are dedicated to
          helping buyers make informed, data-driven decisions....
        </p>

        <button
          className="about-readmore"
          onClick={() => (window.location.href = "/about")}
        >
          Read More →
        </button>
      </section>

      <div className="services-bgc">
        <section className="services">
          <h3 className="services-title">Our Services</h3>

          <div className="service-grid-wrap">
          {showScrollHint && <span className="scroll-hint-arrow"><HiChevronRight /></span>}
          <div className="service-grid" ref={serviceGridRef} onScroll={() => {
            const el = serviceGridRef.current;
            if (el) setShowScrollHint(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
          }}>
            {SERVICES_DATA.map((svc) => (
              <div
                key={svc.key}
                className={`service-card${svc.comingSoon ? " service-card--coming-soon" : ""}`}
                onClick={() => !svc.comingSoon && setServicePopup(svc)}
              >
                {/* Desktop: image card */}
                <div className="service-card__desktop">
                  <TiltedCard
                    imageSrc={svc.image}
                    containerHeight="300px"
                    containerWidth="300px"
                    imageHeight="300px"
                    imageWidth="300px"
                    rotateAmplitude={3}
                    scaleOnHover={1.06}
                    showMobileWarning={false}
                    showTooltip={false}
                    displayOverlayContent={true}
                  />
                  <h4>{svc.title}</h4>
                  <p>{svc.desc}</p>
                  {svc.link && (
                    <button
                      className="service-readmore"
                      onClick={(e) => { e.stopPropagation(); window.location.href = svc.link; }}
                    >
                      View Details →
                    </button>
                  )}
                </div>

                {/* Mobile: icon + text + arrow */}
                <div className="service-card__mobile">
                  <div className="service-card__icon" style={{ background: `${svc.color}15`, color: svc.color }}>
                    {svc.icon}
                  </div>
                  <div className="service-card__text">
                    <h4>{svc.title}</h4>
                    <p>{svc.desc}</p>
                  </div>
                  {!svc.comingSoon && <HiChevronRight className="service-card__arrow" />}
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>
      </div>

      {/* ── Service Bottom Sheet (mobile only) ── */}
      {servicePopup && (
        <div className="service-sheet-overlay" onClick={() => setServicePopup(null)}>
          <div className="service-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="service-sheet__handle" />
            <div className="service-sheet__body">
              <div className="service-sheet__header">
                <span className="service-sheet__label">PREVIEW</span>
                <h3 className="service-sheet__title">{servicePopup.title}</h3>
                <button className="service-sheet__x" onClick={() => setServicePopup(null)}>✕</button>
              </div>
              <img src={servicePopup.image} alt={servicePopup.title} className="service-sheet__img" />
              <p className="service-sheet__desc">{servicePopup.desc}</p>
            </div>
            <div className="service-sheet__actions">
              {servicePopup.link && (
                <button
                  className="service-sheet__btn"
                  onClick={() => (window.location.href = servicePopup.link)}
                >
                  View Service →
                </button>
              )}
              <button className="service-sheet__close" onClick={() => setServicePopup(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ------------------------------
          VISION + MISSION
      ------------------------------ */}
      <section className="vm-section">
        <div className="vm-card vm-card--vision">
          <div className="vm-card__inner">
            <div className="vm-icon"><HiOutlineEye /></div>
            <div className="vm-card__content">
              <span className="vm-label">Our Vision</span>
              <h4 className="vm-title">Transparency in Every Transaction</h4>
              <p>
                To become south India’s most trusted automotive ecosystem, where every car-buying decision is
powered by transparency, engineering excellence, and independent data.
              </p>
            </div>
          </div>
          <div className="vm-ring vm-ring--1" />
          <div className="vm-ring vm-ring--2" />
        </div>

        <div className="vm-card vm-card--mission">
          <div className="vm-card__inner">
            <div className="vm-icon"><HiOutlineLightBulb /></div>
            <div className="vm-card__content">
              <span className="vm-label">Our Mission</span>
              <h4 className="vm-title">Inspections You Can Trust</h4>
              <p>
                To eliminate risk and uncertainty in the automotive market by providing expert-led inspections,
verified history, and a secure marketplace. We empower buyers to purchase with peace of mind, help
sellers showcase genuine quality, and set a gold standard of trust for the entire industry.
              </p>
            </div>
          </div>
          <div className="vm-ring vm-ring--1" />
          <div className="vm-ring vm-ring--2" />
        </div>
      </section>


      {/* ------------------------------
          WHY CHOOSE MYCARBOY?
      ------------------------------ */}
      <section className="why-section">
        <h3 className="why-title">Why Choose MYCARBOY Services?</h3>

        <div className="why-grid">
          <div className="why-box why-box--blue">
            <span className="why-icon">📍</span>
            <h4>ON-SITE INSPECTION</h4>
            <p>Professional inspections on-site and on-time. No need for expensive pick-up or drop-off—we bring the
expertise to you.</p>
          </div>

          <div className="why-box why-box--amber">
            <span className="why-icon">⚡</span>
            <h4>60-MINUTE DEEP DIVE</h4>
            <p>A complete, high-precision evaluation using professional-grade diagnostic equipment to uncover
every hidden detail.</p>
          </div>

          <div className="why-box why-box--green">
            <span className="why-icon">📋</span>
            <h4>DETAILED SMART REPORT</h4>
            <p>
              Receive a comprehensive PDF featuring photos, a 150+ point checklist, a full OBD scan report, and
expert findings—delivered instantly to your phone.
            </p>
          </div>

          <div className="why-box why-box--purple">
            <span className="why-icon">🛡️</span>
            <h4> 100% INDEPENDENT | 0% BIAS</h4>
            <p>
              We never provide favorable reports. Our mission is simple: we report exactly what is in the car, with
zero seller influence.
            </p>
          </div>
        </div>
      </section>


      {/* ------------------------------
          TESTIMONIALS
      ------------------------------ */}
      <section className="testimonials">
        <h3 className="testimonial-title">What Our Customers Say</h3>

        <div
          className={`testimonial-box${tPaused ? " testimonial-box--paused" : ""}`}
          onMouseEnter={() => { if (!tTouchedRef.current) { stopTRotate(); setTPaused(true); } }}
          onMouseLeave={() => { if (!tTouchedRef.current) { setTPaused(false); startTRotate(); } }}
          onTouchStart={handleTTap}
        >
          <p className="testimonial-text">
            &ldquo;{currentT.quote}&rdquo;
          </p>

          <div className="testimonial-person">
            <div>
              <h4>{currentT.name}</h4>
              <span>{currentT.location}</span>
            </div>
          </div>
        </div>

        {testimonials.length > 1 && (
          <div className="testimonial-dots">
            {testimonials.map((_, i) => (
              <span
                key={i}
                className={`t-dot ${i === tIndex ? "active" : ""}`}
                onClick={() => setTIndex(i)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------
          VIDEO TESTIMONIALS
      ------------------------------ */}
      {videoTestimonials.length > 0 && (
        <section className="video-testimonials">
          <h3 className="vt-heading">What They're Saying</h3>
          <div className="vt-nav">
            {videoTestimonials.length > 1 && (
              <button className="vt-arrow" onClick={() => goToVideo((vIndex - 1 + videoTestimonials.length) % videoTestimonials.length)} aria-label="Previous">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}
            <div className="vt-player-wrap">
              {playingVideo ? (
                <video
                  ref={videoRef}
                  className="vt-video"
                  src={buildVideoUrl(currentV?.videoUrl)}
                  autoPlay
                  controls
                  onEnded={handleVideoEnded}
                />
              ) : (
                <div className="vt-thumb-wrap" onClick={handleVideoPlay}>
                  {currentV?.thumbnailUrl ? (
                    <img src={buildVideoUrl(currentV.thumbnailUrl)} alt={currentV.name} className="vt-thumb" />
                  ) : (
                    <div className="vt-thumb-placeholder" />
                  )}
                  <div className="vt-play-btn">
                    <svg viewBox="0 0 24 24" fill="white" width="52" height="52">
                      <circle cx="12" cy="12" r="12" fill="rgba(0,0,0,0.45)" />
                      <polygon points="9.5,7 18,12 9.5,17" fill="white" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
            {videoTestimonials.length > 1 && (
              <button className="vt-arrow" onClick={() => goToVideo((vIndex + 1) % videoTestimonials.length)} aria-label="Next">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            )}
          </div>

          <div className="vt-meta">
            <p className="vt-name">{currentV?.name}</p>
            {currentV?.location && <span className="vt-location">{currentV.location}</span>}
            {currentV?.quote && <p className="vt-caption">"{currentV.quote}"</p>}
          </div>

          {videoTestimonials.length > 1 && (
            <div className="vt-thumbs">
              {videoTestimonials.map((v, i) => (
                <button
                  key={v._id}
                  className={`vt-thumb-btn ${i === vIndex ? "vt-thumb-btn--active" : ""}`}
                  onClick={() => goToVideo(i)}
                >
                  {v.thumbnailUrl ? (
                    <img src={buildVideoUrl(v.thumbnailUrl)} alt={v.name} />
                  ) : (
                    <div className="vt-thumb-btn-placeholder" />
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ------------------------------
          READY TO INSPECT CTA
      ------------------------------ */}
      <div className="cta-banner-wrap">
      <section className="cta-banner">
        <h2>Ready to Inspect Your Car?</h2>
        <p>
          Book your comprehensive car inspection today and drive with confidence.
        </p>
        <button
          className="cta-banner-btn"
          onClick={() => (window.location.href = "/services")}
        >
          Book Your Inspection Now →
        </button>
      </section>
      </div>

      <Footer />

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/917010682247"
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
        aria-label="Chat on WhatsApp"
      >
        <svg viewBox="0 0 32 32" width="28" height="28" fill="white">
          <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.471 2.027 7.774L0 32l8.437-2.007A15.93 15.93 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.771-1.854l-.485-.288-5.007 1.192 1.26-4.877-.317-.5A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.273-9.878c-.398-.199-2.354-1.162-2.719-1.294-.365-.133-.631-.199-.897.199-.265.398-1.029 1.294-1.261 1.56-.232.265-.465.299-.863.1-.398-.199-1.681-.619-3.202-1.977-1.183-1.056-1.982-2.36-2.214-2.758-.232-.398-.025-.613.174-.811.179-.178.398-.465.598-.698.199-.232.265-.398.398-.664.133-.265.066-.498-.033-.697-.1-.199-.897-2.162-1.229-2.96-.324-.776-.653-.671-.897-.683l-.764-.013c-.265 0-.697.1-.1063.498-.365.398-1.395 1.362-1.395 3.322s1.428 3.853 1.627 4.119c.199.265 2.811 4.292 6.812 6.018.952.411 1.695.657 2.274.841.955.304 1.825.261 2.513.158.767-.114 2.354-.962 2.686-1.891.332-.93.332-1.727.232-1.891-.099-.165-.365-.265-.763-.464z"/>
        </svg>
      </a>
    </div>
  );
}
