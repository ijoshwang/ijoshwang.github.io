import { useLayoutEffect, useState } from "react";
import { X } from "lucide-react";
import { useDetailHash } from "../use-detail-hash";
import type { StarLabAgentChip } from "@/domain/profile-schema";
import { sceneImage, spot, type Spot } from "./scene-art";
import { PORTRAITS, findPortrait, type Portrait } from "./studio-view-model";
import { useStudioView, type Side } from "./use-viewpoint";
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
  const { fail, unavailable } = useStudioView();
  const [x, y, d] = poses[portrait.slug][side].crop;
  // A portrait magnifies a small crop. Prefer the full artwork, then reuse
  // the same responsive candidate as the scene if that download fails.
  const [fallback, setFallback] = useState(false);
  const { width, height, src, srcSet, sizes } = sceneImage(side);
  return (
    <figure>
      {!unavailable && (
        <div className={styles.crop}>
          <img
            src={src}
            srcSet={fallback ? srcSet : undefined}
            sizes={fallback ? sizes : undefined}
            width={width}
            height={height}
            onError={() => (fallback ? fail(side) : setFallback(true))}
            alt=""
            style={{
              width: `${(100 * width) / d}%`,
              left: `${50 - (100 * x) / d}%`,
              top: `${50 - (100 * y) / d}%`,
            }}
          />
        </div>
      )}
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

export function usePortraits(agents: readonly StarLabAgentChip[]) {
  const { side, unavailable } = useStudioView();
  const [current, select] = useState<Portrait>();
  const name = (portrait: Portrait) => agents.find(({ id }) => id === portrait.agent)?.name;
  const {
    dialog: panel,
    open,
    dismiss,
    handlers,
  } = useDetailHash({
    select: (hash) => select(findPortrait(hash)),
    openerId: current && "compare-" + current.slug,
    fallbackHash: "",
    fallbackFocusId: "opening-title",
  });

  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!current || !dialog) return undefined;
    const target = document.getElementById(`compare-${current.slug}`);
    if (!target || unavailable) return undefined;
    function position() {
      if (dialog && target) place(dialog, target);
    }
    position();
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, [current, panel, unavailable]);

  return {
    targets: PORTRAITS.map((portrait) => (
      <button
        key={portrait.slug}
        id={`compare-${portrait.slug}`}
        className={styles.target}
        type="button"
        style={spot(side, poses[portrait.slug][side].target)}
        aria-haspopup="dialog"
        aria-label={`See ${name(portrait)}, the ${portrait.slug.replace("-", " ")}, inside and outside`}
        aria-expanded={current === portrait}
        onClick={(event) => open(`#${portrait.slug}`, event.currentTarget)}
      />
    )),
    comparison: current && (
      <dialog
        className={styles.pair}
        style={
          unavailable ? { left: "50%", top: "50%", transform: "translate(-50%, -50%)" } : undefined
        }
        data-shape={current.slug}
        aria-labelledby="pair-title"
        {...handlers}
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
        <button
          type="button"
          className="icon-button"
          aria-label="Close comparison"
          onClick={dismiss}
        >
          <X size={20} aria-hidden />
        </button>
        <div className={styles.portraits}>
          <PortraitImage side="inside" portrait={current} />
          <PortraitImage side="outside" portrait={current} />
        </div>
      </dialog>
    ),
  };
}
