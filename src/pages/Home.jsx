import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { expandServiceNames } from "../utils/serviceLabels";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import HowItWorks from "../components/HowItWorks";
import BookingCTA from "../components/BookingCTA";
import InspectionBookingButton from "../components/InspectionBookingButton";
import InspectionBrands from "../components/InspectionBrands";
import SampleReports from "../components/SampleReports";
import "./Home.css";

import HeroCarousel from "../animation/HeroCarousel";
import { HiOutlineShieldCheck } from "react-icons/hi";

import pdiBanner from "../assets/pdi-showroom-inspection.webp";
import uciBanner from "../assets/uci-garage-inspection.webp";
import vshBanner from "../assets/vsh-workshop-professional.webp";



const ADMIN_BASE =
  import.meta.env.MODE === "development"
    ? "/dev-admin/api/admin"
    : import.meta.env.VITE_ADMIN_API_BASE_URL || "https://api.mycarboy.in/api/admin";

const fallbackSlides = [
  {
    title: "Get A Complete",
    highlight: "Pre-Delivery Inspection (PDI)",
    description:
      "Get peace of mind knowing your new vehicle meets the highest standards before taking it home.",
    popupBlurb: "For brand-new cars — verifies your new vehicle meets factory standards before delivery.",
    image: pdiBanner,
    serviceType: "PDI",
  },
  {
    title: "Thorough",
    highlight: "Used Car Inspection (UCI)",
    description:
      "Detect hidden mechanical or electrical issues before buying a used car. Includes full OBD scan and Service History as add-on.",
    popupBlurb: "A 360° check on a used car — detects hidden mechanical, electrical, and accident issues.",
    image: uciBanner,
    serviceType: "UCI",
  },
  {
    title: "Verified",
    highlight: "Service History",
    description:
      "Access your car's past service records, mileage verification, and background checks.",
    popupBlurb: "Verified service records, mileage check, and background verification of the vehicle.",
    image: vshBanner,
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

// Stands in for a missing thumbnail by showing a frame from the video itself.
// "#t=0.1" makes the browser, iOS Safari included, paint a frame without playing.
function VideoFrame({ src, className }) {
  return (
    <video
      className={className}
      src={`${src}#t=0.1`}
      preload="metadata"
      muted
      playsInline
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

export default function Home() {
  const bannerBookingRef = useRef(null);
  const [slides, setSlides] = useState(fallbackSlides);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [tIndex, setTIndex] = useState(0);
  const tInterval = useRef(null);
  const [tPaused, setTPaused] = useState(false);
  const tTouchedRef = useRef(false);
  // video testimonials
  const [videoTestimonials, setVideoTestimonials] = useState([]);
  const [vIndex, setVIndex] = useState(0);
  const [playingVideo, setPlayingVideo] = useState(false);
  const videoRef = useRef(null);
  const vInterval = useRef(null);


  useEffect(() => {
    axios.get(`${ADMIN_BASE}/cms/banners/active`).then((res) => {
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) {
        setSlides(data.map((b) => ({
          title: expandServiceNames(b.title),
          highlight: expandServiceNames(b.highlight),
          description: expandServiceNames(b.description),
          popupBlurb: b.popupBlurb || "",
          image: fullUrl(b.image),
          serviceType: b.serviceType || "",
        })));
      }
    }).catch(() => {});

    axios.get(`${ADMIN_BASE}/cms/testimonials/active`).then((res) => {
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) {
        const textTestimonials = data.filter((t) => t.type !== "video");
        if (textTestimonials.length > 0) setTestimonials(textTestimonials);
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
        description="Mycarboy offers Pre-Delivery Inspection (PDI), Used Car Inspection (UCI), used-car evaluation, and vehicle service history checks across Coimbatore and Chennai. 150+ checkpoints, certified inspectors."
        keywords="Mycarboy, carboy, carboys, carboy.in, mycarboy.in, vehicle inspection, car evaluation service, car inspection services"
        path="/"
      />

      <section className="hero">
        <HeroCarousel slides={slides} />
      </section>


      <HowItWorks />

      {/* Keep this section commented out until the client provides a video.
      <section className="inspection-video" aria-labelledby="inspection-video-title">
        <div className="inspection-video__inner">
          <div className="inspection-video__intro">
            <h2 id="inspection-video-title">See How It Works</h2>
            <p>Watch how our inspection process helps you buy with confidence.</p>
          </div>
          <div className="inspection-video__player">
            <video controls playsInline preload="metadata" aria-label="Inspection process video placeholder">
              <source src="/videos/inspection-process-placeholder.mp4" type="video/mp4" />
              Your browser does not support video playback.
            </video>
          </div>
        </div>
      </section>
      */}

      <BookingCTA targetRef={bannerBookingRef} />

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

      <InspectionBrands />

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
                    <VideoFrame className="vt-thumb" src={buildVideoUrl(currentV?.videoUrl)} />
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
                    <VideoFrame src={buildVideoUrl(v.videoUrl)} />
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      )}



      <SampleReports />

      {/* ------------------------------
          ACHIEVEMENT
      ------------------------------ */}
      <section className="vm-section">
        <div className="vm-card vm-card--vision">
          <div className="vm-card__inner">
            <div className="vm-icon"><HiOutlineShieldCheck /></div>
            <div className="vm-card__content">
              <h4 className="vm-title">3,000+ cars inspected in a year</h4>
              <p>Helped 3,000+ buyers avoid risky deals and drive home safe cars.</p>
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
            <span className="why-icon">📞</span>
            <h4>FREE ONE-TO-ONE DISCUSSION</h4>
            <p>Got doubts after reading your e-mailed inspection report? Hop on a free one-to-one call with a senior
inspection specialist to get clear answers before you decide.</p>
          </div>

          <div className="why-box why-box--amber">
            <span className="why-icon">⚡</span>
            <h4>60-MINUTE DEEP DIVE</h4>
            <p>A complete, high-precision evaluation using professional-grade diagnostic equipment to uncover
every hidden detail.</p>
          </div>

          <div className="why-box why-box--green">
            <span className="why-icon">📋</span>
            <h4>DETAILED PDF E-MAILED IN 1 HOUR</h4>
            <p>
              Receive a comprehensive PDF featuring photos, a 200+ point checklist, a full OBD scan report, and
expert findings, e-mailed to you within 1 hour.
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
          READY TO INSPECT CTA
      ------------------------------ */}
      <Footer>
      <section className="cta-banner">
        <h2>Ready to Inspect Your Car?</h2>
        <p>
          Book your comprehensive car inspection today and drive with confidence.
        </p>
        <InspectionBookingButton buttonRef={bannerBookingRef} />
      </section>
      </Footer>

    </div>
  );
}
