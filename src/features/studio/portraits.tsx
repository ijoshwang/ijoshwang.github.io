import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { StarLabAgentChip } from "@/domain/profile-schema";
import { scenes, spot, type Spot } from "./scene-art";
import { PORTRAITS, findPortrait, type Portrait } from "./studio-view-model";
import type { Side } from "./viewpoint";
import styles from "./portraits.module.css";

// Target the shell. Frame the tool as well as the face in the portrait.
const poses = {
  "green-sphere": {
    inside: { target: [400, 751, 210], crop: [426, 762, 365] },
    outside: { target: [1508, 338, 74], crop: [1518, 337, 105] },
  },
  "purple-cube": {
    inside: { target: [1283, 575, 216], crop: [1203, 594, 420] },
    outside: { target: [1602, 500, 85], crop: [1585, 501, 104] },
  },
  "orange-triangle": {
    inside: { target: [1287, 308, 212], crop: [1279, 333, 335] },
    outside: { target: [1577, 222, 93], crop: [1577, 227, 153] },
  },
} satisfies Record<Portrait["slug"], Record<Side, { target: Spot; crop: Spot }>>;

function PortraitImage({ side, portrait }: { side: Side; portrait: Portrait }) {
  const [x, y, d] = poses[portrait.slug][side].crop;
  const { width, height } = scenes[side];
  return (
    <figure>
      <div className={styles.crop}>
        <img
          src={`/scene/${side}.webp`}
          alt=""
          width={width}
          height={height}
          style={{
            width: `${(100 * width) / d}%`,
            left: `${50 - (100 * x) / d}%`,
            top: `${50 - (100 * y) / d}%`,
          }}
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
      </div>
      <figcaption>{side === "inside" ? "Inside" : "Outside"}</figcaption>
      <p>{portrait[side]}</p>
    </figure>
  );
}

function place(panel: HTMLDialogElement, target: HTMLElement) {
  const box = target.getBoundingClientRect();
  const w = panel.offsetWidth,
    h = panel.offsetHeight;
  const left = box.left - w - 18,
    right = box.right + 18;
  const beside = left > 12 ? left : right + w < innerWidth - 12 ? right : null;
  const top = beside === null ? box.top - h - 14 : box.top + (box.height - h) / 2;
  panel.style.left = `${beside ?? (innerWidth - w) / 2}px`;
  panel.style.top = `${Math.min(innerHeight - h - 12, Math.max(12, top))}px`;
}

export function Portraits({ side, agents }: { side: Side; agents: readonly StarLabAgentChip[] }) {
  const [current, select] = useState<Portrait>();
  const panel = useRef<HTMLDialogElement>(null);
  const name = (portrait: Portrait) => agents.find(({ id }) => id === portrait.agent)?.name;
  useEffect(() => {
    function follow() {
      select(findPortrait(location.hash));
    }
    follow();
    window.addEventListener("popstate", follow);
    window.addEventListener("hashchange", follow);
    return () => {
      window.removeEventListener("popstate", follow);
      window.removeEventListener("hashchange", follow);
    };
  }, []);
  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!current || !dialog) return undefined;
    const target = document.getElementById(`compare-${current.slug}`);
    if (!target) return undefined;
    const offset = history.state?.portraitReturn ?? window.scrollY;
    dialog.showModal();
    function position() {
      if (dialog && target) place(dialog, target);
    }
    position();
    window.addEventListener("resize", position);
    return () => {
      window.removeEventListener("resize", position);
      dialog.close();
      requestAnimationFrame(() => {
        if (document.querySelector("dialog[open]")) return;
        window.scrollTo({ top: offset, behavior: "instant" });
        target.focus({ preventScroll: true });
      });
    };
  }, [current]);

  function dismiss() {
    if (history.state?.portraitReturn !== undefined) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      select(undefined);
    }
  }
  return (
    <>
      {PORTRAITS.map((portrait) => (
        <button
          key={portrait.slug}
          id={`compare-${portrait.slug}`}
          className={styles.target}
          type="button"
          style={spot(side, poses[portrait.slug][side].target)}
          aria-haspopup="dialog"
          aria-label={`See ${name(portrait)}, the ${portrait.slug.replace("-", " ")}, inside and outside`}
          aria-expanded={current === portrait}
          onClick={() => {
            history.pushState({ portraitReturn: window.scrollY }, "", `#${portrait.slug}`);
            select(portrait);
          }}
        />
      ))}
      {current && (
        <dialog
          className={styles.pair}
          data-shape={current.slug}
          aria-labelledby="pair-title"
          ref={panel}
          onCancel={(event) => {
            event.preventDefault();
            dismiss();
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab") event.preventDefault();
          }}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const box = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < box.left ||
              event.clientX > box.right ||
              event.clientY < box.top ||
              event.clientY > box.bottom
            )
              dismiss();
          }}
        >
          <h2 id="pair-title">
            {name(current)} <span aria-hidden="true">·</span> {current.slug.replace("-", " ")}
          </h2>
          <button type="button" aria-label="Close comparison" onClick={dismiss}>
            <X size={20} aria-hidden />
          </button>
          <div className={styles.portraits}>
            <PortraitImage side="inside" portrait={current} />
            <PortraitImage side="outside" portrait={current} />
          </div>
        </dialog>
      )}
    </>
  );
}
