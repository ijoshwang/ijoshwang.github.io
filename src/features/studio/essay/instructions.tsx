export function Instructions() {
  return (
    <figure className="figure support fp fp-57" data-figure="57" aria-label="On my MacBook">
      <div className="fp-head">On my MacBook</div>
      <div className="fp-files">
        <div className="fp-sources">
          <div className="fp-file">
            <img
              className="fp-logo fp-codex"
              alt=""
              width="36"
              height="36"
              src="/notes/starlab/logos/codex.svg"
            />
            <div>
              <b>Codex</b>
              <code>~/.codex/AGENTS.md</code>
            </div>
          </div>
          <div className="fp-file">
            <img
              className="fp-logo fp-antigravity"
              alt=""
              width="36"
              height="36"
              src="/notes/starlab/logos/antigravity.svg"
            />
            <div>
              <b>Antigravity</b>
              <code>~/.gemini/GEMINI.md</code>
            </div>
          </div>
        </div>
        <div className="fp-links">
          <div className="fp-join" aria-hidden="true">
            <svg preserveAspectRatio="none" viewBox="0 0 100 200">
              <path d="M0 50H28Q42 50 42 64V136Q42 150 28 150H0 M42 100H96" />
              <path d="M90 93L96 100L90 107" />
              <circle cx="42" cy="100" r="3.2" />
            </svg>
            <svg preserveAspectRatio="none" viewBox="0 0 300 55">
              <path d="M72 0V9Q72 16 79 16H221Q228 16 228 9V0M150 16V52" />
              <path d="M144 46L150 52L156 46" />
              <circle cx="150" cy="16" r="2.5" />
            </svg>
          </div>
          <span>Symlinks</span>
        </div>
        <div className="fp-destination">
          <div className="fp-document">
            <span className="fp-fold"></span>
            <b>Global instructions</b>
            <code>config/global.AGENTS.md</code>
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
              <svg
                x="68"
                y="6"
                width="84"
                height="84"
                viewBox="864 576 288 288"
                style={{
                  overflow: "hidden",
                }}
              >
                <image href="/notes/starlab/parts.webp" width="1152" height="864" />
              </svg>
            </svg>
          </div>
          <b>StarLab</b>
        </div>
      </div>
    </figure>
  );
}
