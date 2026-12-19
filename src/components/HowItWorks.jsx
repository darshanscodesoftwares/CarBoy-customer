import { motion as Motion, useReducedMotion } from "motion/react";
import "./HowItWorks.css";

const steps = [
  { title: "Book Online", description: "Confirm your slot.", artPosition: "4.611%" },
  { title: "30-Minute Alert", description: "Executive calls before arrival.", artPosition: "27.305%" },
  { title: "On-Time Check", description: "Inspection at your slot.", artPosition: "50%" },
  { title: "Report in 1 Hour", description: "PDF e-mailed to you.", artPosition: "72.695%" },
  { title: "Free One-to-One Call", description: "Discuss your report with a senior expert.", artPosition: "95.389%" },
];

export default function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="inspection-process" aria-labelledby="inspection-process-title">
      <div className="inspection-process__inner">
        <h2 id="inspection-process-title">How It <span>Works</span></h2>
        <p className="inspection-process__intro">
          A simple, transparent process to get your car checked, reported, and explained.
        </p>

        <ol className="inspection-process__steps">
          {steps.map((step, index) => (
            <Motion.li
              key={step.title}
              className={`inspection-process__step${index === 4 ? " inspection-process__step--optional" : ""}`}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inspection-process__node" aria-hidden="true" />
              <div className="inspection-process__card">
                <div
                  className="inspection-process__art"
                  style={{ "--art-position": step.artPosition }}
                  aria-hidden="true"
                />
                <div className="inspection-process__copy">
                  <span className="inspection-process__number">{index === 4 ? "Still have a doubt?" : `Step ${index + 1}`}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
            </Motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
