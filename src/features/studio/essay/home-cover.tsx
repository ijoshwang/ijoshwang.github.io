import "./cover.css";

export function HomeCover() {
  return (
    <div className="note-cover home-cover" aria-hidden="true">
      <svg viewBox="0 0 530 340" fill="none">
        <defs>
          <path id="twinkle" d="M0-9 Q1-1 8 0 Q1 1 0 9 Q-1 1-8 0 Q-1-1 0-9Z" fill="currentColor" />
          <linearGradient id="warm" x1="0.5" x2="0.5" y1="0" y2="1">
            <stop stopColor="#ffdd95" stopOpacity=".42" />
            <stop offset="1" stopColor="#fff4d8" stopOpacity=".5" />
          </linearGradient>
        </defs>
        <g strokeLinejoin="round" strokeLinecap="round">
          <path fill="url(#warm)" d="M82 278V148L270 35L458 148V278Z" />
          <path fill="#ffedc3" stroke="#b95d2d" strokeWidth="2.6" d="M367 95V54H407V119Z" />
          <rect
            x="360"
            y="46"
            width="54"
            height="14"
            rx="4"
            fill="#ffdc85"
            stroke="#b95d2d"
            strokeWidth="2.5"
          />
          <path stroke="#b38354" strokeWidth="2.5" d="M82 280V144 M458 147V280 M51 281H484" />
          <path
            d="M43 161L262 26Q270 21 278 26L498 161Q504 165 500 172L496 178Q493 182 488 179L270 46L54 179Q48 182 45 178L40 171Q37 165 43 161Z"
            fill="#ffdc87"
            stroke="#ad512b"
            strokeWidth="3"
          />
          <path d="M55 170L270 36L489 170" stroke="#fff0b9" strokeWidth="2.3" />
          <path
            stroke="#c29a6c"
            strokeWidth="1.8"
            d="M268 71V94M199 139H335M209 139V150M326 139V150"
          />
          <path
            d="M248 111Q250 94 268 94T288 111Z"
            stroke="#ba592a"
            strokeWidth="2.3"
            fill="#ffd382"
          />
          <path fill="#e89837" d="M260 114a8 8 0 0 0 16 0Z" />
          <path
            d="M170 135H147V161M420 167V144H395"
            stroke="#d7af79"
            strokeWidth="1.9"
            strokeDasharray="3 7"
          />
          <path d="M151 304H225 M274 304H351" stroke="#b88d5c" strokeWidth="2" opacity=".45" />
          <g color="#ed9430">
            <use href="#twinkle" transform="translate(72 75) scale(1.5)" />
            <use href="#twinkle" transform="translate(98 49) scale(.76)" />
            <use href="#twinkle" transform="translate(464 91) scale(1.15)" />
            <use href="#twinkle" transform="translate(294 122) scale(.66)" />
            <use href="#twinkle" transform="translate(33 234) scale(.72)" />
          </g>
        </g>
      </svg>
      <i className="clay drawers"></i>
      <i className="clay orange"></i>
      <i className="clay violet"></i>
      <i className="clay green"></i>
      <i className="clay box"></i>
    </div>
  );
}
