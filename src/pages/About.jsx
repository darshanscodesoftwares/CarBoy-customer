import "./About.css";
import Footer from "../components/Footer";
import Seo from "../components/Seo";

export default function About() {
  return (
    <div className="about-page">
      <Seo
        title="About Mycarboy — South India's Trusted Car Inspection Company"
        description="Mycarboy is South India's growing car certification company, helping buyers make confident decisions through transparent, expert inspections."
        keywords="Mycarboy, carboy, car inspection company, South India car certification"
        path="/about"
      />

      {/* ================= HERO SECTION ================= */}
      <section className="about-hero">
        <h1>About Us</h1>
        <p>South India's No.1 Growing Car Certification Company</p>
      </section>

      {/* ================= WHO WE ARE ================= */}
      <section className="about-section">
        <h3 className="about-section-label">Who We Are</h3>
        <h2 className="about-section-heading">Your Partner in Confident Car Buying</h2>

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
          in absolute transparency—providing you with an unbiased, expert perspective that de-risks
          your purchase and protects your investment.
        </p>

        <h3 className="about-sub-title">Expert Evaluations, Advanced Technology</h3>
        <p className="about-desc">
          With deep-rooted expertise in mechanical and automobile engineering, our team doesn't just
          "look" at a car; we make sure is it worth to buy it. We combine years of hands-on industry
          experience with state-of-the-art diagnostic tools, including advanced OBD scanners, to
          uncover what the naked eye might miss. From structural integrity and engine health to
          complex electrical systems, we leave no detail unchecked.
        </p>
      </section>

      {/* ================= CORE PROMISE ================= */}
      <section className="about-section">
        <h2 className="about-section-heading">Our Core Promise: The Triple Safeguard</h2>
        <p className="about-desc">
          We don't just inspect cars; we protect your future. Our process is designed to deliver
          three specific results for our every client:
        </p>

        <div className="about-card">
          <h3 className="about-card-title">Eliminate Risk</h3>
          <p className="about-desc">
            We identify hidden "deal-breakers" — like structural flood damage, engine &amp; gearbox
            flaws and accident history — before you sign the papers.
          </p>
        </div>

        <div className="about-card">
          <h3 className="about-card-title">Save Money</h3>
          <p className="about-desc">
            By uncovering hidden repairs and accurately valuing the vehicle, we prevent you from
            overpaying and save you from massive, unexpected garage bills later.
          </p>
        </div>

        <div className="about-card">
          <h3 className="about-card-title">Total Peace of Mind</h3>
          <p className="about-desc">
            Drive away knowing exactly what is under the hood. Our Inspection Expert-backed reports
            give you the confidence that your purchase is a safe investment for you and your family.
          </p>
        </div>
      </section>

      {/* ================= MARKETPLACE ================= */}
      <section className="about-section">
        <h2 className="about-section-heading">The mycarboy Expert-Led Marketplace</h2>
        <p className="about-desc">
          We are evolving into a secure Expert-Led Marketplace — a platform where buying and selling
          a car is no longer a gamble.
        </p>

        <div className="about-card">
          <h3 className="about-card-title">Independent Mediation</h3>
          <p className="about-desc">
            We act as a neutral, expert mediator to ensure every transaction is fair and every
            vehicle's condition is fully disclosed.
          </p>
        </div>

        <div className="about-card">
          <h3 className="about-card-title">Verified Quality</h3>
          <p className="about-desc">
            Every vehicle in our marketplace is held to our strict engineering standards, ensuring
            only the best cars make the cut.
          </p>
        </div>
      </section>

      {/* ================= ROAD AHEAD ================= */}
      <section className="about-section">
        <h2 className="about-section-heading">The Road Ahead: B2B Certification &amp; Beyond</h2>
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
