import {
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  answer,
  changeType,
  newQuestion,
  pastedOptions,
  replaceOptions,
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

export interface BlockProps {
  number: number;
  sample: boolean;
  grip?: ReactNode;
  controls?: ReactNode;
  announce: (message: string) => void;
}

export function useQuestionBlock({ number, sample, announce }: BlockProps) {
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

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && plainKey(event)) {
      event.preventDefault();
      fields.current[0]?.focus();
    }
  }

  function handleOptionPaste(
    index: number,
    optionLabel: string,
    event: ClipboardEvent<HTMLInputElement>,
  ) {
    const lines = pastedOptions(event.clipboardData.getData("text/plain"));
    if (lines.length < 2) return;
    event.preventDefault();
    if (optionLabel.trim()) editOptions(index + 1, 0, lines);
    else editOptions(index, 1, lines);
  }

  function handleOptionKeyDown(
    index: number,
    optionLabel: string,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (!plainKey(event)) return;
    if (event.key === "Enter") {
      event.preventDefault();
      editOptions(index + 1, 0, [""]);
    } else if (event.key === "Backspace" && !optionLabel && options.length > 1) {
      event.preventDefault();
      editOptions(index, 1, []);
    }
  }

  return {
    name,
    label,
    question,
    options,
    setTitle: (title: string) => setQuestion({ ...question, title }),
    setQuestionType: (type: "checkbox" | "radio") => setQuestion(changeType(question, type)),
    toggleOption: (id: number, checked: boolean) => setQuestion(answer(question, id, checked)),
    updateOptionLabel: (index: number, value: string) =>
      setQuestion({
        ...question,
        options: options.with(index, { ...options[index]!, label: value }),
      }),
    bindField: (index: number, node: HTMLInputElement | null) => {
      fields.current[index] = node;
    },
    addOption: () => editOptions(options.length, 0, [""]),
    removeOption: (index: number) => editOptions(index, 1, []),
    handleTitleKeyDown,
    handleOptionPaste,
    handleOptionKeyDown,
  };
}
