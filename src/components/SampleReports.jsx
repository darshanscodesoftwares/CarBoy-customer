import { FaFilePdf, FaArrowRight } from "react-icons/fa";
import "./SampleReports.css";

const reports = [
  {
    name: "Pre-Delivery Inspection (PDI)",
    url: "/sample-reports/pdi-sample-report.pdf",
  },
  {
    name: "Used Car Inspection (UCI)",
    url: "/sample-reports/uci-sample-report.pdf",
  },
];

export default function SampleReports() {
  return (
    <section className="sample-reports" aria-labelledby="sample-reports-title">
      <div className="sample-reports__inner">
        <h2 id="sample-reports-title">Sample Inspection Reports</h2>
        <p>See what your inspection report includes.</p>
        <div className="sample-reports__grid">
          {reports.map((report) => (
            <a
              key={report.url}
              className="sample-reports__card"
              href={report.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${report.name} sample report (PDF, opens in a new tab)`}
            >
              <span className="sample-reports__icon" aria-hidden="true"><FaFilePdf /></span>
              <span className="sample-reports__content">
                <strong>{report.name}</strong>
                <span>View sample report</span>
              </span>
              <FaArrowRight className="sample-reports__arrow" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
