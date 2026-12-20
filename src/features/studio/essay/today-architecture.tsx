function Tile({ x, y, size, viewBox }: { x: number; y: number; size: number; viewBox: string }) {
  return (
    <svg
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox={viewBox}
      overflow="hidden"
      aria-hidden="true"
    >
      <use href="#clay-art" />
    </svg>
  );
}

function Label({
  x,
  y,
  fill = "#431927",
  font = "sans",
  size,
  weight = 500,
  children,
}: {
  x: number;
  y: number;
  fill?: string;
  font?: string;
  size: number;
  weight?: number;
  children: string;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontFamily={`var(--${font})`}
      fontSize={size}
      fontWeight={weight}
      textAnchor="middle"
    >
      {children}
    </text>
  );
}

export function Architecture() {
  return (
    <figure
      className="illustration fp harness"
      id="architecture"
      aria-labelledby="architecture-title"
    >
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <image id="clay-art" href="/notes/starlab/parts.webp" width="1152" height="864" />
        </defs>
      </svg>
      <div className="headline">
        <h3 id="architecture-title">Where StarLab fits</h3>
      </div>
      <div
        className="drawing art-architecture"
        role="img"
        aria-label="Codex and Antigravity use the same StarLab files. On the Mac mini, launchd starts Python jobs that write checked notes back to the repository. I archive originals in Drive, track tasks in Notion and review code on GitHub."
      >
        <svg
          className="scene desk"
          viewBox="0 0 730 551"
          width="730"
          height="551"
          data-scene="architecture"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <Tile x={112} y={1.5} size={75} viewBox="288 0 288 288" />
          <Tile x={179} y={4.5} size={73} viewBox="576 0 288 288" />
          <Tile x={510.5} y={2} size={74} viewBox="0 576 288 288" />
          <Label x={182.5} y={104} font="display" size={22} weight={645}>
            Agent harnesses
          </Label>
          <Label x={547.5} y={104} font="display" size={22} weight={645}>
            Mac mini
          </Label>
          <Label x={182.5} y={127} fill="#206854" size={17}>
            Codex · Antigravity
          </Label>
          <Label x={547.5} y={127} fill="#a7431e" size={17}>
            launchd
          </Label>
          <path
            d="M182.5 134V157"
            stroke="#206854"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(182.5 157) scale(1)">
            <path
              d="M-5 -7L0 0 5 -7"
              stroke="#206854"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M547.5 134V173"
            stroke="#a7431e"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(547.5 173) scale(1)">
            <path
              d="M-5 -7L0 0 5 -7"
              stroke="#a7431e"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M10 173Q10 161 21 161H341L359 179H709Q720 179 720 190V366Q720 380 706 380H24Q10 380 10 366Z"
            stroke="#206854"
            strokeWidth="2"
            fill="#b6dabb"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="18"
            y="189"
            width="694"
            height="183"
            rx="8"
            stroke="#206854"
            strokeWidth="1.7"
            fill="#fffcf3"
          />
          <Tile x={35.5} y={160.5} size={29} viewBox="864 576 288 288" />
          <text
            x="73"
            y="181"
            fill="#206854"
            fontFamily="var(--display)"
            fontSize="21"
            fontWeight="645"
            textAnchor="start"
          >
            StarLab
          </text>
          <Label x={365} y={215} fill="#206854" font="mono" size={16} weight={600}>
            Private Git repository
          </Label>
          <Tile x={148.5} y={224} size={68} viewBox="0 288 288 288" />
          <Tile x={508.5} y={219} size={78} viewBox="864 288 288 288" />
          <Label x={182.5} y={312} font="display" size={22} weight={645}>
            Shared context
          </Label>
          <Label x={547.5} y={312} font="display" size={22} weight={645}>
            Python workers
          </Label>
          <Label x={182.5} y={337} fill="#755147" size={16}>
            Instructions, skills &amp; memory
          </Label>
          <Label x={547.5} y={337} fill="#755147" size={16}>
            Collect, run &amp; verify
          </Label>
          <path
            d="M547.5 350V355Q547.5 361 539.5 361H191.5Q182.5 361 182.5 353V350"
            stroke="#206854"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(182.5 350) scale(1)">
            <path
              d="M-5 7L0 0 5 7"
              stroke="#206854"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <rect
            x="316"
            y="350"
            width="98"
            height="20"
            rx="2"
            stroke="none"
            strokeWidth="1.7"
            fill="#fffcf3"
          />
          <Label x={365} y={365} fill="#206854" size={16} weight={635}>
            Daily notes
          </Label>
          <path
            d="M365 380V404M121.667 419V414Q121.667 404 131.667 404H598.333Q608.333 404 608.333 414V419 M365 404V419"
            stroke="#ac7856"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(365 404) scale(0.714)">
            <path
              d="M0 -7L7 0 0 7 -7 0Z"
              stroke="#a7431e"
              strokeWidth="1.65"
              fill="#ffe2a2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(121.667 464) scale(0.82)">
            <path
              d="M-44 22V-23Q-44 -30 -36 -30H-16L-8 -22H35Q42 -22 42 -15V21Z"
              stroke="#51698d"
              strokeWidth="2"
              fill="#97afd5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="-36"
              y="-16"
              width="70"
              height="36"
              rx="3"
              stroke="#51698d"
              strokeWidth="1.7"
              fill="#fffcf4"
            />
            <path
              d="M-44 22L-38 -6Q-37 -12 -30 -12H41Q48 -12 46 -5L40 23Q39 29 33 29H-37Q-44 29 -44 22Z"
              stroke="#51698d"
              strokeWidth="2"
              fill="#c0d6f7"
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
            <path
              d="M-27 -1H-12"
              stroke="#51698d"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <Label x={121.667} y={517} size={18.5} weight={650}>
            Google Drive
          </Label>
          <Label x={121.667} y={539} fill="#755147" size={16}>
            Original files
          </Label>
          <g transform="translate(365 464) scale(0.86)">
            <path
              d="M-10 17V28H10V17M-20 28H20"
              stroke="#206854"
              strokeWidth="2.2"
              fill="#a6cfb2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="-42"
              y="-30"
              width="84"
              height="51"
              rx="6"
              stroke="#206854"
              strokeWidth="1.7"
              fill="#bfe2c4"
            />
            <rect
              x="-37"
              y="-25"
              width="74"
              height="41"
              rx="2"
              stroke="#206854"
              strokeWidth="1.7"
              fill="#fffcf4"
            />
            <path
              d="M-29 -16H-9M-29 -9H-18M-29 -2H-13M-29 5H-20"
              stroke="#ac7856"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0 -14H27M0 -5H14M0 4H26"
              stroke="#206854"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <Label x={365} y={517} size={18.5} weight={650}>
            Notion
          </Label>
          <Label x={365} y={539} fill="#755147" size={16}>
            Daily board
          </Label>
          <g transform="translate(608.333 464) scale(1.05)">
            <path
              d="M-12 -20V20M-12 11C-12 0 14 4 14 -11"
              stroke="#80548d"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="-12" cy="-20" r="6" stroke="#80548d" strokeWidth="2" fill="#ecd4ef" />
            <circle cx="-12" cy="20" r="6" stroke="#80548d" strokeWidth="2" fill="#ecd4ef" />
            <circle cx="14" cy="-13" r="6" stroke="#80548d" strokeWidth="2" fill="#ecd4ef" />
          </g>
          <Label x={608.333} y={517} size={18.5} weight={650}>
            GitHub
          </Label>
          <Label x={608.333} y={539} fill="#755147" size={16}>
            Code reviews
          </Label>
        </svg>
        <svg
          className="scene phone"
          viewBox="0 0 344 491"
          width="344"
          height="491"
          data-scene="architecture"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <Tile x={36.5} y={10.5} size={57} viewBox="288 0 288 288" />
          <Tile x={81} y={13} size={56} viewBox="576 0 288 288" />
          <Tile x={229} y={10} size={58} viewBox="0 576 288 288" />
          <Label x={86} y={89} font="display" size={17} weight={645}>
            Agent harnesses
          </Label>
          <Label x={258} y={89} font="display" size={17} weight={645}>
            Mac mini
          </Label>
          <Label x={86} y={108} fill="#206854" size={13.5}>
            Codex · Antigravity
          </Label>
          <Label x={258} y={108} fill="#a7431e" size={14}>
            launchd
          </Label>
          <path
            d="M86 114V139"
            stroke="#206854"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(86 139) scale(1)">
            <path
              d="M-5 -7L0 0 5 -7"
              stroke="#206854"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M258 114V155"
            stroke="#a7431e"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(258 155) scale(1)">
            <path
              d="M-5 -7L0 0 5 -7"
              stroke="#a7431e"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M10 155Q10 143 21 143H148L166 161H323Q334 161 334 172V342Q334 356 320 356H24Q10 356 10 342Z"
            stroke="#206854"
            strokeWidth="2"
            fill="#b6dabb"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="18"
            y="171"
            width="308"
            height="177"
            rx="8"
            stroke="#206854"
            strokeWidth="1.7"
            fill="#fffcf3"
          />
          <Tile x={22} y={145} size={24} viewBox="864 576 288 288" />
          <text
            x="52"
            y="163"
            fill="#206854"
            fontFamily="var(--display)"
            fontSize="17"
            fontWeight="645"
            textAnchor="start"
          >
            StarLab
          </text>
          <Label x={172} y={197} fill="#206854" font="mono" size={13} weight={600}>
            Private Git repository
          </Label>
          <Tile x={61} y={207} size={50} viewBox="0 288 288 288" />
          <Tile x={231} y={205} size={54} viewBox="864 288 288 288" />
          <Label x={86} y={276} font="display" size={16} weight={645}>
            Shared context
          </Label>
          <Label x={258} y={276} font="display" size={16} weight={645}>
            Python workers
          </Label>
          <Label x={86} y={295} fill="#755147" size={13.5}>
            Rules, skills,
          </Label>
          <Label x={258} y={295} fill="#755147" size={13.5}>
            Collect, run,
          </Label>
          <Label x={86} y={312} fill="#755147" size={13.5}>
            memory
          </Label>
          <Label x={258} y={312} fill="#755147" size={13.5}>
            verify
          </Label>
          <path
            d="M258 326V331Q258 337 250 337H95Q86 337 86 329V326"
            stroke="#206854"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(86 326) scale(1)">
            <path
              d="M-5 7L0 0 5 7"
              stroke="#206854"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <rect
            x="123"
            y="326"
            width="98"
            height="20"
            rx="2"
            stroke="none"
            strokeWidth="1.7"
            fill="#fffcf3"
          />
          <Label x={172} y={341} fill="#206854" size={13} weight={635}>
            Daily notes
          </Label>
          <path
            d="M172 356V380M57.333 395V390Q57.333 380 67.333 380H276.667Q286.667 380 286.667 390V395 M172 380V395"
            stroke="#ac7856"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(172 380) scale(0.714)">
            <path
              d="M0 -7L7 0 0 7 -7 0Z"
              stroke="#a7431e"
              strokeWidth="1.65"
              fill="#ffe2a2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(57.333 424) scale(0.57)">
            <path
              d="M-44 22V-23Q-44 -30 -36 -30H-16L-8 -22H35Q42 -22 42 -15V21Z"
              stroke="#51698d"
              strokeWidth="2"
              fill="#97afd5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="-36"
              y="-16"
              width="70"
              height="36"
              rx="3"
              stroke="#51698d"
              strokeWidth="1.7"
              fill="#fffcf4"
            />
            <path
              d="M-44 22L-38 -6Q-37 -12 -30 -12H41Q48 -12 46 -5L40 23Q39 29 33 29H-37Q-44 29 -44 22Z"
              stroke="#51698d"
              strokeWidth="2"
              fill="#c0d6f7"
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
            <path
              d="M-27 -1H-12"
              stroke="#51698d"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <Label x={57.333} y={463} size={15} weight={650}>
            Drive
          </Label>
          <Label x={57.333} y={481} fill="#755147" size={13}>
            Originals
          </Label>
          <g transform="translate(172 424) scale(0.58)">
            <path
              d="M-10 17V28H10V17M-20 28H20"
              stroke="#206854"
              strokeWidth="2.2"
              fill="#a6cfb2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="-42"
              y="-30"
              width="84"
              height="51"
              rx="6"
              stroke="#206854"
              strokeWidth="1.7"
              fill="#bfe2c4"
            />
            <rect
              x="-37"
              y="-25"
              width="74"
              height="41"
              rx="2"
              stroke="#206854"
              strokeWidth="1.7"
              fill="#fffcf4"
            />
            <path
              d="M-29 -16H-9M-29 -9H-18M-29 -2H-13M-29 5H-20"
              stroke="#ac7856"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0 -14H27M0 -5H14M0 4H26"
              stroke="#206854"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <Label x={172} y={463} size={15} weight={650}>
            Notion
          </Label>
          <Label x={172} y={481} fill="#755147" size={13}>
            Tasks
          </Label>
          <g transform="translate(286.667 424) scale(0.73)">
            <path
              d="M-12 -20V20M-12 11C-12 0 14 4 14 -11"
              stroke="#80548d"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="-12" cy="-20" r="6" stroke="#80548d" strokeWidth="2" fill="#ecd4ef" />
            <circle cx="-12" cy="20" r="6" stroke="#80548d" strokeWidth="2" fill="#ecd4ef" />
            <circle cx="14" cy="-13" r="6" stroke="#80548d" strokeWidth="2" fill="#ecd4ef" />
          </g>
          <Label x={286.667} y={463} size={15} weight={650}>
            GitHub
          </Label>
          <Label x={286.667} y={481} fill="#755147" size={13}>
            Reviews
          </Label>
        </svg>
      </div>
    </figure>
  );
}
