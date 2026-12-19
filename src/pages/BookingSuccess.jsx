import { useSearchParams } from "react-router-dom";
import "./BookingSuccess.css";

const CONTENT = {
  VSH: {
    icon: "📄",
    title: "Report Request Submitted!",
    subtitle: "We've received your vehicle details.",
    description: "Our team will verify and compile your service history report. You'll receive it via email within 4–12 hours.",
  },
  default: {
    icon: "✅",
    title: "Booking Submitted Successfully",
    subtitle: null,
    description: "Your inspection slot has been reserved. Our inspection executive will call you 30 minutes before your scheduled slot time.",
  },
};

export default function BookingSuccess() {
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get("requestId");
  const serviceType = searchParams.get("type");

  const content = CONTENT[serviceType] || CONTENT.default;

  return (
    <div className="booking-success">
      <div className="booking-success__card">
        <div className="booking-success__icon">{content.icon}</div>
        <h1>{content.title}</h1>
        {content.subtitle && <p className="booking-success__subtitle">{content.subtitle}</p>}
        <p className="booking-success__request-id">
          Request ID: <strong>{requestId || "Pending"}</strong>
        </p>
        <p className="booking-success__desc">{content.description}</p>
      </div>
    </div>
  );
}
