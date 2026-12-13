import { useRef, useState } from "react";

const pages = [
  { slug: "jianguo", name: "Jianguo", note: "Seven colours rise across the opening screen." },
  {
    slug: "t2",
    name: "T2",
    note: "A narrow silhouette leaves the fine details for the magnifier.",
  },
  {
    slug: "m1",
    name: "M1 / M1L",
    note: "The opening shows the phone. The last Design panel lets you open the box.",
  },
  {
    slug: "jianguopro",
    name: "Jianguo Pro",
    note: "The background matches the phone’s finish, front and back.",
  },
] as const;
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
            key={item.slug}
            aria-pressed={item === page}
            onClick={() => change(item)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <figure>
        <img
          key={page.slug}
          width={1440}
          height={900}
          src={"/work/phone-launch/" + page.slug + "-live.webp"}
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
