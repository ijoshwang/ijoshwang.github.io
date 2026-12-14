import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Plus, X } from "lucide-react";
import {
  pastedOptions,
  replaceOptions,
  answer,
  changeType,
  newQuestion,
  sampleQuestion,
} from "./question";

function plainKey(event: KeyboardEvent<HTMLInputElement>) {
  return (
    !event.nativeEvent.isComposing &&
    !event.shiftKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.ctrlKey
  );
}

interface BlockProps {
  number: number;
  sample: boolean;
  grip?: ReactNode;
  controls?: ReactNode;
  announce: (message: string) => void;
}

export function Block({ number, sample, grip, controls, announce }: BlockProps) {
  const [question, setQuestion] = useState(sample ? sampleQuestion : newQuestion);
  const name = useId();
  const label = `Question ${number}`;
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  const nextId = useRef(question.options.length);
  const { options } = question;

  function editOptions(index: number, remove: number, lines: string[]) {
    const result = replaceOptions(question, index, remove, lines, nextId.current);
    if (!result) return announce("The question is full");
    nextId.current = result.nextId;
    flushSync(() => setQuestion(result.question));
    fields.current[result.focus]?.focus();
    announce(result.message);
  }

  return (
    <>
      <div className="sv-title">
        {grip}
        <input
          aria-label={`${label} title`}
          value={question.title}
          maxLength={100}
          placeholder="New question"
          onChange={(event) => setQuestion({ ...question, title: event.currentTarget.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter" && plainKey(event)) {
              event.preventDefault();
              fields.current[0]?.focus();
            }
          }}
        />
      </div>
      <div className="sv-segment" role="group" aria-label="Question type">
        <button
          type="button"
          aria-pressed={question.type === "checkbox"}
          onClick={() => setQuestion(changeType(question, "checkbox"))}
        >
          Multiple choice
        </button>
        <button
          type="button"
          aria-pressed={question.type === "radio"}
          onClick={() => setQuestion(changeType(question, "radio"))}
        >
          Single choice
        </button>
      </div>
      {options.map((option, index) => (
        <div key={option.id} className="sv-line">
          <label>
            <input
              key={question.type}
              type={question.type}
              name={name}
              checked={question.selected.includes(option.id)}
              aria-label={option.label.trim() || `Option ${index + 1}`}
              onChange={(event) =>
                setQuestion(answer(question, option.id, event.currentTarget.checked))
              }
            />
          </label>
          <input
            aria-label={`${label}, option ${index + 1}`}
            value={option.label}
            maxLength={160}
            placeholder="Enter an option"
            ref={(node) => {
              fields.current[index] = node;
            }}
            onChange={(event) =>
              setQuestion({
                ...question,
                options: options.with(index, { ...option, label: event.currentTarget.value }),
              })
            }
            onPaste={(event) => {
              const lines = pastedOptions(event.clipboardData.getData("text/plain"));
              if (lines.length < 2) return;
              event.preventDefault();
              if (option.label.trim()) editOptions(index + 1, 0, lines);
              else editOptions(index, 1, lines);
            }}
            onKeyDown={(event) => {
              if (!plainKey(event)) return;
              if (event.key === "Enter") {
                event.preventDefault();
                editOptions(index + 1, 0, [""]);
              } else if (event.key === "Backspace" && !option.label && options.length > 1) {
                event.preventDefault();
                editOptions(index, 1, []);
              }
            }}
          />
          {options.length > 1 && (
            <button
              type="button"
              className="sv-remove"
              aria-label={`Remove option ${index + 1}`}
              onClick={() => editOptions(index, 1, [])}
            >
              <X size={18} aria-hidden />
            </button>
          )}
        </div>
      ))}
      <div className="sv-actions">
        <button type="button" onClick={() => editOptions(options.length, 0, [""])}>
          <Plus size={18} aria-hidden /> Add option
        </button>
        {controls}
      </div>
    </>
  );
}
