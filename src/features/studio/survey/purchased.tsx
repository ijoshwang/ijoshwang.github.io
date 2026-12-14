import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown } from "lucide-react";
import { picnic } from "./sample";
import "./purchased.css";

type Step = "overview" | "type" | "edit" | "review" | "done";
const headings = {
  overview: picnic.title,
  type: "New question",
  edit: "Question details",
  review: "Confirm new question",
  done: "Question added",
};

function usePurchasedForm() {
  const [step, setStep] = useState<Step>("overview");
  const [menu, setMenu] = useState<"closed" | "actions" | "questions">("closed");
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState("Single choice");
  const [options, setOptions] = useState(["", ""]);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  const choices = options.filter((option) => option.trim());

  function go(next: Step) {
    flushSync(() => {
      setStep(next);
      setMenu("closed");
      setError("");
    });
    heading.current?.focus();
  }

  function addOption() {
    flushSync(() => setOptions([...options, ""]));
    fields.current[options.length]?.focus();
  }
  function loadSample() {
    setTitle(picnic.question);
    setOptions(picnic.options);
    setError("");
  }
  function review() {
    if (!title.trim() || choices.length < 2) setError("Enter a question and at least two options.");
    else go("review");
  }
  return {
    step,
    menu,
    heading,
    go,
    error,
    choices,
    review,
    toggleActions: () => setMenu(menu === "closed" ? "actions" : "closed"),
    toggleQuestions: () => setMenu(menu === "questions" ? "actions" : "questions"),
    question: {
      title,
      setTitle,
      format,
      setFormat,
      options,
      addOption,
      loadSample,
      bind(index: number, node: HTMLInputElement | null) {
        fields.current[index] = node;
      },
      edit(index: number, value: string) {
        setOptions(options.with(index, value));
      },
    },
  };
}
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
            <p>01 &nbsp; Which day works?</p>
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
