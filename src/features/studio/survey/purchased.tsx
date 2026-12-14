import { ChevronDown } from "lucide-react";
import { picnic } from "./sample";
import { headings, usePurchasedForm } from "./use-purchased-form";
import "./purchased.css";

export function PurchasedForm({ onReturn }: { onReturn: () => void }) {
  const {
    step,
    menu,
    heading,
    go,
    error,
    choices,
    review,
    toggleActions,
    toggleQuestions,
    question,
  } = usePurchasedForm();
  const { title, setTitle, format, setFormat, options, addOption, loadSample } = question;
  return (
    <div className="purchased">
      <div className="purchased-header">Survey administration</div>
      <div className="purchased-body">
        <div className="purchased-top">
          <h4 tabIndex={-1} ref={heading}>
            {headings[step]}
          </h4>
          {step === "overview" && (
            <>
              <button type="button" aria-expanded={menu !== "closed"} onClick={toggleActions}>
                Actions <ChevronDown aria-hidden size={14} />
              </button>
              {menu !== "closed" && (
                <div className="purchased-menu">
                  <button
                    type="button"
                    aria-expanded={menu === "questions"}
                    onClick={toggleQuestions}
                  >
                    Manage questions <ChevronDown aria-hidden size={14} />
                  </button>
                  {menu === "questions" && (
                    <button type="button" onClick={() => go("type")}>
                      Add question…
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        {step === "overview" && (
          <>
            <h5>Survey settings</h5>
            <dl>
              <dt>Status</dt>
              <dd>Draft</dd>
              <dt>Audience</dt>
              <dd>Team members</dd>
              <dt>Responses</dt>
              <dd>One per person</dd>
            </dl>
            <h5>Questions</h5>
            <p>Which day works?</p>
          </>
        )}
        {step === "type" && (
          <>
            <h5>Question settings</h5>
            <label>
              Answer format
              <select value={format} onChange={(e) => setFormat(e.currentTarget.value)}>
                <option>Single choice</option>
                <option>Multiple choice</option>
              </select>
            </label>
            <div className="purchased-actions">
              <button type="button" onClick={() => go("overview")}>
                Back
              </button>
              <button type="button" onClick={() => go("edit")}>
                Continue
              </button>
            </div>
          </>
        )}
        {step === "edit" && (
          <>
            <h5>
              {format}
              <button type="button" onClick={loadSample}>
                Use sample text
              </button>
            </h5>
            <label>
              Question
              <input
                maxLength={100}
                placeholder={picnic.question}
                value={title}
                onChange={(e) => setTitle(e.currentTarget.value)}
              />
            </label>
            {options.map((option, index) => (
              <label key={index}>
                Option {index + 1}
                <input
                  maxLength={160}
                  value={option}
                  ref={(node) => question.bind(index, node)}
                  onChange={(e) => question.edit(index, e.currentTarget.value)}
                  placeholder={picnic.options[index] ?? "New option"}
                />
              </label>
            ))}
            <button type="button" onClick={addOption}>
              Add option
            </button>
            {error && <p role="alert">{error}</p>}
            <div className="purchased-actions">
              <button type="button" onClick={() => go("type")}>
                Back
              </button>
              <button type="button" onClick={review}>
                Review question
              </button>
            </div>
          </>
        )}
        {(step === "review" || step === "done") && (
          <>
            <h5>{format}</h5>
            <p>
              <strong>{title}</strong>
            </p>
            <ul>
              {choices.map((choice, index) => (
                <li key={index}>{choice}</li>
              ))}
            </ul>
            <div className="purchased-actions">
              <button type="button" onClick={() => go("edit")}>
                {step === "review" ? "Back" : "Edit"}
              </button>
              {step === "review" ? (
                <button type="button" onClick={() => go("done")}>
                  Confirm and add
                </button>
              ) : (
                <button type="button" onClick={onReturn}>
                  Try the block editor
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
