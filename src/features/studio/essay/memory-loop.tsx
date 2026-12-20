export function MemoryLoop() {
  return (
    <figure
      id="tv-memory-loop"
      lang="en"
      aria-label="StarLab summarizes conversations nightly. The weekly review proposes changes based on recurring feedback. I review the evidence and approve edits before other agents use my updated profile."
    >
      <figcaption>How I keep my profile up to date</figcaption>
      <div className="loop" role="list">
        <div className="step chat" role="listitem">
          <svg className="sketch" viewBox="0 0 120 80" aria-hidden="true">
            <g transform="matrix(1 .07 -.09 1 14 3)">
              <rect x="0" y="3" width="86" height="60" rx="6" className="back" />
              <rect width="86" height="60" rx="6" />
              <path d="M0 12H86" className="lines" />
              <g className="grey">
                <circle cx="7" cy="6" r="1.35" />
                <circle cx="12" cy="6" r="1.35" />
                <circle cx="17" cy="6" r="1.35" />
              </g>
              <path d="M43 19H77M51 24H77" className="lines" />
              <path d="M8 31H37M8 37H59M8 43H34M8 49H44" className="lines" />
            </g>
            <g transform="translate(49 39) rotate(-4 30 12)">
              <path
                className="shade"
                d="M7 0H53Q60 0 60 7V20Q60 27 53 27H47V34L37 27H7Q0 27 0 20V7Q0 0 7 0Z"
              />
              <path d="M10 10H50M10 17H35" className="mark" />
            </g>
          </svg>
          <div className="name">Conversations</div>
          <div className="label">Feedback and corrections</div>
          <span className="flow across" aria-hidden="true"></span>
        </div>
        <div className="step log" role="listitem">
          <svg className="sketch" viewBox="0 0 120 80" aria-hidden="true">
            <g transform="rotate(-10 53 43)">
              <rect x="16" y="10" width="58" height="60" rx="4" className="back" />
              <rect x="24" y="9" width="58" height="60" rx="4" />
            </g>
            <g transform="rotate(5 60 41)">
              <rect x="33" y="8" width="55" height="65" rx="4" className="back" />
              <rect x="32" y="6" width="55" height="65" rx="4" />
              <path className="mark" d="M43 18H59" />
              <path className="lines" d="M43 28H72M43 34H65M43 40H77M43 52H77M43 58H65" />
            </g>
            <path className="shade" d="M91 4A15.5 15.5 0 1 0 106 26Q96 30 89 23Q82 15 91 4Z" />
            <path
              className="solid"
              d="M101 6Q102 12 108 13Q102 14 101 20Q100 14 94 13Q100 12 101 6Z"
            />
          </svg>
          <div className="name">Nightly notes</div>
          <div className="label file">memory/daily/</div>
          <span className="flow across desktop" aria-hidden="true"></span>
          <span className="flow vertical mobile" aria-hidden="true"></span>
        </div>
        <div className="step week" role="listitem">
          <svg className="sketch" viewBox="0 0 120 80" aria-hidden="true">
            <g transform="matrix(1 .07 -.08 1 14 5)">
              <rect className="back" x="1" y="7" width="79" height="56" rx="5" />
              <rect y="4" width="79" height="56" rx="5" />
              <path d="M0 18V9Q0 4 5 4H74Q79 4 79 9V18Z" className="shade" />
              <path d="M14 0V9M39 0V9M64 0V9" className="mark" />
              <path
                className="lines"
                d="M9 28H15M23 28H29M37 28H43M51 28H57M65 28H71M9 39H15M23 39H29M37 39H43M9 50H15M23 50H29M37 50H43"
              />
              <path className="mark" d="M23 28H29M37 39H43M9 50H15" />
            </g>
            <path d="M92 57L106 69Q110 73 105 76Q102 77 100 74L86 61Z" className="shade" />
            <circle cx="77" cy="46" r="19" className="shade" />
            <circle cx="77" cy="46" r="15" />
            <path className="mark" d="M68 43H86M68 49H80" />
          </svg>
          <div className="name">Weekly review</div>
          <div className="label">Proposed edits</div>
          <span className="flow vertical" aria-hidden="true"></span>
        </div>
        <div className="step decide" role="listitem">
          <svg className="sketch" viewBox="0 0 120 80" aria-hidden="true">
            <g transform="matrix(1 .09 -.12 1 20 5)">
              <rect x="1" y="2" width="70" height="61" rx="4" className="back" />
              <rect width="70" height="61" rx="4" />
              <path className="lines" d="M11 13H48M11 20H33M11 37H58M11 44H48M11 51H58" />
              <path d="M7 16L53 11" fill="none" stroke="var(--accent)" strokeWidth="1.4" />
              <path className="mark" d="M11 29H46" />
            </g>
            <g transform="translate(63 40) rotate(-43)">
              <path d="M0 0L12 -5H52Q55 -5 55 -2V2Q55 5 52 5H12Z" className="shade" />
              <path d="M12 -5V5M44 -5V5M48 -5V5" className="mark" />
              <path d="M-1 0L6 -3V3Z" className="solid" />
            </g>
            <circle
              cx="87"
              cy="57"
              r="15"
              fill="var(--paper)"
              stroke="var(--accent)"
              strokeWidth="1.6"
            />
            <path className="mark" d="M79 57L85 63L96 51" style={{ strokeWidth: 2.8 }} />
          </svg>
          <div className="name">My review</div>
          <div className="label">Approved edits only</div>
          <span className="flow across reverse" aria-hidden="true"></span>
        </div>
        <div className="step shared" role="listitem">
          <svg className="sketch" viewBox="0 0 120 80" aria-hidden="true">
            <g transform="matrix(1 .06 -.06 1 12 0)">
              <path d="M2 58V15Q2 11 7 11H34L41 19H85Q90 19 90 24V62L7 64Z" className="back" />
              <g transform="rotate(-6 55 35)">
                <path className="face" d="M20 4H69L80 15V55H20Z" />
                <path className="back" d="M69 4V15H80Z" />
                <path className="mark" d="M28 15H58" />
                <path className="lines" d="M28 22H70M28 28H63" />
              </g>
              <path
                className="shade"
                d="M3 60L8 36Q9 32 14 32H48L54 26H94Q99 26 98 31L91 62Q90 67 84 67H10Q4 67 3 60Z"
              />
              <path
                className="solid"
                d="M51 33Q52 45 64 46Q52 47 51 59Q50 47 38 46Q50 45 51 33ZM63 32Q64 37 69 38Q64 39 63 44Q62 39 57 38Q62 37 63 32Z"
              />
            </g>
          </svg>
          <div className="name">Updated memory</div>
          <div className="label file">user-profile.md</div>
          <span className="flow across reverse desktop" aria-hidden="true"></span>
          <span className="flow vertical up mobile" aria-hidden="true"></span>
        </div>
        <div className="step next" role="listitem">
          <svg className="sketch" viewBox="0 0 120 80" aria-hidden="true">
            <g transform="matrix(1 .06 -.06 1 13 3)">
              <rect x="1" y="3" width="94" height="64" rx="5" className="back" />
              <rect width="94" height="64" rx="5" />
              <path d="M0 12H94" className="lines" />
              <g className="grey">
                <circle cx="7" cy="6" r="1.35" />
                <circle cx="12" cy="6" r="1.35" />
                <circle cx="17" cy="6" r="1.35" />
              </g>
              <path d="M10 23Q15 23 16 17Q17 23 22 23Q17 24 16 29Q15 24 10 23Z" className="solid" />
              <path className="mark" d="M27 21H83M27 27H64" />
              <path d="M27 38H80M27 44H73M27 50H81M27 56H49" className="lines" />
            </g>
          </svg>
          <div className="name">The next agent</div>
          <div className="label">Reads the file as needed</div>
          <span className="flow vertical up" aria-hidden="true"></span>
        </div>
      </div>
    </figure>
  );
}
