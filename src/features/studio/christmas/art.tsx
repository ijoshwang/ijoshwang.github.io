import styles from "./corner.module.css";

function Eyes() {
  return (
    <path
      data-detail=""
      stroke="#30242d"
      strokeWidth="3.65"
      strokeLinecap="round"
      d="M-4 0v2 M4 0v2"
    />
  );
}

export function CornerArt() {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 156 124"
      aria-hidden="true"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="tree-fold" x1="0" y1="1" x2=".55" y2=".45">
          <stop stopColor="#937048" stopOpacity=".26" />
          <stop offset=".48" stopColor="#fffff3" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff7df" stopOpacity=".55" />
        </linearGradient>
        <radialGradient id="tree-pear" cx=".32" cy=".2" r=".86">
          <stop stopColor="#e6f2a5" />
          <stop offset=".57" stopColor="#a9c967" />
          <stop offset="1" stopColor="#769141" />
        </radialGradient>
        <radialGradient id="tree-berry" cx=".32" cy=".2" r=".86">
          <stop stopColor="#f7c8e3" />
          <stop offset=".57" stopColor="#d08fbf" />
          <stop offset="1" stopColor="#975486" />
        </radialGradient>
        <radialGradient id="tree-citrus" cx=".32" cy=".2" r=".86">
          <stop stopColor="#ffce62" />
          <stop offset=".57" stopColor="#ff9421" />
          <stop offset="1" stopColor="#e45c07" />
        </radialGradient>
        <radialGradient id="tree-amber" cx=".32" cy=".2" r=".86">
          <stop stopColor="#fff3ad" />
          <stop offset=".57" stopColor="#ffaf26" />
          <stop offset="1" stopColor="#ec6111" />
        </radialGradient>
        <radialGradient id="tree-pine" cx=".32" cy=".2" r=".86">
          <stop stopColor="#6eb47b" />
          <stop offset=".57" stopColor="#29845f" />
          <stop offset="1" stopColor="#17604d" />
        </radialGradient>
        <radialGradient id="tree-spruce" cx=".32" cy=".2" r=".86">
          <stop stopColor="#aae283" />
          <stop offset=".57" stopColor="#58ae69" />
          <stop offset="1" stopColor="#1b7854" />
        </radialGradient>
        <radialGradient id="tree-light">
          <stop stopColor="#fff9b2" />
          <stop offset="1" stopColor="#ffac12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-part="badge">
        <path className={styles.paper} d="M86 0H156V70Z" />
        <path
          className={styles.crease}
          d="M86 0Q104 16 94 44Q91 66 112 62Q143 56 156 70Z"
          opacity=".4"
        />
        <path fill="url(#tree-fold)" d="M86 0Q99 14 95 43Q93 61 111 59Q143 55 156 70Z" />
        <path d="M86 0L156 70" stroke="#9f6327" strokeWidth=".95" opacity=".26" />
        <path d="M100 51Q114 42 136 53" stroke="#fff" strokeWidth="1.35" opacity=".8" />
        <g data-part="shine" opacity="0">
          <circle cx="135" cy="20" r="23" fill="url(#tree-light)" />
          <path
            d="M115 5Q115 12 122 12Q115 13 115 20Q114 13 108 12Q114 12 115 5M148 28Q149 35 155 35Q149 36 148 43Q148 36 141 35Q148 35 148 28"
            fill="#eb8a18"
          />
        </g>
      </g>
      <g className={styles.decorations}>
        <g data-part="tree">
          <ellipse cx="74" cy="112" rx="49" ry="4" fill="#6d4227" opacity=".15" />
          <rect className={styles.die} x="64" y="85" width="18" height="28" rx="4" fill="#b86837" />
          <g className={styles.shade}>
            <path
              fill="url(#tree-pine)"
              className={styles.die}
              d="M72 46Q54 75 36 91C28 99 46 102 52 101Q75 107 99 100C112 100 118 97 109 89Q88 70 79 46Z"
            />
            <path
              fill="url(#tree-spruce)"
              className={styles.die}
              d="M73 32Q60 55 44 70Q36 80 57 80Q75 85 91 79Q108 79 102 72Q85 52 78 32Z"
            />
            <path
              fill="url(#tree-pine)"
              className={styles.die}
              d="M69 21Q60 40 51 48Q45 58 59 59Q72 63 91 58Q102 56 95 49Q84 36 77 21Q73 14 69 21Z"
            />
            <path className={styles.edge} d="M55 49Q65 38 72 23M46 72l9-9M38 93l10-10" />
          </g>
          <g fill="#ef5341" stroke="#b33935" strokeWidth=".5">
            <circle cx="76" cy="41" r="4.2" />
            <circle cx="59" cy="69" r="4.8" />
            <circle cx="85" cy="86" r="4.4" />
          </g>
          <path d="M75 39l1-.5m-19 29 1-.6m25 17.4 1-.45" stroke="#ffd2a0" strokeWidth="1.75" />
        </g>
        <g data-part="string">
          <path
            d="M39 84Q70 108 103 75M46 69Q78 89 97 60M54 46Q71 60 92 42"
            stroke="#ffb532"
            strokeWidth="2.1"
          />
          {[
            [47, 89],
            [61, 93],
            [77, 91],
            [94, 82],
            [54, 73],
            [70, 76],
            [84, 71],
            [56, 48],
            [69, 52],
            [84, 48],
          ].map(([x, y]) => (
            <g key={x + "-" + y} data-bulb="">
              <circle cx={x} cy={y} r="7" fill="url(#tree-light)" />
              <circle cx={x} cy={y} r="2.55" fill="#fffcda" stroke="#ffb435" strokeWidth=".85" />
            </g>
          ))}
        </g>
        <g data-part="builder" transform="translate(21 91) rotate(-5)">
          <g data-detail="" stroke="#826555" strokeWidth="3.1">
            <path d="M-6 11l-3 11h-4 M5 11l3 10h4 M-11 -4l-8 7 3 7 M12 3l6-1 4-8 M-4-12l-3-8" />
            <circle cx="-7" cy="-20" r="3" fill="#ffc637" stroke="#e28a11" strokeWidth=".9" />
          </g>
          <circle fill="url(#tree-pear)" className={styles.body} r="14" />
          <g transform="translate(4 -2)">
            <Eyes />
          </g>
        </g>
        <g data-part="keeper" transform="translate(124 91) rotate(5)">
          <g data-detail="" stroke="#826555" strokeWidth="3.2">
            <path d="M-6 10l-5 11h-4 M5 10l3 11h4 M-12 0l-8-2-3-9 M12 -3l8-6-2-7" />
          </g>
          <rect
            fill="url(#tree-berry)"
            className={styles.body}
            x="-14"
            y="-13"
            width="28"
            height="26"
            rx="6"
          />
          <g transform="translate(-3 -1)">
            <Eyes />
          </g>
          <g data-detail="">
            <path d="M-14 8Q0 12 14 8" stroke="#d33528" strokeWidth="4" />
            <path d="M7 9l2 9" stroke="#d33528" strokeWidth="3.4" />
          </g>
        </g>
        <g data-part="scout" transform="translate(105 33) rotate(12) scale(0.95)">
          <g data-detail="" stroke="#826555" strokeWidth="3">
            <path d="M-5 11l-2 8-4 2 M6 10l7 7 4-1 M-8 4l-9-4-6-9 M12 5l7-3 3-6" />
          </g>
          <path
            d="M-4-13Q0-20 4-13L16 7Q19 13 12 13H-12Q-19 13-16 7Z"
            fill="url(#tree-citrus)"
            className={styles.body}
          />
          <g transform="translate(-2 1)">
            <Eyes />
          </g>
          <path d="M9 3q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4" fill="#fffae3" data-detail="" />
        </g>
        <g data-part="glints" fill="#ffad19">
          <path d="M31 45q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M135 58q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8M47 13q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7" />
        </g>
      </g>
      <g data-part="north" className={styles.star}>
        <path
          fill="url(#tree-amber)"
          className={styles.shade}
          d="M-1.9-21Q0-31 1.9-21C5-6 6-5 21-1.9Q31 0 21 1.9C6 5 5 6 1.9 21Q0 31-1.9 21C-5 6-6 5-21 1.9Q-31 0-21-1.9C-6-5-5-6-1.9-21Z"
        />
        <path d="M-14-1Q-3-3-1-14" className={styles.edge} />
      </g>
    </svg>
  );
}
