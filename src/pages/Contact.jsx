import { useState } from "react";
import "./Contact.css";
import { FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";
import api from "../services/api";
import { sanitizePhone, isValidIndianPhone } from "../utils/phoneValidation";
import Footer from "../components/Footer";
import Seo from "../components/Seo";

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => {
    const val = field === "phone" ? sanitizePhone(e.target.value) : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!isValidIndianPhone(form.phone)) {
      setError("Enter a valid 10-digit Indian phone number.");
      return;
    }
    try {
      setLoading(true);
      await api.post("/api/customer/enquiry", {
        type: "CONTACT",
        name: form.name,
        phone: form.phone,
        address: form.email,
        message: form.message,
      });
      setSubmitted(true);
      setForm({ name: "", phone: "", email: "", message: "" });
    } catch (err) {
      setError("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <Seo
        title="Contact Mycarboy — Book a Car Inspection"
        description="Reach out to Mycarboy to book a car inspection in Coimbatore or Chennai. Phone, email, and online booking available."
        keywords="Mycarboy contact, book car inspection, car inspection coimbatore, car inspection chennai"
        path="/contact"
      />

      {/* ================= HERO / HEADER ================= */}
      <section className="contact-hero">
        <h1>Contact</h1>
        <p>Get in touch with us for any questions or enquiry</p>
      </section>

      {/* ================= MAIN LAYOUT ================= */}
      <section className="contact-container">

        {/* ---------- LEFT : CONTACT INFO ---------- */}
        <div className="contact-left">

          <div className="contact-box">
            <div className="contact-icon">
              <FaPhoneAlt />
            </div>
            <div>
              <h4>Contact Us</h4>
              <p>+91 93848-20218</p>
              <p><a href="mailto:operations@mycarboy.in">operations@mycarboy.in</a></p>
            </div>
          </div>

          <div className="contact-box">
            <div className="contact-icon">
              <FaMapMarkerAlt />
            </div>
            <div>
              <h4>Head Office</h4>
              <p>410, 4th Floor, Maruti Towers, Trichy Road, Coimbatore – 641018</p>
            </div>
          </div>

        </div>

        {/* ---------- RIGHT : CONTACT FORM ---------- */}
        <div className="contact-right">
          <h3>Send us a Message</h3>

          {submitted ? (
            <div className="contact-success">
              ✓ Thank you! We'll get back to you soon.
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <label>
                FULL NAME <span>*</span>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={handleChange("name")}
                />
              </label>

              <label>
                PHONE NUMBER <span>*</span>
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={handleChange("phone")}
                  maxLength={10}
                />
              </label>

              <label>
                EMAIL ID <span>*</span>
                <input
                  type="email"
                  placeholder="Email ID"
                  value={form.email}
                  onChange={handleChange("email")}
                />
              </label>

              <label>
                MESSAGE <span>*</span>
                <textarea
                  placeholder="How can we help you?"
                  value={form.message}
                  onChange={handleChange("message")}
                />
              </label>

              {error && <p className="contact-error">{error}</p>}

              <button className="contact-submit" disabled={loading}>
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
