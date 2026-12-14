import { picnic } from "./sample";

type ChoiceType = "checkbox" | "radio";
interface Question {
  title: string;
  type: ChoiceType;
  options: { id: number; label: string }[];
  // Keep stable option IDs in selection order, even when two labels match.
  selected: number[];
}

export function sampleQuestion(): Question {
  return {
    title: picnic.question,
    type: "checkbox",
    options: picnic.options.map((label, id) => ({ id, label })),
    selected: [0],
  };
}

export function answer(question: Question, id: number, checked: boolean): Question {
  const selected = question.type === "radio" ? [] : question.selected.filter((item) => item !== id);
  return { ...question, selected: checked ? [...selected, id] : selected };
}

export function changeType(question: Question, type: ChoiceType): Question {
  const selected = type === "radio" ? question.selected.slice(-1) : question.selected;
  return { ...question, type, selected };
}

export function newQuestion(): Question {
  return { title: "", type: "radio", options: [{ id: 0, label: "" }], selected: [] };
}

export function pastedOptions(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace("☐", "").trim())
    .filter(Boolean);
}

export function replaceOptions(
  question: Question,
  index: number,
  remove: number,
  lines: string[],
  nextId: number,
) {
  const options = question.options.slice();
  const inserted = lines
    .slice(0, 1000 - options.length + remove)
    .map((line, i) => ({ id: nextId + i, label: line.slice(0, 160) }));
  if (lines.length && !inserted.length) return null;
  const removed = options.splice(index, remove, ...inserted);
  const selected = question.selected.filter((id) => !removed.some((option) => option.id === id));
  const count = inserted.length;
  return {
    question: { ...question, options, selected },
    nextId: nextId + count,
    focus: Math.max(0, index + count - 1),
    message:
      count === 0 ? "Option removed" : count === 1 ? "Option added" : count + " options added",
  };
}
