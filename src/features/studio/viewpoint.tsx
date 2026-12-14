import { useStudioView } from "./use-viewpoint";
import styles from "./viewpoint.module.css";

export function ViewpointSwitch() {
  const { side, label, controls, unavailable } = useStudioView();
  if (unavailable) return null;
  return (
    <button
      type="button"
      className={styles.switcher}
      aria-label={label}
      title={label}
      {...controls}
    >
      <svg viewBox="0 0 54 34" width="54" height="34" aria-hidden="true">
        {side === "inside" ? (
          <>
            <rect width="54" height="34" rx="17" fill="#97d4ff" />
            <path fill="white" d="M31 19q1-6 6-5c1-9 9-7 11-1q6 1 5 6Z" />
            <circle cx="15" cy="12" r="6" fill="#fff7bf" />
            <path fill="#378793" d="M4 27 Q15 4 35 28L40 34H18Q10 34 4 27" />
            <path fill="#70b55c" d="M11 33Q36 12 53 21Q50 34 36 34H17Z" />
          </>
        ) : (
          <>
            <rect width="54" height="34" rx="17" fill="#ffcf60" />
            <rect x="10" y="5" width="34" height="23" rx="4" fill="#fff9ec" />
            <path fill="#96ac65" d="M10 24V20Q17 9 29 24L29 28H14Q10 28 10 24" />
            <path fill="#3547b8" d="M15 28Q35 7 44 22V24Q44 28 40 28Z" />
            <circle cx="35" cy="13" r="4" fill="#ff8031" />
            <path fill="#de6e31" d="M13 8h3v2h-3zM18 8h3v2h-3zM23 8h3v2h-3z" />
          </>
        )}
      </svg>
      <span>{label}</span>
    </button>
  );
}
