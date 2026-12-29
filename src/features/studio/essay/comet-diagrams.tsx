"use client";

import { useState } from "react";
import "./comet-diagrams.css";

const routes = [
  { id: "word", label: "Word", summary: "Word lookup sends each definition to the model router." },
  {
    id: "miss",
    label: "No phrase entry",
    summary: "If the dictionary has no phrase entry, COMET translates the whole selection.",
  },
  { id: "passage", label: "Passage", summary: "A passage goes straight to text translation." },
] as const;
type Route = (typeof routes)[number];

function RouterSymbol() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="4" r="2.2" />
      <circle cx="4" cy="16" r="2.2" />
      <circle cx="16" cy="16" r="2.2" />
      <path d="M10 6.2V10m-6 3.8V12q0-2 2-2h8q2 0 2 2v1.8" />
    </svg>
  );
}

export function LookupPath() {
  const [active, setActive] = useState<Route | null>();

  function segment(base: string, ...paths: Route["id"][]) {
    const state = !active ? "" : paths.includes(active.id) ? " cp-active" : " cp-muted";
    return { className: base + state, "data-on": paths.join(" ") };
  }

  return (
    <figure
      className={active ? "comet-path cp-tracing" : "comet-path"}
      id="lookup-path"
      aria-label="How COMET chooses a task"
    >
      <div className="cp-switch" role="group" aria-label="Highlight a lookup path">
        {routes.map((route) => (
          <button
            type="button"
            key={route.id}
            data-trace={route.id}
            aria-pressed={active === route}
            onClick={() => setActive(active === route ? null : route)}
          >
            {route.label}
          </button>
        ))}
      </div>{" "}
      <div
        className="cp-map"
        role="img"
        aria-label="Selected text. A word or short phrase goes to the dictionary. A word lookup uses the dictionary definitions. A passage or a phrase without an entry goes to text translation. Both tasks use the model router."
      >
        <div className="cp-terminal cp-start">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7 3h1q2 0 2 2v10q0 2 2 2h1M13 3h-1q-2 0-2 2M10 15q0 2-2 2H7M6 6H2v8h4m8 0h4V6h-4" />
          </svg>
          Selected text
        </div>
        <div {...segment("cp-edge cp-in cp-left cp-down", "word", "miss")}>
          <span>Word or short phrase</span>
        </div>
        <div {...segment("cp-edge cp-in cp-right", "passage")}>
          <span>Passage</span>
        </div>
        <div {...segment("cp-node cp-dictionary", "word", "miss")}>Dictionary</div>
        <div {...segment("cp-edge cp-through cp-down", "miss", "passage")}></div>
        <div {...segment("cp-edge cp-definitions cp-down", "word")}>
          <span>Definitions</span>
        </div>
        <div {...segment("cp-miss", "miss")}>
          <span>No phrase entry</span>
        </div>
        <div {...segment("cp-node", "word")}>Word lookup</div>
        <div {...segment("cp-node", "miss", "passage")}>Text translation</div>
        <div {...segment("cp-edge cp-out cp-left", "word")}></div>
        <div {...segment("cp-edge cp-out cp-right", "miss", "passage")}></div>
        <div className="cp-terminal cp-end">
          <RouterSymbol />
          Model router
        </div>
      </div>
      <span className="cp-live" role="status" aria-atomic="true">
        {active === null ? "All paths shown." : active?.summary}
      </span>
    </figure>
  );
}

export function ProviderPath() {
  return (
    <figure
      className="comet-path mr"
      id="provider-path"
      aria-label="Automatic routing for one English sentence"
    >
      <div id="router" className="mr-grid">
        <div className="mr-terminal">
          <RouterSymbol />
          Model router
        </div>
        <div className="mr-result">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" />
            <path d="m6.5 10 2.5 2.5 4.7-5" />
          </svg>
          <span>Stop at the first success</span>
        </div>
        <div className="mr-arrow">
          <span>Cache miss</span>
        </div>
        <div className="mr-group">
          <div className="mr-route">
            <div className="mr-model mr-start">Sol · default</div>
            <div className="mr-arrow">
              <span>Failure</span>
            </div>
            <div className="mr-model">Terra</div>
          </div>
          <div className="mr-info">
            <div className="mr-service">
              Swift client<span> · </span>
              <b>OpenAI</b>
            </div>
            <div className="mr-api">/v1/responses</div>
            <div className="mr-rule">
              <strong>Error or interrupted stream</strong>
              Clear any partial text and try the next model.
            </div>
          </div>
        </div>
        <div className="mr-arrow">
          <span>Failure</span>
        </div>
        <div className="mr-group">
          <div className="mr-route">
            <div className="mr-model">Gemma 4 E4B</div>
            <div className="mr-arrow">
              <span>Failure</span>
            </div>
            <div className="mr-model">HY-MT2 7B</div>
          </div>
          <div className="mr-info mr-local">
            <div className="mr-service">
              Local adapter<span> · </span>
              <b>LM Studio</b>
            </div>
            <div className="mr-api">/api/v1/chat</div>
            <div className="mr-rule">
              <strong>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3 8a7 7 0 1 1 1.2 6.2M3 3.5V8h4.5" />
                </svg>
                No Chinese?
              </strong>
              Retry once on the same model with a different prompt.
            </div>
          </div>
        </div>
        <div className="mr-arrow">
          <span>Failure</span>
        </div>
        <div className="mr-terminal">Keep the original</div>
        <div className="mr-exit">
          <kbd>Esc</kbd> Cancel the lookup
        </div>
      </div>
    </figure>
  );
}
