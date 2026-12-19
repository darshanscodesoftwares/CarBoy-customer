import "./UCI.css";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import { useBookingSelection } from "../contexts/BookingSelectionContext";
import { FaArrowLeft, FaFilePdf, FaDownload } from "react-icons/fa";

import heroImg from "../assets/uci-garage-inspection.png";
import img1 from "../assets/uci-engine-inspection.webp";
import img2 from "../assets/uci-buyer-report.webp";

export default function UCI() {
  const openBooking = useBookingSelection();
  const sampleReportUrl = "/sample-reports/uci-sample-report.pdf";

  return (
    <>
      <Seo
        title="Used Car Inspection (UCI) in Coimbatore & Chennai — 200+ Point Check | Mycarboy"
        description="Used car inspection service in Coimbatore and Chennai. 200+ checkpoints, OBD scan, accident detection, and background verification before you buy a pre-owned car."
        keywords="used car inspection service coimbatore, car inspection coimbatore, car inspection services coimbatore, car inspection chennai, usedcar inspection service in chennai, used car inspection service in chennai, best car inspection service in chennai, used cars, used car dealers tamilnadu, car evaluation service, Used Car Inspection (UCI) Tiruppur, Pre Purchase Car Inspection Tiruppur, Second Hand Car Inspection Tiruppur, Used Car Expert Tiruppur, Car Inspection Service Tiruppur, Car Buying Consultant Tiruppur, Car Verification Tiruppur, best car inspection service in Tiruppur, Independent Car Inspection Tiruppur, Used Car Inspection (UCI) Madurai, Pre Purchase Car Inspection Madurai, Second Hand Car Inspection Madurai, Used Car Expert Madurai, Car Inspection Service Madurai, Car Buying Consultant Madurai, Car Verification Madurai, Independent Car Inspection Madurai, vehicle inspection"
        path="/services/uci"
      />
      {/* ===== HERO SECTION ===== */}
      <section className="uci-hero">
        <img src={heroImg} className="uci-hero-img" alt="Used Car Inspection (UCI)" />

        <div className="uci-hero-content">
          <button className="uci-back-btn" onClick={() => window.history.back()}>
            <FaArrowLeft /> Back
          </button>

          <h1 className="uci-title">Used Car Inspection (UCI)</h1>
          <p className="uci-subtitle">
            Comprehensive 200+ point inspection for pre-owned vehicles
          </p>

          <button
            className="uci-book-btn"
            onClick={() => openBooking("UCI")}
          >
            Book Inspection Now →
          </button>

        </div>
      </section>

      {/* ===== MAIN CONTENT ===== */}
      <section className="uci-body">

        {/* LEFT: Inspection details */}
        <div className="uci-left">
          <h2 className="uci-heading">USED CAR INSPECTION</h2>

          <h3 className="uci-small-head">Exterior</h3>
          <ul className="uci-list">
            <li>Accidental Checks</li>
            <li>Repaint Checks</li>
            <li>Rust Formation Checks</li>
            <li>Under Chassis Checks</li>
            <li>Flood Checks</li>
            <li>Chassis condition checks</li>
          </ul>

          <h3 className="uci-small-head">Interior</h3>
          <ul className="uci-list">
            <li>All features &amp; Electricals</li>
            <li>Ac system</li>
            <li>Audio system</li>
            <li>Seats &amp; Upholstery</li>
            <li>Power windows &amp; Mirrors</li>
          </ul>

          <h3 className="uci-small-head">OBD/ECM Scanning</h3>
          <ul className="uci-list">
            <li>ECM, BCM, ABS, Airbag error detection</li>
            <li>Hidden system faults</li>
            <li>Scam detection</li>
          </ul>

          <h3 className="uci-small-head">Test Drive</h3>
          <ul className="uci-list">
            <li>Clutch, Brake &amp; Acceleration</li>
            <li>Engine, Gearbox &amp; Turbo performance</li>
            <li>Abnormal noise checking</li>
            <li>Suspension, Steering &amp; Stability health</li>
          </ul>

          <h3 className="uci-small-head">Background Verification</h3>
          <ul className="uci-list">
            <li>Challan / Fine Verification</li>
            <li>Blacklist Verification</li>
          </ul>
        </div>

        {/* RIGHT: Summary card + images */}
        <div className="uci-right">
          <div className="uci-card">
            <h4>Service Duration:</h4>
            <p><strong>2 hours</strong> (1 hour for inspection + 1 hour for report generation)</p>

            <h4>Report Delivery:</h4>
            <p>Sent to your e-mail within <strong>1 hour</strong> after the inspection is completed.</p>

            <h4>Location:</h4>
            <p>Chennai, Coimbatore & Tiruppur</p>

            <button
              className="uci-book-btn"
              onClick={() => openBooking("UCI")}
            >
              Book Inspection Now →
            </button>
          </div>

          <img src={img1} alt="Used Car Inspection (UCI)" className="uci-side-img" />
          <img src={img2} alt="Used Car Inspection (UCI)" className="uci-side-img" />
        </div>
      </section>

      {/* ===== SAMPLE REPORT ===== */}
      <section className="uci-sample-report">
        <div className="uci-sample-report__content">
          <span className="uci-sample-report__eyebrow">Sample Report</span>
          <h2>Preview a real Used Car Inspection (UCI) report before booking</h2>
          <p>
            Download the sample PDF to see the report layout, inspection
            categories, and the kind of notes customers receive after the check.
          </p>
        </div>

        <a
          className="uci-sample-report__link"
          href={sampleReportUrl}
          download="MYCARBOY-Used-Car-Inspection-Sample-Report.pdf"
        >
          <FaFilePdf size={18} />
          <span>Download Sample PDF</span>
          <FaDownload size={16} />
        </a>
      </section>

      {/* ===== LOCATIONS (SEO) ===== */}
      <section
        aria-label="Service areas"
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "20px 16px",
          borderTop: "1px solid #eee",
          fontSize: "12px",
          lineHeight: 1.6,
          color: "#888",
        }}
      >
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "#777", margin: "0 0 8px" }}>
          Used Car Inspection (UCI) in Coimbatore &amp; Chennai
        </h3>
        <p style={{ margin: "0 0 8px" }}>
          Mycarboy's used car inspection service in Coimbatore and Chennai uses OBD scanners, paint-thickness gauges, and a 200+ point checklist to expose what a test drive cannot. Buying privately or from a used car dealer in Tamil Nadu? A clean exterior often hides accident history, frame damage, flood damage, or odometer tampering — our car inspection services in Coimbatore and Chennai catch them before you pay.
        </p>
        <p style={{ margin: 0 }}>
          Looking for car inspection in Coimbatore — Saravanampatti, Peelamedu, Avinashi Road, RS Puram, Vadavalli — or the best car inspection service in Chennai across T. Nagar, Anna Nagar, Velachery, OMR, ECR, Tambaram, Porur, or Adyar? Our certified inspector meets you at the seller's location anywhere in either city.
        </p>
      </section>

      {/* ===== FAQ SECTION ===== */}
      <section className="uci-faq">
        <h2>Frequently Asked Questions</h2>

        <details>
          <summary>What exactly is a Used Car Inspection (UCI)?</summary>
          <p>It is a comprehensive physical and digital evaluation of a pre-owned vehicle to identify hidden mechanical, structural, or electrical issues before a purchase.</p>
        </details>

        <details>
          <summary>Does the inspection cover the car's engine health?</summary>
          <p>Yes. It includes a deep dive into the engine's performance, looking for oil leaks, unusual vibrations, coolant contamination, and scanning the ECU for fault codes.</p>
        </details>

        <details>
          <summary>Can an inspection detect if a car was in a major accident?</summary>
          <p>Absolutely. Experts use paint thickness gauges and structural checks to find evidence of repainting, apron damage, or chassis realignment that sellers might hide.</p>
        </details>

        <details>
          <summary>Is a test drive included in the inspection?</summary>
          <p>Yes, a professional test drive is vital to assess the suspension, braking efficiency, transmission shifts, and wheel alignment under real-world conditions.</p>
        </details>

        <details>
          <summary>How long does the inspection process take?</summary>
          <p>A standard thorough inspection typically takes between 60 to 90 minutes depending on the vehicle's condition and complexity.</p>
        </details>

        <details>
          <summary>Will I get a digital report after the inspection?</summary>
          <p>Yes. You will receive a detailed digital health report featuring photographs, diagnostic results, and a summary of all identified "red flags."</p>
        </details>

        <details>
          <summary>Can you detect odometer tampering?</summary>
          <p>While difficult to prove 100%, we look for "wear-and-tear" inconsistencies — such as worn steering wheels or pedals that don't match low mileage — to flag potential tampering. Our suggested way to find tampering is to verify the Service History.</p>
        </details>

        <details>
          <summary>Do you check the car's electronics?</summary>
          <p>Every electrical component, from the infotainment system and speakers to the power windows and air conditioning, is tested for functionality.</p>
        </details>

        <details>
          <summary>Is the car checked for flood damage?</summary>
          <p>Yes. We look for specific signs like silt in hidden crevices, rusted seat rails, or persistent musty odors that indicate the car has been submerged.</p>
        </details>

        <details>
          <summary>Do I need to be present during the inspection?</summary>
          <p>It is not mandatory. We can conduct the inspection at the seller's location and send the report directly to you, making it ideal for out-of-station buyers.</p>
        </details>
      </section>

      <Footer />
    </>
  );
}
