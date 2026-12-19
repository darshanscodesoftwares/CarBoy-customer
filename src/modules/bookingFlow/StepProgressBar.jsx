import { FiCheck } from "react-icons/fi";

const STEPS = [
  { number: 1, label: "Car Details" },
  { number: 2, label: "Pricing" },
  { number: 3, label: "Location" },
  { number: 4, label: "Your Info" },
  { number: 5, label: "Date & Time" },
  { number: 6, label: "Payment" },
];

export default function StepProgressBar({ currentStep, onStepClick }) {
  return (
    <div className="booking-flow__progress">
      <div className="booking-flow__steps-container">
        {STEPS.map((step, index) => {
          const isCompleted = step.number < currentStep;
          const isActive = step.number === currentStep;
          const isDisabled = step.number > currentStep;

          return (
            <div key={step.number} className="booking-flow__step-wrapper">
              <button
                type="button"
                className={`booking-flow__step ${
                  isCompleted
                    ? "booking-flow__step--completed"
                    : isActive
                      ? "booking-flow__step--active"
                      : "booking-flow__step--disabled"
                }`}
                onClick={() => !isDisabled && onStepClick(step.number)}
                disabled={isDisabled}
                aria-label={`Step ${step.number}: ${step.label}`}
              >
                {isCompleted ? (
                  <FiCheck size={20} />
                ) : (
                  <span className="booking-flow__step-number">{step.number}</span>
                )}
              </button>

              <div className="booking-flow__step-label">{step.label}</div>

              {index < STEPS.length - 1 && (
                <div
                  className={`booking-flow__connector ${
                    isCompleted ? "booking-flow__connector--completed" : ""
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
