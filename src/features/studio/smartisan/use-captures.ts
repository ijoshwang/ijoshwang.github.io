import { useRef, useState, type KeyboardEvent } from "react";
import type { LaunchPage } from "@/domain/profile-schema";
import { stepGroupIndex } from "./use-launch-gallery";

export interface CapturesProps {
  pages: LaunchPage[];
  page: LaunchPage;
  change: (page: LaunchPage) => void;
  onError: () => void;
}

export function useCaptures({ pages, page, change, onError }: CapturesProps) {
  const choices = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [missing, setMissing] = useState<LaunchPage[]>([]);
  const available = pages.filter((item) => !missing.includes(item));

  function skipMissing() {
    const other = available.find((item) => item !== page);
    if (!other) {
      onError();
      return;
    }
    if (choices.current?.contains(document.activeElement)) {
      choices.current.querySelector<HTMLButtonElement>('button[aria-pressed="false"]')?.focus();
    }
    setMissing([...missing, page]);
    change(other);
  }

  function onChoiceKeyDown(index: number, event: KeyboardEvent<HTMLButtonElement>) {
    const next = stepGroupIndex(index, available.length, event);
    if (next === null) return;
    const item = available[next];
    if (!item) return;
    buttons.current[next]?.focus();
    change(item);
  }

  return {
    choices,
    missing,
    available,
    skipMissing,
    onChoiceKeyDown,
    bindButton: (index: number, element: HTMLButtonElement | null) => {
      buttons.current[index] = element;
    },
  };
}
