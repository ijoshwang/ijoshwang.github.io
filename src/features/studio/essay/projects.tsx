export function Projects() {
  return (
    <figure
      className="figure support fp fp-45"
      data-figure="45"
      aria-label="How one thread reaches two repositories"
    >
      <div className="fp-head">How one thread reaches two repositories</div>
      <div className="fp-reach">
        <div className="fp-source">
          <div className="fp-thread">
            <div>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 17H4Q2 17 2 15V6Q2 4 4 4H20Q22 4 22 6V15Q22 17 20 17H11L5 21V17ZM7 9H17M7 12H13" />
              </svg>{" "}
              One thread
            </div>
            Projects A + B
          </div>
          <div className="fp-cab" aria-hidden="true">
            <svg
              viewBox="-3 -20 224 122"
              fill="none"
              stroke="#1f6a58"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeWidth="2.7"
            >
              <path fill="#83b89a" d="M2 78V0Q2 -11 13 -11H65L79 -2H197Q209 -2 209 10V86Z" />
              <path
                fill="#b3ddba"
                d="M1 84L15 8Q17 -2 28 -2H206Q218 -2 216 10L205 84Q204 96 192 96H12Q-1 96 1 84Z"
              />
              <path stroke="#f0ffe8" d="M8 76L21 10Q22 4 31 4H206" />
              <text
                x="111"
                y="56"
                textAnchor="middle"
                stroke="none"
                fill="#195d50"
                style={{
                  font: "630 24px var(--display)",
                }}
              >
                Central
              </text>
            </svg>
          </div>
        </div>
        <div className="fp-between">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 12H22M15 5L22 12 15 19" />
          </svg>
        </div>
        <div className="fp-index">
          <span className="fp-fold"></span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 8V3Q2 1 4 1H15L22 8V23H2V8M15 1V8H22M7 13H17M7 17H14" />
          </svg>
          <b>AGENTS.md</b>
          <span>Central’s index</span>
        </div>
        <div className="fp-fork">
          <div className="fp-join" aria-hidden="true">
            <svg preserveAspectRatio="none" viewBox="0 0 100 200">
              <path d="M0 50H28Q42 50 42 64V136Q42 150 28 150H0 M42 100H100" />
              <path d="M14 43L4 50L14 57M14 143L4 150L14 157" />
              <circle cx="42" cy="100" r="3.2" />
            </svg>
            <svg preserveAspectRatio="none" viewBox="0 0 300 55">
              <path d="M72 0V9Q72 16 79 16H221Q228 16 228 9V0M150 16V55" />
              <path d="M66 9L72 2L78 9M222 9L228 2L234 9" />
              <circle cx="150" cy="16" r="2.5" />
            </svg>
          </div>
        </div>
        <div className="fp-projects">
          <div className="fp-repo">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 18V6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z" />
            </svg>
            <div>
              <b>Project A</b>
              <span>Code and notes</span>
            </div>
          </div>
          <div className="fp-repo">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 18V6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z" />
            </svg>
            <div>
              <b>Project B</b>
              <span>Code and notes</span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
