export function HarnessFiles() {
  return (
    <figure
      id="tv-harnesses"
      lang="en"
      aria-label="Selected global files and folders in Codex, the Antigravity App and Claude Code. Each tree uses default home directory paths."
    >
      <svg className="plates" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <symbol id="tv-h-folder" viewBox="0 0 24 24">
            <path
              d="M2 6Q2 4 4 4H9L11.6 6.7H20Q22 6.7 22 9V18Q22 20 20 20H4Q2 20 2 18Z"
              strokeLinejoin="round"
            />
          </symbol>
          <symbol id="tv-h-doc" viewBox="0 0 24 24">
            <path d="M5 3h10l4 4v14H5ZM14 3v5h5M8.5 12h7M8.5 16h5" />
          </symbol>
          <symbol id="tv-h-skill" viewBox="0 0 24 24">
            <path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm6 4-3 3 3 3m6-6 3 3-3 3" />
          </symbol>
          <symbol id="tv-h-mcp" viewBox="0 0 24 24">
            <path d="M9 7V3m6 4V3M6 7h12v3a6 6 0 0 1-12 0Zm-1 0h14m-7 9v2.5a2.5 2.5 0 0 0 2.5 2.5H18" />
          </symbol>
        </defs>
      </svg>
      <div className="headline">
        <h3>Where each harness looks</h3>
        <span className="home">
          <span className="file">~/</span> Home folder
        </span>
      </div>
      <div className="key">
        <span>
          <svg className="tagicon doc" aria-hidden="true">
            <use href="#tv-h-doc" />
          </svg>{" "}
          Instructions
        </span>
        <span>
          <svg className="tagicon skill" aria-hidden="true">
            <use href="#tv-h-skill" />
          </svg>{" "}
          Skills
        </span>
        <span>
          <svg className="tagicon mcp" aria-hidden="true">
            <use href="#tv-h-mcp" />
          </svg>{" "}
          MCP settings
        </span>
      </div>
      <div className="layout mainpaths">
        <div className="group" role="group" aria-label="Codex">
          <div className="brand">
            <img
              className="mark"
              alt=""
              width="24"
              height="24"
              src="/notes/starlab/logos/codex.svg"
            />
            Codex
          </div>
          <div className="tree">
            <div className="root">
              <svg aria-hidden="true">
                <use href="#tv-h-folder" />
              </svg>
              ~/.codex/
            </div>
            <div className="path-leaf">
              <span className="withmark doc" aria-label="AGENTS.override.md · Instructions">
                AGENTS.override.md
                <svg className="tagicon doc" aria-hidden="true">
                  <use href="#tv-h-doc" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">
              <span className="withmark doc" aria-label="AGENTS.md · Instructions">
                AGENTS.md
                <svg className="tagicon doc" aria-hidden="true">
                  <use href="#tv-h-doc" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">
              <span className="withmark mcp" aria-label="config.toml · MCP settings">
                config.toml
                <svg className="tagicon mcp" aria-hidden="true">
                  <use href="#tv-h-mcp" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">rules/*.rules</div>
            <div className="path-leaf">agents/*.toml</div>
            <div className="path-leaf">hooks.json</div>
            <div className="path-leaf">memories/</div>
            <div className="path-leaf">memories_v2/</div>
          </div>
          <div className="tree secondary">
            <div className="root">
              <svg aria-hidden="true">
                <use href="#tv-h-folder" />
              </svg>
              ~/.agents/
            </div>
            <div className="path-leaf">
              <span className="withmark skill" aria-label="skills/ · Skills">
                skills/
                <svg className="tagicon skill" aria-hidden="true">
                  <use href="#tv-h-skill" />
                </svg>
              </span>
            </div>
          </div>
        </div>
        <div className="group" role="group" aria-label="Antigravity App">
          <div className="brand">
            <img
              className="mark"
              alt=""
              width="24"
              height="24"
              src="/notes/starlab/logos/antigravity.svg"
            />
            <span>
              Antigravity <span className="minor">App</span>
            </span>
          </div>
          <div className="tree">
            <div className="root">
              <svg aria-hidden="true">
                <use href="#tv-h-folder" />
              </svg>
              ~/.gemini/
            </div>
            <div className="path-leaf">
              <span className="withmark doc" aria-label="AGENTS.md · Instructions">
                AGENTS.md
                <svg className="tagicon doc" aria-hidden="true">
                  <use href="#tv-h-doc" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">
              <span className="withmark doc" aria-label="GEMINI.md · Instructions">
                GEMINI.md
                <svg className="tagicon doc" aria-hidden="true">
                  <use href="#tv-h-doc" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">
              config/
              <div className="path-leaf">
                <span className="withmark doc" aria-label="AGENTS.md · Instructions">
                  AGENTS.md
                  <svg className="tagicon doc" aria-hidden="true">
                    <use href="#tv-h-doc" />
                  </svg>
                </span>
              </div>
              <div className="path-leaf">
                <span className="withmark doc" aria-label="GEMINI.md · Instructions">
                  GEMINI.md
                  <svg className="tagicon doc" aria-hidden="true">
                    <use href="#tv-h-doc" />
                  </svg>
                </span>
              </div>
              <div className="path-leaf">
                <span className="withmark doc" aria-label="rules/*.md · Instructions">
                  rules/*.md
                  <svg className="tagicon doc" aria-hidden="true">
                    <use href="#tv-h-doc" />
                  </svg>
                </span>
              </div>
              <div className="path-leaf">
                <span className="withmark skill" aria-label="skills/ · Skills">
                  skills/
                  <svg className="tagicon skill" aria-hidden="true">
                    <use href="#tv-h-skill" />
                  </svg>
                </span>
              </div>
              <div className="path-leaf">
                <span className="withmark mcp" aria-label="mcp_config.json · MCP settings">
                  mcp_config.json
                  <svg className="tagicon mcp" aria-hidden="true">
                    <use href="#tv-h-mcp" />
                  </svg>
                </span>
              </div>
              <div className="path-leaf">agents/</div>
              <div className="path-leaf">hooks.json</div>
              <div className="path-leaf">plugins/</div>
            </div>
          </div>
          <div className="tree secondary">
            <div className="root">
              <svg aria-hidden="true">
                <use href="#tv-h-folder" />
              </svg>
              ~/.agents/
            </div>
            <div className="path-leaf">
              <span className="withmark skill" aria-label="skills/ · Skills">
                skills/
                <svg className="tagicon skill" aria-hidden="true">
                  <use href="#tv-h-skill" />
                </svg>
              </span>
            </div>
          </div>
        </div>
        <div className="group" role="group" aria-label="Claude Code">
          <div className="brand">
            <img
              className="mark"
              alt=""
              width="24"
              height="24"
              src="/notes/starlab/logos/claude.svg"
            />
            Claude Code
          </div>
          <div className="tree">
            <div className="root">
              <svg aria-hidden="true">
                <use href="#tv-h-folder" />
              </svg>
              ~/.claude/
            </div>
            <div className="path-leaf">
              <span className="withmark doc" aria-label="CLAUDE.md · Instructions">
                CLAUDE.md
                <svg className="tagicon doc" aria-hidden="true">
                  <use href="#tv-h-doc" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">
              <span className="withmark doc" aria-label="rules/*.md · Instructions">
                rules/*.md
                <svg className="tagicon doc" aria-hidden="true">
                  <use href="#tv-h-doc" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">settings.json</div>
            <div className="path-leaf">
              <span className="withmark skill" aria-label="skills/ · Skills">
                skills/
                <svg className="tagicon skill" aria-hidden="true">
                  <use href="#tv-h-skill" />
                </svg>
              </span>
            </div>
            <div className="path-leaf">agents/*.md</div>
            <div className="path-leaf">plugins/</div>
          </div>
          <div className="tree secondary">
            <div className="root">
              <svg aria-hidden="true">
                <use href="#tv-h-folder" />
              </svg>
              ~/
            </div>
            <div className="path-leaf">
              <span className="withmark mcp" aria-label=".claude.json · MCP settings">
                .claude.json
                <svg className="tagicon mcp" aria-hidden="true">
                  <use href="#tv-h-mcp" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="caption">
        <span>Selected global paths · December 2026</span>
        <span>Some files appear only after setup.</span>
      </div>
    </figure>
  );
}
