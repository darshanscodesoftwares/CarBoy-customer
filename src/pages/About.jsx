import "./About.css";
import aboutImg from "../assets/gemini-carboy.png";
import Footer from "../components/Footer";

export default function About() {
  return (
    <div className="about-page">

      {/* ================= HERO SECTION ================= */}
      <section className="about-hero">
        <h1>About Us</h1>
        <p>South India’s No.1 Growing Car Certification Company</p>
      </section>

      {/* ================= WHO WE ARE ================= */}
      <section className="about-container">
        <div className="about-left">
          <h3 className="about-section-title">Who We Are</h3>
          <h2 className="about-main-title">
            Your Partner in Confident Car Buying
          </h2>

          <p className="about-desc">
            At <strong>MYCARBOY</strong>, we believe that buying a car should be a journey defined by
            excitement, not uncertainty. As a premier automotive consultancy, we are dedicated to
            helping buyers make informed, data-driven decisions. Whether you are eyeing a pre-owned
            gem or taking delivery of a brand-new vehicle, our mission is to ensure you drive away
            with a car that meets the highest standards of safety, performance, and value.
          </p>

          <h3 className="about-sub-title">Driven by Trust and Transparency</h3>
          <p className="about-desc">
            The used car market can be a minefield of hidden histories and masked defects. We were
            founded to bridge the gap between "looking good" and "being good." Our approach is rooted
            in absolute transparency — providing you with an unbiased, expert perspective that de-risks
            your purchase and protects your investment.
          </p>

          <h3 className="about-sub-title">Expert Evaluations, Advanced Technology</h3>
          <p className="about-desc">
            With deep-rooted expertise in mechanical and automobile engineering, our team doesn’t just
            "look" at a car — we make sure it is worth buying. We combine years of hands-on industry
            experience with state-of-the-art diagnostic tools, including advanced OBD scanners, to
            uncover what the naked eye might miss. From structural integrity and engine health to
            complex electrical systems, we leave no detail unchecked.
          </p>
        </div>

        <div className="about-right">
          <img src={aboutImg} alt="MYCARBOY Team" className="about-image" />
        </div>
      </section>

      {/* ================= CORE PROMISE ================= */}
      <section className="about-section">
        <h2 className="about-sub-title">Our Core Promise: The Triple Safeguard</h2>
        <p className="about-desc">
          We don’t just inspect cars; we protect your future. Our process is designed to deliver
          three specific results for every client:
        </p>
        <p className="about-desc">
          <strong>Eliminate Risk:</strong> We identify hidden "deal-breakers" — like structural flood
          damage, engine &amp; gearbox flaws, and accident history — before you sign the papers.
        </p>
        <p className="about-desc">
          <strong>Save Money:</strong> By uncovering hidden repairs and accurately valuing the vehicle,
          we prevent you from overpaying and save you from massive, unexpected garage bills later.
        </p>
        <p className="about-desc">
          <strong>Total Peace of Mind:</strong> Drive away knowing exactly what is under the hood. Our
          expert-backed reports give you the confidence that your purchase is a safe investment for
          you and your family.
        </p>
      </section>

      {/* ================= MARKETPLACE ================= */}
      <section className="about-section">
        <h2 className="about-sub-title">The MYCARBOY Expert-Led Marketplace</h2>
        <p className="about-desc">
          We are evolving into a secure Expert-Led Marketplace — a platform where buying and selling
          a car is no longer a gamble. We act as a neutral, expert mediator to ensure every transaction
          is fair and every vehicle’s condition is fully disclosed. Every vehicle in our marketplace is
          held to our strict engineering standards, ensuring only the best cars make the cut.
        </p>
      </section>

      {/* ================= ROAD AHEAD ================= */}
      <section className="about-section">
        <h2 className="about-sub-title">The Road Ahead: B2B Certification &amp; Beyond</h2>
        <p className="about-desc">
          Our vision for transparency extends to the entire industry. We are expanding to provide
          Third-Party Certification for B2B sectors, including professional dealerships and corporate
          fleets. By auditing and certifying inventory at the source, we ensure high standards are
          met before a car even reaches the buyer.
        </p>
      </section>

      <Footer />
    </div>
  );
}