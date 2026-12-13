import { picnic } from "./sample";
import "./preview.css";

export function SurveyPreview() {
  return (
    <div
      className="work-art survey-preview"
      role="img"
      aria-label="A question moves up with all its options"
    >
      <div className="survey-stack" aria-hidden>
        <div>Which day works?</div>
        <div>
          <div>
            {picnic.question}
            <div className="survey-options">
              {picnic.options.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          </div>
          <svg viewBox="0 0 48 54">
            <path
              d="M5 4 43 32 25 33 15 49Z"
              fill="#2655dd"
              stroke="#fff"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>Where should we meet?</div>
      </div>
    </div>
  );
}
