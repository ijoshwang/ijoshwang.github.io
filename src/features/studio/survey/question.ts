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
