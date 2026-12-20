export { Architecture } from "./today-architecture";
const paths = [
  { path: "AGENTS.md", description: "Working agreements and project index" },
  { path: "config/", description: "Global instructions" },
  { path: ".agents/skills/", description: "Reusable workflows", className: "focus-file" },
  { path: "memory/", description: "Profile and daily notes" },
  { path: "docs/", description: "Decisions and runbooks" },
  { path: "evals/", description: "Rubrics and test cases" },
  { path: "scripts/", description: "Programs I run" },
  { path: "evals/", description: "Run the evaluations", className: "deeper" },
  { path: "mac-mini/", description: "Scheduled jobs and agent runners", className: "deeper" },
  { path: "check.py", description: "Verify repository changes", className: "deeper" },
  { path: "src/starlab/", description: "Runtime and API" },
  { path: "console/", description: "Review interface" },
  { path: "tests/", description: "Runtime and API tests" },
];
function Folder() {
  return (
    <svg width="48" height="44" viewBox="0 0 50 46" aria-hidden="true">
      <g transform="translate(25 23) scale(0.51)">
        <path
          d="M-44 22V-23Q-44 -30 -36 -30H-16L-8 -22H35Q42 -22 42 -15V21Z"
          stroke="#206854"
          strokeWidth="2"
          fill="#85b99c"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="-36"
          y="-16"
          width="70"
          height="36"
          rx="3"
          stroke="#206854"
          strokeWidth="1.7"
          fill="#fffcf4"
        />
        <path
          d="M-44 22L-38 -6Q-37 -12 -30 -12H41Q48 -12 46 -5L40 23Q39 29 33 29H-37Q-44 29 -44 22Z"
          stroke="#206854"
          strokeWidth="2"
          fill="#b6dfb8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M-40 18L-35 -4Q-34 -9 -27 -9H39"
          stroke="#f8fcef"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <svg
          x="-18.5"
          y="-11.5"
          width="37"
          height="37"
          viewBox="864 576 288 288"
          overflow="hidden"
          aria-hidden="true"
        >
          <use href="#clay-art" />
        </svg>
      </g>
    </svg>
  );
}
function FileIcon() {
  return (
    <svg width="48" height="44" viewBox="0 0 50 46" aria-hidden="true">
      <g transform="translate(25 23) scale(0.65)">
        <path
          d="M-20 -30H9L22 -17V27Q22 30 18 30H-19Q-23 30 -23 26V-26Q-23 -30 -20 -30Z"
          stroke="#206854"
          strokeWidth="2"
          fill="#fffcf4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 -30V-17H22"
          stroke="#206854"
          strokeWidth="2"
          fill="#bfe4d2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M-14 -9H12M-14 -1H6M-14 7H11M-14 15H1"
          stroke="#206854"
          strokeWidth="2.3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function Repository() {
  return (
    <figure className="illustration fp" id="files" aria-labelledby="files-title">
      <div className="headline">
        <h3 id="files-title">Inside the repository</h3>
      </div>
      <div className="root-dir">
        <Folder />
        <strong>starlab/</strong>
        <span>Selected paths</span>
      </div>
      <ul className="tree">
        {paths.map(({ path, description, className }) => (
          <li key={description} className={className}>
            <span className="branch">
              {path.endsWith("/") ? <Folder /> : <FileIcon />}
              <span>{path}</span>
            </span>
            <i />
            <span>{description}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function Sidebars() {
  return (
    <figure
      className="illustration fp"
      id="instructions"
      aria-label="StarLab threads in the Codex and Antigravity sidebars"
    >
      <div
        id="starlab-sidebars"
        role="img"
        lang="en"
        aria-label="The Codex and Antigravity sidebars each show a single StarLab project with threads on different topics."
      >
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <defs>
            <symbol id="sb3-split" viewBox="0 0 24 24">
              <rect x="2.5" y="4" width="19" height="16" rx="3" />
              <path d="M9.5 4v16M5.5 8h1M5.5 11h1" />
            </symbol>
            <symbol id="sb3-down" viewBox="0 0 16 16">
              <path d="m3 6 5 5 5-5" />
            </symbol>
            <symbol id="sb3-folder" viewBox="0 0 24 24">
              <path d="M2 7V5.8A1.8 1.8 0 0 1 3.8 4h5.5l2.5 2.7h8.4A1.8 1.8 0 0 1 22 8.5v9.6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />
              <path d="M2 10h20" />
            </symbol>
            <symbol id="sb3-thread" viewBox="0 0 24 24">
              <path d="M21 11.4a8.8 8.8 0 0 1-9.2 8.5c-1.4 0-2.8-.3-4-.9L3 20.7l1.3-4.6A8.1 8.1 0 0 1 3 11.4a9 9 0 0 1 18 0Z" />
            </symbol>
          </defs>
        </svg>
        <div className="sb-pair" aria-hidden="true">
          <div className="sb-pane">
            <div className="sb-head">
              <span className="sb-dots">
                <i></i>
                <i></i>
                <i></i>
              </span>
              Codex
              <svg>
                <use href="#sb3-split" />
              </svg>
            </div>
            <div className="sb-group">
              <div className="sb-dir">
                <svg>
                  <use href="#sb3-down" />
                </svg>
                <svg>
                  <use href="#sb3-folder" />
                </svg>
                StarLab
              </div>
              <div className="sb-threads">
                <div className="sb-thread sb-selected">
                  <svg>
                    <use href="#sb3-thread" />
                  </svg>
                  Article draft
                </div>
                <div className="sb-thread">
                  <svg>
                    <use href="#sb3-thread" />
                  </svg>
                  Code review
                </div>
                <div className="sb-thread">
                  <svg>
                    <use href="#sb3-thread" />
                  </svg>
                  Daily notes
                </div>
              </div>
            </div>
          </div>
          <div className="sb-pane sb-alt">
            <div className="sb-head">
              <span className="sb-dots">
                <i></i>
                <i></i>
                <i></i>
              </span>
              Antigravity
              <svg>
                <use href="#sb3-split" />
              </svg>
            </div>
            <div className="sb-group">
              <div className="sb-dir">
                <svg>
                  <use href="#sb3-down" />
                </svg>
                <svg>
                  <use href="#sb3-folder" />
                </svg>
                StarLab
              </div>
              <div className="sb-threads">
                <div className="sb-thread">
                  <svg>
                    <use href="#sb3-thread" />
                  </svg>
                  Inbox
                </div>
                <div className="sb-thread sb-selected">
                  <svg>
                    <use href="#sb3-thread" />
                  </svg>
                  Weekly review
                </div>
                <div className="sb-thread">
                  <svg>
                    <use href="#sb3-thread" />
                  </svg>
                  Calendar
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function Machines({ caption }: { caption: string }) {
  return (
    <figure className="illustration fp" id="machines" aria-labelledby="machines-title">
      <div className="headline">
        <h3 id="machines-title">What travels between my Macs</h3>
      </div>
      <div
        id="two-macs"
        lang="en"
        role="img"
        aria-label="GitHub connects the StarLab working copies on my MacBook and Mac mini. Changes to tracked files travel by push and pull. Separately, the MacBook sends text transcripts to the Mac mini while awake."
      >
        <div className="plate">
          <svg className="object repo" viewBox="0 0 90 62" aria-hidden="true">
            <g transform="matrix(1 .08 -.15 1 10 3)">
              <path className="face" d="M1 42V6Q1 1 7 1H28L35 8H68Q73 8 73 13V43Z" />
              <path d="M9 36V9H52L58 15V43Z M52 9V15H58" />
              <path
                className="data"
                d="M1 44L6 24Q7 19 12 19H73Q78 19 77 24L72 45Q71 49 65 49H6Q1 49 1 44Z"
              />
              <path
                d="M32 28V41M32 37C32 32 44 36 44 29"
                fill="none"
                stroke="var(--m-git)"
                strokeWidth="2"
              />
              <g stroke="var(--m-git)">
                <circle cx="32" cy="27" r="2.3" />
                <circle cx="32" cy="41" r="2.3" />
                <circle cx="44" cy="28" r="2.3" />
              </g>
            </g>
          </svg>
          <b>StarLab on GitHub</b>
          <small>Instructions, skills and programs</small>
          <div className="git-connector">
            <svg aria-hidden="true">
              <g stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" fill="none">
                <line x1="50%" y1="6" x2="50%" y2="34" />
                <line x1="0" x2="100%" y1="34" y2="34" />
                <path d="M0 34V58M-5 52L0 58 5 52" />
                <svg x="100%" width="1" height="63" overflow="visible">
                  <path d="M0 34V58M-5 52L0 58 5 52" />
                </svg>
                <svg x="50%" width="1" height="63" overflow="visible">
                  <path d="M-5 12L0 6 5 12" />
                </svg>
              </g>
            </svg>
            <span>Push and pull</span>
          </div>
          <div className="hardware">
            <div className="machine">
              <svg className="object computer" viewBox="0 0 150 98" aria-hidden="true">
                <g transform="matrix(1 .118 -.16 .92 35 4)">
                  <rect x="2" y="2" width="99" height="65" rx="5" className="face" />
                  <rect width="99" height="65" rx="5" />
                  <rect x="5" y="6" width="89" height="53" rx="2" className="data" />
                  <path
                    d="M5 15H94M28 15V59M11 10H12M16 10H17M21 10H22M11 23H20M11 29H24M11 35H18M11 41H19M36 23H74M36 30H66M36 37H81"
                    fill="none"
                  />
                  <path d="M36 48H77" className="accent" />
                  <path className="face" d="M0 65H99L85 82H-16V78Z" />
                  <path d="M0 65H99L84 78H-16Z" />
                  <path d="M6 69H86M0 73H78M28 78H44" />
                </g>
              </svg>
              <b>MacBook</b>
              <small>
                Remote access
                <br />
                Local work
              </small>
            </div>
            <div className="machine">
              <svg className="object computer" viewBox="0 0 150 98" aria-hidden="true">
                <path
                  className="face"
                  d="M18 49L62 24L132 35V58Q132 62 127 65L94 83Q90 86 81 84L23 76Q18 75 18 69Z"
                />
                <path d="M18 49Q18 46 23 43L58 26Q62 24 69 25L125 33Q139 35 127 42L94 60Q88 63 81 62L26 54Q18 53 18 49Z" />
                <path d="M88 62V85M30 63L37 64M43 65L50 66M103 63V69M109 60V66M116 56V62M123 52V58" />
                <path className="accent" d="M74 70H75" />
                <g transform="matrix(1 .15 -.63 .48 76 43)" className="data">
                  <path d="M0 -13Q2 -2 14 0Q2 2 0 13Q-2 2 -14 0Q-2 -2 0 -13Z" />
                </g>
              </svg>
              <b>Mac mini</b>
              <small>
                Main workstation
                <br />
                Scheduled jobs
              </small>
            </div>
          </div>
          <div className="pass">
            <svg aria-hidden="true">
              <g
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="M0 1V18Q0 28 10 28" />
                <line x1="10" x2="100%" y1="28" y2="28" strokeDasharray="3 5" />
                <svg x="100%" width="1" height="39" overflow="visible">
                  <path d="M-10 28Q0 28 0 18V1M-5 8L0 1 5 8" />
                </svg>
              </g>
            </svg>
          </div>
          <div className="foot">
            <b>Text transcripts only</b>
            <small>While the MacBook is awake</small>
          </div>
        </div>
      </div>

      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function Decisions() {
  return (
    <figure
      className="illustration fp"
      id="where-i-draw-the-line"
      aria-labelledby="where-i-draw-the-line-title"
    >
      <div className="headline">
        <h3 id="where-i-draw-the-line-title">Where I draw the line</h3>
      </div>
      <div className="repair-scope">
        <div className="scope-root">
          <i className="model m-green" aria-hidden="true"></i>
          <span>A fix for a failed check</span>
        </div>
        <ul className="scope-paths">
          <li>
            <i className="model m-tool" aria-hidden="true"></i>
            <div>
              <b>A small code fix</b>
              <span>It can merge automatically once all checks pass.</span>
            </div>
          </li>
          <li>
            <i className="model m-stamp" aria-hidden="true"></i>
            <div>
              <b>AGENTS.md</b>
              <span>Even a one-line edit needs my approval.</span>
            </div>
          </li>
          <li>
            <i className="model m-guard" aria-hidden="true"></i>
            <div>
              <b>scripts/check.py</b>
              <span>The agent can flag a problem. It can’t rewrite the check.</span>
            </div>
          </li>
        </ul>
      </div>
    </figure>
  );
}

export function Personal() {
  return (
    <figure
      className="illustration fp"
      id="personal"
      aria-label="From daily notes to a digital version of me"
    >
      <div
        id="sl-personal"
        role="img"
        lang="en"
        aria-label="Daily notes record what I do. The preferences and rules I keep reflect how I work. The last panel shows what I imagine, a digital version of me."
      >
        <div className="sl-stages" aria-hidden="true">
          <div className="sl-stage">
            <svg className="sl-picture" viewBox="0 0 170 150">
              <g transform="translate(16 28) rotate(-12 54 53)">
                <rect x="10" y="0" width="80" height="97" rx="5" fill="var(--sl-gray)" />
                <path
                  d="M22 23h31M22 30h47M22 37h32M22 57h29M22 64h47M22 71h20"
                  className="sl-notes"
                />
              </g>
              <g transform="translate(46 13) rotate(3 38 51)">
                <rect width="80" height="98" rx="4" />
                <path className="sl-front" d="M5 0H75Q80 0 80 5V20H0V5Q0 0 5 0Z" />
                <path d="M15 -5V6M32 -5V6M49 -5V6M66 -5V6" stroke="var(--sl-a)" strokeWidth="2.5" />
                <path
                  d="M12 29H66M12 37H49M12 45H40M12 61H49M12 69H63M12 77H40"
                  className="sl-notes"
                />
              </g>
              <g transform="translate(68 38) rotate(12 39 49)">
                <path d="M4 0H58L77 18V91Q77 96 73 96H5Q0 96 0 91V5Q0 0 4 0Z" />
                <path className="sl-front" d="M58 0V18H77Z" />
                <path
                  d="M12 18H39M12 33H62M12 42H55M12 51H60M12 60H30M12 78H44"
                  className="sl-notes"
                />
                <path d="M12 18H39" stroke="var(--sl-a)" strokeWidth="2.6" />
                <circle cx="61" cy="77" r="11" className="sl-gold" />
                <path d="M56 77l4 4 7-9" fill="none" stroke="var(--sl-b)" strokeWidth="2.6" />
              </g>
            </svg>
            <div className="sl-copy">
              <b>What I do</b>
              <small>Daily notes</small>
            </div>
          </div>
          <div className="sl-arrow"></div>
          <div className="sl-stage">
            <svg className="sl-picture" viewBox="0 0 170 150">
              <g transform="translate(15 12) rotate(5 70 62)">
                <path
                  className="sl-front"
                  d="M4 105V36Q4 29 11 29H45L55 38H131Q137 38 137 44V109H7Z"
                />
                <g transform="translate(19 18) rotate(-9 46 46)">
                  <rect width="85" height="90" rx="5" />
                  <path d="M11 14H62M11 22H74M11 30H55M11 38H60" className="sl-notes" />
                </g>
                <g transform="translate(41 1) rotate(4 45 49)">
                  <rect width="85" height="92" rx="6" />
                  <circle cx="42" cy="24" r="11" className="sl-front" />
                  <path d="M23 49Q25 37 42 37Q59 37 61 49Z" className="sl-front" />
                  <path d="M17 60H68M17 69H57" className="sl-notes" />
                </g>
                <path d="M13 63H115Q121 63 122 68L133 109H7Z" fill="var(--sl-gray)" />
                <path
                  className="sl-front"
                  d="M4 112L-2 67Q-3 61 3 61H53L62 53H125Q130 53 131 59L137 108Q138 116 131 116H11Q5 116 4 112Z"
                />
                <path
                  d="M67 67Q70 83 85 85Q70 87 67 102Q64 87 49 85Q64 83 67 67Z"
                  fill="var(--sl-a)"
                  stroke="none"
                />
                <path
                  d="M85 64Q86 71 93 72Q86 73 85 80Q84 73 77 72Q84 71 85 64Z"
                  fill="var(--sl-b)"
                  stroke="none"
                />
              </g>
            </svg>
            <div className="sl-copy">
              <b>How I work</b>
              <small>My preferences and the rules I keep</small>
            </div>
          </div>
          <div className="sl-arrow sl-future"></div>
          <div className="sl-stage sl-later">
            <svg className="sl-picture" viewBox="0 0 170 150">
              <circle cx="85" cy="76" r="61" className="sl-gold" strokeDasharray="2 6" />
              <path
                d="M17 57H36L45 66M6 82H41M16 107H31L42 96M153 58H136L125 69M164 86H128M153 109H141L129 97"
                fill="none"
                stroke="var(--sl-a)"
              />
              <g className="sl-front">
                <circle cx="17" cy="57" r="3.5" />
                <circle cx="6" cy="82" r="3.5" />
                <circle cx="16" cy="107" r="3.5" />
                <circle cx="153" cy="58" r="3.5" />
                <circle cx="164" cy="86" r="3.5" />
                <circle cx="153" cy="109" r="3.5" />
              </g>
              <defs>
                <clipPath id="sl-avatar-window">
                  <circle cx="85" cy="76" r="55" stroke="none" />
                </clipPath>
                <clipPath id="sl-head-only" clipPathUnits="userSpaceOnUse">
                  <polygon points="25,18 121.5,18 121.5,44 125.5,56 125.5,68 121.6,76 121.6,111 115,116 104,123 104,135 25,135" />
                </clipPath>
              </defs>
              <g clipPath="url(#sl-avatar-window)">
                <image
                  clipPath="url(#sl-head-only)"
                  x="-50.28"
                  y="6.9"
                  width="432"
                  height="288"
                  href="/scene/inside-small.webp"
                />
              </g>
              <path
                d="M142 13Q144 25 155 27Q144 29 142 41Q140 29 129 27Q140 25 142 13Z"
                fill="var(--sl-b)"
                stroke="none"
              />
            </svg>
            <div className="sl-copy">
              <b>What I imagine</b>
              <small>A digital version of me</small>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
