import { FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";
import scodeLogoImg from "../assets/scode_logo1.08c34b3ca986e78af1cd.png";
import "./Footer.css";

export default function Footer({ children }) {
  return (
    <footer className={`site-footer${children ? " site-footer--with-banner" : ""}`}>
      {children}
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <h3 className="site-footer__logo"><span className="logo-my">MY</span><span className="logo-carboy">CARBOY</span></h3>
          <p className="site-footer__tagline">Inspect.Analyse.Buy</p>
        </div>

        <div className="site-footer__contact">
          <div className="site-footer__contact-item">
            <FaPhoneAlt className="site-footer__icon" />
            <a href="tel:+919384820218">93848-20218</a>
          </div>
          <div className="site-footer__contact-item">
            <FaMapMarkerAlt className="site-footer__icon" />
            <span>Head Office: 410, 4th Floor, Maruti Towers, Trichy Road, Coimbatore – 641018</span>
          </div>
        </div>

        <div className="site-footer__social">
          <a href="https://www.instagram.com/mycarboy.in?igsh=cWkyNjhlMGVoMnQ1" target="_blank" rel="noopener noreferrer" className="site-footer__social-link" aria-label="Visit MYCARBOY on Instagram">
            <FaInstagram />
          </a>
          <a href="https://www.facebook.com/share/1K7Avc8TaP/" target="_blank" rel="noopener noreferrer" className="site-footer__social-link">
            <FaFacebookF />
          </a>
          <a href="https://youtube.com/@mycarboy_in?si=Kz9XoRI13lXIk_TZ" target="_blank" rel="noopener noreferrer" className="site-footer__social-link">
            <FaYoutube />
          </a>
          <a href="https://wa.me/919384820218" target="_blank" rel="noopener noreferrer" className="site-footer__social-link">
            <FaWhatsapp />
          </a>
        </div>
      </div>

      <div className="site-footer__bottom">
        <div className="site-footer__copyright">
          © {new Date().getFullYear()} MYCARBOY — All Rights Reserved.
        </div>
        <div className="site-footer__powered-by">
          <span>Powered by</span>
          <a href="https://www.scodesoft.com/" target="_blank" rel="noopener noreferrer" className="site-footer__powered-link">
            <img src={scodeLogoImg} alt="Scode Software Solutions" className="site-footer__powered-logo" />
            <span className="powered_by_comp-name">Scode Software Solutions</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
