export function SharedRules() {
  return (
    <figure
      id="tv-rule-links"
      lang="en"
      aria-label="Shared instructions in StarLab with one extra rule for Antigravity."
    >
      <div className="keys">
        <div className="legend">
          <span className="stroke"></span>Symbolic link
        </div>
      </div>
      <div id="tv-config-output">
        <div className="flow primary">
          <div className="sources">
            <div className="source" role="group" aria-label="Codex, example link">
              <img
                className="mark"
                alt=""
                width="24"
                height="24"
                src="/notes/starlab/logos/codex.svg"
              />
              <div>
                <div className="name">Codex</div>
                <span className="path">~/.codex/AGENTS.md</span>
              </div>
            </div>
            <div className="source" role="group" aria-label="Claude Code, example link">
              <img
                className="mark"
                alt=""
                width="24"
                height="24"
                src="/notes/starlab/logos/claude.svg"
              />
              <div>
                <div className="name">Claude Code</div>
                <span className="path">~/.claude/CLAUDE.md</span>
              </div>
            </div>
          </div>
          <div className="join" aria-hidden="true">
            <svg viewBox="0 0 120 180" preserveAspectRatio="none" className="across">
              <path
                className="paired"
                d="M0 45H32Q43 45 43 56V79Q43 90 54 90H119M0 135H32Q43 135 43 124V101Q43 90 54 90"
              />
            </svg>
            <svg viewBox="0 0 45 180" preserveAspectRatio="none" className="down">
              <path className="paired" d="M0 45H25Q35 45 35 55V179M0 135H35" />
            </svg>
            <span className="arrow"></span>
          </div>
          <div className="target">
            <svg className="drawing" viewBox="0 0 188 141" aria-hidden="true">
              <g transform="matrix(1 .09 -.06 1 15 3)">
                <path
                  className="back"
                  d="M7 105V25Q7 18 14 18H51Q55 18 57 21L63 28H148Q154 28 154 34V109H7Z"
                />
                <g transform="rotate(-9 84 68)">
                  <path className="shadow" d="M37 9H125L139 24V99H37Z" />
                  <path className="paper" d="M35 6H123L137 21V96H35Z" />
                  <path className="shadow" d="M123 6V21H137Z" />
                  <path className="important" d="M46 19H80M46 24H69" />
                  <path
                    className="notes"
                    d="M47 35H53V41H47ZM60 38H122 M47 47H53V53H47ZM60 50H114 M47 59H53V65H47ZM60 62H107"
                  />
                  <path className="important" d="M48 37L50.5 40L55 34M48 49L50.5 52L55 46" />
                </g>
                <path
                  className="back"
                  d="M7 102V45L18 59H153L157 103Q158 117 144 117H20Q7 117 7 102Z"
                />
                <path
                  className="front"
                  d="M10 108L18 62Q19 56 26 56H71Q76 56 80 52L86 47H159Q165 47 164 54L155 105Q154 116 145 116H19Q9 116 10 108Z"
                />
                <path d="M14 103L21 63Q22 59 27 59H72" fill="none" stroke="var(--background)" />
                <g transform="translate(87 85) skewX(-8)">
                  <path
                    className="brand"
                    d="M0 -19Q1.8 -3 18 0Q2.5 2 0 19Q-2 3 -18 0Q-2 -2 0 -19Z M15 -15Q16 -9 22 -8Q16 -7 15 -1Q14 -7 8 -8Q14 -9 15 -15Z"
                  />
                </g>
              </g>
            </svg>
            <div className="name">Shared rules</div>
            <span className="path">config/global.AGENTS.md</span>
          </div>
        </div>
        <div className="variants">
          <div className="flow special">
            <div className="sources">
              <div className="source ag" role="group" aria-label="Antigravity, example link">
                <img
                  className="mark"
                  alt=""
                  width="24"
                  height="24"
                  src="/notes/starlab/logos/antigravity.svg"
                />
                <div>
                  <div className="name">Antigravity</div>
                  <span className="path">~/.gemini/GEMINI.md</span>
                </div>
              </div>
            </div>
            <div className="join" aria-hidden="true">
              <svg viewBox="0 0 120 100" preserveAspectRatio="none" className="across">
                <path d="M0 50H119" />
              </svg>
              <svg viewBox="0 0 45 64" preserveAspectRatio="none" className="down">
                <path d="M0 32H26Q35 32 35 41V64" />
              </svg>
              <span className="arrow"></span>
            </div>
            <div className="target">
              <svg className="drawing" viewBox="0 0 105 88" aria-hidden="true">
                <g transform="rotate(-6 53 43)">
                  <path className="shadow" d="M25 10H71L84 23V82H25Z" />
                  <path className="paper" d="M22 6H68L81 19V78H22Z" />
                  <path className="shadow" d="M68 6V19H81Z" />
                  <path
                    className="base"
                    d="M30 19H53M30 29H35V34H30ZM41 31H70M30 41H35V46H30ZM41 43H66"
                  />
                  <path className="notes" d="M30 54H72" />
                  <path className="added" d="M29 64H37M33 60V68M42 64H72" />
                </g>
              </svg>
              <div className="name">Shared rules + one extra rule</div>
              <span className="path">config/antigravity.AGENTS.md</span>
            </div>
          </div>
          <div className="excerpt">
            <span className="flag">
              <span className="add" aria-hidden="true">
                +
              </span>
              Antigravity only
            </span>
            <span className="rule">Record the path of each SKILL.md used.</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
