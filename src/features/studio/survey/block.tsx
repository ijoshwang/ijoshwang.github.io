import { Plus, X } from "lucide-react";
import { useQuestionBlock, type BlockProps } from "./use-question-block";

export function Block(props: BlockProps) {
  const { grip, controls } = props;
  const {
    name,
    label,
    question,
    options,
    setTitle,
    setQuestionType,
    toggleOption,
    updateOptionLabel,
    bindField,
    addOption,
    removeOption,
    handleTitleKeyDown,
    handleOptionPaste,
    handleOptionKeyDown,
  } = useQuestionBlock(props);

  return (
    <>
      <div className="sv-title">
        {grip}
        <input
          aria-label={`${label} title`}
          value={question.title}
          maxLength={100}
          placeholder="New question"
          onChange={(event) => setTitle(event.currentTarget.value)}
          onKeyDown={handleTitleKeyDown}
        />
      </div>
      <div className="sv-segment" role="group" aria-label="Question type">
        <button
          type="button"
          aria-pressed={question.type === "checkbox"}
          onClick={() => setQuestionType("checkbox")}
        >
          Multiple choice
        </button>
        <button
          type="button"
          aria-pressed={question.type === "radio"}
          onClick={() => setQuestionType("radio")}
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
              onChange={(event) => toggleOption(option.id, event.currentTarget.checked)}
            />
          </label>
          <input
            aria-label={`${label}, option ${index + 1}`}
            value={option.label}
            maxLength={160}
            placeholder="Enter an option"
            ref={(node) => bindField(index, node)}
            onChange={(event) => updateOptionLabel(index, event.currentTarget.value)}
            onPaste={(event) => handleOptionPaste(index, option.label, event)}
            onKeyDown={(event) => handleOptionKeyDown(index, option.label, event)}
          />
          {options.length > 1 && (
            <button
              type="button"
              className="sv-remove"
              aria-label={`Remove option ${index + 1}`}
              onClick={() => removeOption(index)}
            >
              <X size={18} aria-hidden />
            </button>
          )}
        </div>
      ))}
      <div className="sv-actions">
        <button type="button" onClick={addOption}>
          <Plus size={18} aria-hidden /> Add option
        </button>
        {controls}
      </div>
    </>
  );
}
