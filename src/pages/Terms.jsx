import "./Terms.css";

export default function Terms() {
  return (
    <div className="terms-page">
      <div className="terms-container">
        <button className="terms-back" onClick={() => window.history.back()}>
          ← Back
        </button>
        <h1>Terms and Conditions</h1>
        <p className="terms-subtitle">
          For Used Car Inspection (UCI) and Pre-Delivery Inspection (PDI) services
        </p>

        <section>
          <h2>1. Booking and Payment</h2>

          <h3>1.1 Confirming Your Booking</h3>
          <p>
            Your booking is confirmed, and a service contract is created, once your payment is
            successfully processed and you receive a confirmation notice from us.
          </p>

          <h3>1.2 Payment Options</h3>
          <p>We offer two convenient ways to pay the Service Fee:</p>
          <ul>
            <li>
              <strong>Full Payment Upfront:</strong> The entire Service Fee is paid when you book
              the service.
            </li>
            <li>
              <strong>Partial Payment (50/50):</strong> You pay 50% of the Service Fee upfront to
              secure the booking slot. The remaining 50% is due immediately after the Inspection is
              finished and before we release your final Report.
            </li>
          </ul>

          <h3>1.3 Price Adjustments</h3>
          <p>
            The price displayed at the time of your booking is final for that service. If the
            Vehicle is located outside our standard service areas, we will discuss and agree upon
            any extra travel charges with you before confirming the booking.
          </p>
        </section>

        <section>
          <h2>2. Changes, Cancellations, and Refunds</h2>

          <h3>2.1 Cancellation and Rescheduling Policy</h3>
          <p>
            We try to be flexible, but our technicians need time to plan. This policy applies
            equally to both cancellations and rescheduling requests:
          </p>
          <ul>
            <li>
              <strong>More than 4 Hours Notice:</strong> If you notify us more than 4 hours before
              the scheduled Inspection time, you will receive a 100% refund of any amount paid, and
              no charge will be applied.
            </li>
            <li>
              <strong>Within 4 Hours Notice:</strong> If you cancel or reschedule within 4 hours of
              the scheduled time, a charge equivalent to 50% of the total Service Fee will apply to
              cover the dedicated slot and travel preparation. We will refund you the balance (if
              you paid in full) or retain the 50% deposit (if you paid partially).
            </li>
            <li>
              <strong>After Arrival:</strong> If the Service is cancelled after our technician has
              arrived at the inspection location, the booking is considered completed, and no refund
              will be issued.
            </li>
          </ul>

          <h3>2.2 Failed Inspection (No Access)</h3>
          <p>
            If our technician cannot access the Vehicle at the agreed time and location (e.g., keys
            unavailable, seller refuses access, vehicle moved), and you are unable to resolve the
            access issue immediately, the booking is considered final, and no refund will be issued.
          </p>

          <h3>2.3 Inspection Failure Due to Our Fault</h3>
          <p>
            If we are unable to perform the Inspection due to our own internal failure (e.g.,
            unavoidable operational issue or system error), you will receive a 100% refund of any
            amount paid.
          </p>
        </section>

        <section>
          <h2>3. Your Responsibilities</h2>
          <p>You agree that:</p>
          <ul>
            <li>You have permission to request the Inspection from the Vehicle owner.</li>
            <li>
              You will ensure the Vehicle is in a safe, legal, and accessible location for the
              Inspection and road test.
            </li>
            <li>
              All information you provide about the Vehicle (like the make, model, and location) is
              accurate.
            </li>
            <li>
              You understand that we are independent and act solely on your instructions, not on
              behalf of any seller or dealer.
            </li>
          </ul>
        </section>

        <section>
          <h2>4. Your Inspection Report</h2>

          <h3>4.1 Purpose</h3>
          <p>
            The Report is a confidential record of our technician's findings made on the date and
            time of the Inspection, created for your personal guidance only.
          </p>

          <h3>4.2 How to Use the Report</h3>
          <p>
            This Report is a snapshot of the vehicle's condition and is for your information only.
            It is not recommended for use as a final instruction for repair work. If defects or
            issues are mentioned, please consult a licensed mechanic or repair professional about
            those specific points before proceeding with any maintenance or repairs.
          </p>
        </section>

        <section>
          <h2>5. Contact Us</h2>
          <p>
            If you have any questions about these Terms or your booking, please reach out:{" "}
            <a href="tel:9384820218">9384820218</a>
          </p>
        </section>
      </div>

      <footer className="footer">
        &copy; {new Date().getFullYear()} MYCARBOY — All Rights Reserved.
      </footer>
    </div>
  );
}
