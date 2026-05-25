import TiltedCard from "../animation/TiltedCard";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import "./Services.css";

// import img1 from "../assets/4309.jpg";
import img2 from "../assets/20980.jpg";
// import img3 from "../assets/6496.jpg";
import img4 from "../assets/1309.jpg";
import img5 from "../assets/16351.jpg";
// import img6 from "../assets/21186.jpg";
// import img7 from "../assets/Forbrand-NewCar.jpeg";
// import img8 from "../assets/ForPre-OwnedUsed-Ca.jpeg";
const img7 = "/PDI.png";
const img8 = "/UCI.png";
import img9 from "../assets/ServiceHistory.jpeg";

export default function Services() {
  return (
    <>
      <Seo
        title="Car Inspection Services | Mycarboy"
        description="PDI, UCI, and Vehicle Service History — all the car inspection services Mycarboy offers across Coimbatore and Chennai."
        keywords="car inspection services, vehicle inspection, car evaluation service, car inspection coimbatore, car inspection chennai"
        path="/services"
      />
      <section className="services1">
        <h3 className="services-title1">Our Services</h3>

        <div className="service-grid1">
          <div className="service-card1">
            <TiltedCard
              imageSrc={img7}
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
            <h4>Pre-Delivery Inspection (PDI)</h4>
            <p>
              Is your brand-new car actually brand-new? Let's confirm the truth
              together with a professional factory-standard check.
            </p>
            <button
              className="service-readmore"
              onClick={() => (window.location.href = "/services/pdi")}
            >
              view details →
            </button>
          </div>

          <div className="service-card1">
            <TiltedCard
              imageSrc={img8}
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
            <h4>Used-Car Inspection (UCI)</h4>
            <p>
              Know the Car's Condition Before You Pay. Get a 360° deep-dive
              inspection to avoid costly post-purchase surprises and hidden
              repairs.
            </p>
            <button
              className="service-readmore"
              onClick={() => (window.location.href = "/services/uci")}
            >
              view details →
            </button>
          </div>

          <div className="service-card1">
            <TiltedCard
              imageSrc={img9}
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
            <h4>Vehicle Service History (VSH)</h4>
            <p>
              The Record Gives confidence. Uncover the car's true past with a
              verified history of maintenance, mileage, Odometer tampering and
              official service records
            </p>
            <button
              className="service-readmore"
              onClick={() => (window.location.href = "/services/vsh")}
            >
              view details →
            </button>
          </div>

          <div className="service-card1 service-card1--coming-soon">
            <TiltedCard
              imageSrc={img2}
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
            <h4>Buy Used Car (BUC)</h4>
            <p>Service coming soon...</p>
          </div>

          <div className="service-card1">
            <TiltedCard
              imageSrc={img5}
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
            <h4>Sell Your Car (SYC)</h4>
            <p>
              Ready to sell your car? Get a professional evaluation with transparent pricing. Our experts will assess your vehicle and provide you with a fair market offer.
            </p>
            <button
              className="service-readmore"
              onClick={() => (window.location.href = "/services/syc")}
            >
              view details →
            </button>
          </div>

          <div className="service-card1 service-card1--coming-soon">
            <TiltedCard
              imageSrc={img4}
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
            <h4>B2B Inspection (B2B)</h4>
            <p>Service coming soon...</p>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
