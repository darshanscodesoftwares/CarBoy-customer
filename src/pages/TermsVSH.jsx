import "./Terms.css";

export default function TermsVSH() {
  return (
    <div className="terms-page">
      <div className="terms-container">
        <button className="terms-back" onClick={() => window.history.back()}>
          ← Back
        </button>
        <h1>Terms and Conditions</h1>
        <p className="terms-subtitle">
          For Vehicle Service History (VSH) report service
        </p>

        <section>
          <h2>1. What We Give You</h2>
          <p>
            <strong>A list of records:</strong> We show you the maintenance and repair history
            (like oil changes, major repairs) we found from authorized service centers.
          </p>
          <p>
            <strong>It's historical:</strong> This report shows what happened in the past. It does
            not guarantee the car's condition today. Always get an inspection.
          </p>
        </section>

        <section>
          <h2>2. What We Can't Guarantee</h2>
          <ul>
            <li>
              <strong>Source Data:</strong> The information comes from third-party shops. If they
              made a mistake or missed a record, we can't fix that.
            </li>
            <li>
              <strong>Missing Data:</strong> If a car was serviced at a non-authorized, small
              garage, that history might be missing from our report.
            </li>
            <li>
              <strong>Your Decision:</strong> We are not responsible for any issues that arise after
              you buy the car, or for losses based on your decision.
            </li>
          </ul>
        </section>

        <section>
          <h2>3. Your Agreement</h2>
          <p>
            You agree to use this report as one helpful piece of information, alongside a physical
            inspection.
          </p>
          <p>
            If we make an error in compiling the data (e.g., wrong car number), our only
            responsibility is to fix the report or refund your fee.
          </p>
          <p>By reading this report, you agree to these simple rules.</p>
        </section>
      </div>

      <footer className="footer">
        &copy; {new Date().getFullYear()} MYCARBOY — All Rights Reserved.
      </footer>
    </div>
  );
}
