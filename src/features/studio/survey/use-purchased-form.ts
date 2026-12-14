import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { picnic } from "./sample";

export type Step = "overview" | "type" | "edit" | "review" | "done";

export const headings: Record<Step, string> = {
  overview: picnic.title,
  type: "New question",
  edit: "Question details",
  review: "Confirm new question",
  done: "Question added",
};

export function usePurchasedForm() {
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
