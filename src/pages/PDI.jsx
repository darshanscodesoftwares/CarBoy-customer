import "./PDI.css";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import { useBookingSelection } from "../contexts/BookingSelectionContext";
import { FaArrowLeft, FaFilePdf, FaDownload } from "react-icons/fa";

import heroImg from "../assets/pdi-showroom-inspection.png";
import img1 from "../assets/pdi-family-inspection.webp";
import img2 from "../assets/pdi-family-handshake.webp";

export default function PDI() {
  const openBooking = useBookingSelection();
  const sampleReportUrl = "/sample-reports/pdi-sample-report.pdf";

  return (
    <>
      <Seo
        title="Pre-Delivery Inspection (PDI) in Coimbatore & Chennai | Mycarboy"
        description="Pre-Delivery Inspection (PDI) in Coimbatore and Chennai. 150+ checkpoint new car pre-delivery inspection covering engine, exterior, electrical, and cosmetic — before you take delivery."
        keywords="car pdi coimbatore, car pdi service in coimbatore, new car pdi service coimbatore, third party pdi inspection in coimbatore, car pdi service near me, new car pdi service near me, car pdi in chennai, new car pdi service in chennai, third party pdi inspection in chennai, best car inspection service in chennai, New Car PDI Tiruppur, Pre Delivery Inspection Tiruppur, New Car PDI Madurai, Pre Delivery Inspection Madurai, vehicle inspection"
        path="/services/pdi"
      />
      {/* ===== HERO SECTION ===== */}
      <section className="pdi-hero">
        <img src={heroImg} className="pdi-hero-img" alt="Pre-Delivery Inspection (PDI)" />

        <div className="pdi-hero-content">
          <button className="pdi-back-btn" onClick={() => window.history.back()}>
            <FaArrowLeft /> Back
          </button>

          <h1 className="pdi-title">Pre-Delivery Inspection (PDI)</h1>
          <p className="pdi-subtitle">
            Ensure your brand-new car is delivered in perfect condition with our 150+ checkpoint inspection.
          </p>

          <button
            className="pdi-book-btn"
            onClick={() => openBooking("PDI")}
          >
            Book Inspection Now →
          </button>

        </div>
      </section>

      {/* -------------------- MAIN CONTENT -------------------- */}
      <section className="pdi-content">

        {/* LEFT: TEXT DETAILS */}
        <div className="pdi-left">
          <h2>PRE-DELIVERY INSPECTION</h2>
          <p className="pdi-sub">
            Never accept a new car blindly — small issues can cost big money later.
          </p>

          <p className="pdi-desc">
            We offer a comprehensive on-site new car pre-delivery inspection with over 150+ checkpoints to
            ensure your new vehicle is delivered in perfect mechanical, electrical,
            and cosmetic condition.
          </p>

          <h3>1. Exterior & Interior Inspection</h3>
          <ul>
            <li>Body panels, paint quality & dents</li>
            <li>Glass, lights, wipers & mirrors</li>
            <li>Seats, dashboard, trims & finishing</li>
            <li>Functionality of all interior components</li>
          </ul>

          <h3>2. Engine & Mechanical Check</h3>
          <ul>
            <li>Engine bay condition & fluid levels</li>
            <li>Belts, hoses & leak detection</li>
            <li>Battery health & wiring</li>
            <li>Suspension & underbody inspection</li>
          </ul>

          <h3>3. Electrical & Electronics</h3>
          <ul>
            <li>Infotainment system & sensors</li>
            <li>AC cooling efficiency</li>
            <li>Power windows, buttons, and switches</li>
            <li>All dashboard warnings & indicators</li>
          </ul>

          {/* <h3>4. OBD Diagnostic Scan</h3>
          <ul>
            <li>ECM, BCM, ABS, Airbag error detection</li>
            <li>Live data monitoring</li>
            <li>Hidden system faults</li>
          </ul> */}
        </div>

        {/* RIGHT: SERVICE DETAILS CARD */}
        <div className="pdi-right">
          <div className="pdi-card">
            <h4>Service Duration:</h4>
            <p><strong>2 hours</strong> (1 hour for inspection + 1 hour for report generation)</p>

            <h4>Report Delivery:</h4>
            <p>Sent to your e-mail within <strong>1 hour</strong> after the inspection is completed.</p>

            <h4>Location:</h4>
            <p>Chennai, Coimbatore & Tiruppur</p>

            <button
              className="pdi-book-btn"
              onClick={() => openBooking("PDI")}
            >
              Book Inspection Now →
            </button>
          </div>

          <img src={img1} alt="Pre-Delivery Inspection (PDI)" className="pdi-side-img" />
          <img src={img2} alt="Pre-Delivery Inspection (PDI)" className="pdi-side-img" />
        </div>
      </section>

      {/* -------------------- SAMPLE REPORT -------------------- */}
      <section className="pdi-sample-report">
        <div className="pdi-sample-report__content">
          <span className="pdi-sample-report__eyebrow">Sample Report</span>
          <h2>See what a completed Pre-Delivery Inspection (PDI) report looks like</h2>
          <p>
            Download the sample PDF to preview the inspection format, checklist
            details, and how we present findings to customers.
          </p>
        </div>

        <a
          className="pdi-sample-report__link"
          href={sampleReportUrl}
          download="MYCARBOY-New-Car-Pre-Delivery-Inspection-Sample-Report.pdf"
        >
          <FaFilePdf size={18} />
          <span>Download Sample PDF</span>
          <FaDownload size={16} />
        </a>
      </section>

      {/* -------------------- LOCATIONS (SEO) -------------------- */}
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
          Pre-Delivery Inspection (PDI) in Coimbatore &amp; Chennai
        </h3>
        <p style={{ margin: "0 0 8px" }}>
          Mycarboy offers a third-party new car pre-delivery inspection service in Coimbatore and Chennai for every major brand and dealership. Whether you need a new car pre-delivery inspection service in Coimbatore — Saravanampatti, Peelamedu, Avinashi Road, Trichy Road, RS Puram — or a new car pre-delivery inspection in Chennai across T. Nagar, Anna Nagar, Velachery, OMR, Tambaram, Porur, or Adyar, our certified inspector arrives at the dealer's inspection bay before you sign for delivery.
        </p>
        <p style={{ margin: 0 }}>
          Searching for a new car pre-delivery inspection service near me, the best car inspection service in Chennai, or a third-party new car pre-delivery inspection in Coimbatore? Mycarboy is independent — we work for the buyer, not the dealer — so every defect, transit damage, or missed feature gets caught when the dealer can still fix it.
        </p>
      </section>

      {/* -------------------- FAQ SECTION -------------------- */}
      <section className="pdi-faq">
        <h2>Frequently Asked Questions</h2>

        <details>
          <summary>Why do I need a Pre-Delivery Inspection (PDI)?</summary>
          <p>New cars can suffer from transit damage, manufacturing defects, or paint touch-ups at the dealership. A new car pre-delivery inspection ensures you aren't paying full price for a "repaired" car.</p>
        </details>

        <details>
          <summary>When is the best time to perform a Pre-Delivery Inspection (PDI)?</summary>
          <p>The ideal time is after the vehicle has been assigned to you (once you have the VIN/Chassis number) but before you sign the registration documents.</p>
        </details>

        <details>
          <summary>What happens if the Pre-Delivery Inspection (PDI) reveals a defect?</summary>
          <p>You have the right to ask the dealer to rectify the issue, or in cases of major structural or paint defects, you can request a different vehicle allocation.</p>
        </details>

        <details>
          <summary>Does the Pre-Delivery Inspection (PDI) check the manufacturing date?</summary>
          <p>Yes. We verify the VIN to ensure the car is a fresh unit and hasn't been sitting in a stockyard for several months or a year.</p>
        </details>

        <details>
          <summary>Are the car's fluids checked during a Pre-Delivery Inspection (PDI)?</summary>
          <p>Yes. We verify that all fluid levels (engine oil, coolant, brake fluid, washers) are at the factory-recommended levels.</p>
        </details>

        <details>
          <summary>Do you check for "dealer-level" paint repairs?</summary>
          <p>Yes. We use high-precision tools to ensure the factory paint is consistent across all panels, catching any accidental damage fixed by the dealer.</p>
        </details>

        <details>
          <summary>Is the interior plastic/upholstery inspected?</summary>
          <p>We check for stains, tears, or scratches in the cabin that may have occurred during transit or while the car was on display.</p>
        </details>

        <details>
          <summary>Are the tires and spare wheel checked?</summary>
          <p>We verify the tire manufacturing dates to ensure they match the car's age and check the spare wheel and toolkit for completeness.</p>
        </details>

        <details>
          <summary>Does the Pre-Delivery Inspection (PDI) include an electronics test?</summary>
          <p>Yes. We ensure that the battery health is optimal and that all sensors (parking sensors, cameras, etc.) are calibrated and working. We don't do OBD scan &amp; Road Test for new cars due to dealer restrictions.</p>
        </details>
      </section>

      <Footer />
    </>
  );
}
