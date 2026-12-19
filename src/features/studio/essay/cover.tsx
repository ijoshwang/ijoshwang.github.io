import "./cover.css";

export function Cover() {
  return (
    <div className="note-cover" aria-hidden="true">
      <svg viewBox="0 0 530 340" fill="none">
        <defs>
          <path id="sp" d="M0-9 Q1-1 8 0 Q1 1 0 9 Q-1 1-8 0 Q-1-1 0-9Z" fill="currentColor" />
          <g id="bud">
            <circle r="6" fill="var(--bg)" stroke="currentColor" strokeWidth="2.2" />
            <circle r="2" fill="currentColor" />
          </g>
        </defs>
        <g strokeLinecap="round" strokeWidth="2.4" stroke="var(--wire)">
          <path d="M145 135V89Q145 70 165 70H310M160 182H411M145 216V256Q145 273 165 273H303" />
          <path
            strokeDasharray="2 7"
            d="M231 70V42Q231 29 246 29H274M296 182V147Q296 130 311 130H370M238 273V301Q238 315 253 315H276"
          />
        </g>
        <g color="var(--node)">
          <use href="#bud" x="274" y="29" />
          <use href="#bud" x="370" y="130" />
          <use href="#bud" x="276" y="315" />
        </g>
        <g fill="#ffe5a5" stroke="#ba592a" strokeWidth="1.75">
          <path d="M231 58l12 12-12 12-12-12ZM296 170l12 12-12 12-12-12ZM238 261l12 12-12 12-12-12Z" />
        </g>
        <g color="#ed9430">
          <use href="#sp" transform="translate(15 128) scale(1.15)" />
          <use href="#sp" transform="translate(449 68) scale(1.15)" />
          <use href="#sp" transform="translate(452 278) scale(1.5)" />
          <use href="#sp" transform="translate(51 301) scale(.95)" />
        </g>
        <g
          transform="translate(53 54) rotate(-16) scale(1.24)"
          strokeLinecap="round"
          stroke="var(--question)"
          strokeWidth="4"
        >
          <path d="M-7 -3C-7 -13 8 -13 8 -4C8 2 0 2 0 8" />
          <circle cy="16" r="2.5" stroke="none" fill="var(--question)" />
        </g>
      </svg>
      <img
        src="/notes/starlab/choosing.webp"
        alt=""
        width="1254"
        height="1254"
        className="fp-portrait"
      />
      <i className="clay green"></i>
      <i className="clay violet"></i>
      <i className="clay orange"></i>
    </div>
  );
}
