import "./MaintenancePage.css";

export default function MaintenancePage() {
  return (
    <main className="maintenance-page">
      <div className="maintenance-content">
        <p className="maintenance-brand">MY<span>CARBOY</span></p>
        <div className="maintenance-line" />
        <h1>Important Notice</h1>
        <p className="maintenance-message">
          Our website is temporarily unavailable due to a server issue.
        </p>
        <p className="maintenance-message">
          If you have already booked or wish to make a booking, please contact us
          directly at the number below.
        </p>
        <a className="maintenance-phone" href="tel:+917010682247">
          📞 Call: 7010682247
        </a>
        <p className="maintenance-hint">
          We apologise for the inconvenience and appreciate your understanding.
        </p>
      </div>
    </main>
  );
}
