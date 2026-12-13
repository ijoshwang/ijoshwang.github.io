import { useRef, useState } from "react";
import { launchCaptures as pages } from "@/domain/smartisan";

export type LaunchPage = (typeof pages)[number];
export const firstPage = pages[2];

interface CapturesProps {
  page: LaunchPage;
  change: (page: LaunchPage) => void;
  onError: () => void;
}

export function Captures({ page, change, onError }: CapturesProps) {
  const choices = useRef<HTMLDivElement>(null);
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

  return (
    <div className="launch-demo">
      <div ref={choices} className="launch-choices" role="group" aria-label="Public page captures">
        {available.map((item) => (
          <button
            type="button"
            key={item.src}
            aria-pressed={item === page}
            onClick={() => change(item)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <figure>
        <img
          key={page.src}
          width={1440}
          height={900}
          src={page.src}
          alt={page.name + " launch page"}
          draggable={false}
          onError={skipMissing}
        />
        <figcaption className="launch-caption" aria-live="polite">
          {missing.length > 0 && (
            <p>Couldn’t load {missing.map((item) => item.name).join(", ")}.</p>
          )}
          {page.note}
        </figcaption>
      </figure>
    </div>
  );
}
