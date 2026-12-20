import { treePose } from "./tree-pose";

// The same landmarks are drawn at build time and animated in place on scroll.
export function NarrowTree({ stage }: { stage: number }) {
  const pattern = "thought-narrow-" + stage;
  const pose = treePose(stage, true);
  // Keep the space in the article fixed while the reader replays or compares stages.
  const height = [504, 464, 412, 360, 360][stage];
  return (
    <svg
      className="view narrow"
      data-look="A"
      data-draw="viewport"
      {...pose.viewport}
      style={{ aspectRatio: `374 / ${height}` }}
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id={pattern} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.05" fill="#dc8b53" />
        </pattern>
      </defs>
      <g data-draw="path" {...pose.path}>
        <path
          d="M78 308Q189 16.903999999999996 300 221.808"
          fill="none"
          stroke="#1f6a58"
          strokeWidth="1.8"
          strokeDasharray="3 6"
        />
      </g>
      <path
        data-draw="shadow"
        {...pose.shadow}
        transform="translate(5 8)"
        fill={`url(#${pattern})`}
        opacity="0.76"
      />
      <path data-draw="cloud" {...pose.cloud} fill="#fffdf6" stroke="#60302a" strokeWidth="1.768" />
      <g data-draw="flow" {...pose.flow}>
        <path data-draw="stem" {...pose.stem} fill="none" stroke="#854530" strokeWidth="1.32" />
        <g data-draw="introTip" {...pose.introTip}>
          <g transform="translate(0 0) rotate(90) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
        </g>
        <g data-draw="stemEnd" {...pose.stemEnd}>
          <g transform="translate(0 0) rotate(90) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
        </g>
        <g data-draw="work" {...pose.work}>
          <rect
            x="115.256"
            y="133.038"
            width="31.488000000000003"
            height="14.396"
            rx="3"
            fill="#fffdf6"
            stroke="none"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            x="131"
            y="144.1064"
            fontSize="11.8"
            fontWeight="550"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            Work
          </text>
        </g>
        <g data-draw="next" {...pose.next}>
          <path d="M108 185V213" fill="none" stroke="#854530" strokeWidth="1.32" />
          <g transform="translate(108 213) rotate(90) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <g data-draw="oldDown" {...pose.oldDown}>
            <rect
              x="76.442"
              y="193.038"
              width="25.116000000000003"
              height="14.396"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="89"
              y="204.1064"
              fontSize="11.8"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              Yes
            </text>
          </g>
        </g>
        <g data-draw="lastLink" {...pose.lastLink}>
          <path d="M108 245V274" fill="none" stroke="#854530" strokeWidth="1.32" />
          <g transform="translate(108 274) rotate(90) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <rect
            x="76.442"
            y="253.538"
            width="25.116000000000003"
            height="14.396"
            rx="3"
            fill="#fffdf6"
            stroke="none"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            x="89"
            y="264.6064"
            fontSize="11.8"
            fontWeight="550"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            Yes
          </text>
        </g>
        <g data-draw="loopEnd" {...pose.loopEnd}>
          <path d="M293 245V254.5q0 6-6 6H108" fill="none" stroke="#854530" strokeWidth="1.32" />
          <g transform="translate(118 260.5) rotate(180) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <circle cx="108" cy="260.5" r="2.65" fill="#854530" stroke="none" strokeWidth="2" />
        </g>
        <g data-draw="base" {...pose.base}>
          <rect
            x="238.5"
            y="334"
            width="109"
            height="30"
            rx="7"
            fill="#ffe19a"
            stroke="#cd792e"
            strokeWidth="1.13"
          />
          <text
            textAnchor="middle"
            x="293"
            y="353.5588"
            fontSize="13.1"
            fontWeight="700"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            New thread
          </text>
          <path d="M108 306V340q0 9 9 9H234.5" fill="none" stroke="#854530" strokeWidth="1.32" />
          <g transform="translate(234.5 349) rotate(0) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <rect
            x="80.628"
            y="320.538"
            width="18.744"
            height="14.396"
            rx="3"
            fill="#fffdf6"
            stroke="none"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            x="90"
            y="331.6064"
            fontSize="11.8"
            fontWeight="550"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            No
          </text>
        </g>
        <g data-draw="line0" {...pose.line0}>
          <path
            d="M180 110H234.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.32"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag0" {...pose.tag0}>
            <rect
              x="191.506"
              y="103.038"
              width="31.488000000000003"
              height="14.396"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="207.25"
              y="114.1064"
              fontSize="11.8"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              Chat
            </text>
            <g transform="translate(234.5 110) rotate(0) scale(1)">
              <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
            </g>
          </g>
        </g>
        <g data-draw="out0" {...pose.out0}>
          <rect
            x="238.5"
            y="95"
            width="109"
            height="30"
            rx="7"
            fill="#fffcf5"
            stroke="#d0aa83"
            strokeWidth="1.13"
          />
          <text
            textAnchor="middle"
            x="293"
            y="114.5588"
            fontSize="13.1"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Open Chat
          </text>
        </g>
        <g data-draw="choice0" {...pose.choice0}>
          <g data-draw="oldZero" {...pose.oldZero}>
            <rect
              x="-72"
              y="-15"
              width="144"
              height="30"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.25"
            />
            <g transform="translate(-62 0) rotate(0) scale(1)">
              <path
                d="M0 -4.25L4.25 0 0 4.25 -4.25 0Z"
                fill="none"
                stroke="#a9401d"
                strokeWidth="1.25"
              />
            </g>
            <text
              textAnchor="middle"
              x="6"
              y="4.5588"
              fontSize="13.1"
              fontWeight="605"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#7d3118"
            >
              Chat or Work?
            </text>
          </g>
          <g data-draw="newZero" {...pose.newZero}>
            <rect
              x="-56.5"
              y="-14.5"
              width="113"
              height="29"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.15"
            />
            <g transform="translate(-46.5 0) rotate(0) scale(0.79)">
              <path d="M0 -5 5 0 0 5-5 0Z" fill="none" stroke="#a9401d" strokeWidth="1.3" />
            </g>
            <text
              textAnchor="middle"
              x="6"
              y="4.1934"
              fontSize="12.05"
              fontWeight="630"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#7d3118"
            >
              Chat or Work?
            </text>
          </g>
        </g>
        <g data-draw="line1" {...pose.line1}>
          <path
            d="M185 170H234.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.32"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag1" {...pose.tag1}>
            <g data-draw="oldTag" {...pose.oldTag}>
              <rect
                x="200.378"
                y="163.038"
                width="18.744"
                height="14.396"
                rx="3"
                fill="#fffdf6"
                stroke="none"
                strokeWidth="2"
              />
              <text
                textAnchor="middle"
                x="209.75"
                y="174.1064"
                fontSize="11.8"
                fontWeight="550"
                letterSpacing="-.02em"
                style={{
                  fontFamily: "var(--sans)",
                }}
                fill="#854530"
              >
                No
              </text>
            </g>
            <g data-draw="currentTag" {...pose.currentTag}>
              <rect
                x="194.006"
                y="163.038"
                width="31.488000000000003"
                height="14.396"
                rx="3"
                fill="#fffdf6"
                stroke="none"
                strokeWidth="2"
              />
              <text
                textAnchor="middle"
                x="209.75"
                y="174.1064"
                fontSize="11.8"
                fontWeight="550"
                letterSpacing="-.02em"
                style={{
                  fontFamily: "var(--sans)",
                }}
                fill="#854530"
              >
                None
              </text>
            </g>
            <g transform="translate(234.5 170) rotate(0) scale(1)">
              <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
            </g>
          </g>
        </g>
        <g data-draw="out1" {...pose.out1}>
          <g data-draw="beforeBot" {...pose.beforeBot}>
            <rect
              x="238.5"
              y="155"
              width="109"
              height="30"
              rx="7"
              fill="#fffcf5"
              stroke="#d0aa83"
              strokeWidth="1.13"
            />
            <text
              textAnchor="middle"
              x="293"
              y="174.5588"
              fontSize="13.1"
              fontWeight="535"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#431927"
            >
              One-off task
            </text>
          </g>
          <g data-draw="bot" {...pose.bot}>
            <rect
              x="238.5"
              y="155"
              width="109"
              height="30"
              rx="7"
              fill="#fffcf5"
              stroke="#d0aa83"
              strokeWidth="1.13"
            />
            <text
              textAnchor="middle"
              x="293"
              y="174.5588"
              fontSize="13.1"
              fontWeight="535"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#431927"
            >
              Just ask
            </text>
          </g>
        </g>
        <g data-draw="choice1" {...pose.choice1}>
          <g data-draw="oldOne" {...pose.oldOne}>
            <rect
              x="-77"
              y="-15"
              width="154"
              height="30"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.25"
            />
            <g transform="translate(-67 0) rotate(0) scale(1)">
              <path
                d="M0 -4.25L4.25 0 0 4.25 -4.25 0Z"
                fill="none"
                stroke="#a9401d"
                strokeWidth="1.25"
              />
            </g>
            <g data-draw="old" {...pose.old}>
              <text
                textAnchor="middle"
                x="6"
                y="4.5588"
                fontSize="13.1"
                fontWeight="605"
                letterSpacing="-.02em"
                style={{
                  fontFamily: "var(--sans)",
                }}
                fill="#7d3118"
              >
                Project work?
              </text>
            </g>
            <g data-draw="current" {...pose.current}>
              <text
                textAnchor="middle"
                x="6"
                y="4.5588"
                fontSize="13.1"
                fontWeight="605"
                letterSpacing="-.02em"
                style={{
                  fontFamily: "var(--sans)",
                }}
                fill="#7d3118"
              >
                Which project?
              </text>
            </g>
          </g>
          <g data-draw="newOne" {...pose.newOne}>
            <rect
              x="-56.5"
              y="-14.5"
              width="113"
              height="29"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.15"
            />
            <g transform="translate(-46.5 0) rotate(0) scale(0.79)">
              <path d="M0 -5 5 0 0 5-5 0Z" fill="none" stroke="#a9401d" strokeWidth="1.3" />
            </g>
            <text
              textAnchor="middle"
              x="6"
              y="4.1934"
              fontSize="12.05"
              fontWeight="630"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#7d3118"
            >
              Which project?
            </text>
          </g>
        </g>
        <g data-draw="line2" {...pose.line2}>
          <path
            d="M181 230H234.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.32"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag2" {...pose.tag2}>
            <rect
              x="198.378"
              y="223.038"
              width="18.744"
              height="14.396"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="207.75"
              y="234.1064"
              fontSize="11.8"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              No
            </text>
            <g transform="translate(234.5 230) rotate(0) scale(1)">
              <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
            </g>
          </g>
        </g>
        <g data-draw="out2" {...pose.out2}>
          <rect
            x="238.5"
            y="215"
            width="109"
            height="30"
            rx="7"
            fill="#fffcf5"
            stroke="#d0aa83"
            strokeWidth="1.13"
          />
          <text
            textAnchor="middle"
            x="293"
            y="234.5588"
            fontSize="13.1"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Switch projects
          </text>
        </g>
        <g data-draw="choice2" {...pose.choice2}>
          <rect
            x="-73"
            y="-15"
            width="146"
            height="30"
            rx="7"
            fill="#fff1d6"
            stroke="#bc6229"
            strokeWidth="1.25"
          />
          <g transform="translate(-63 0) rotate(0) scale(1)">
            <path
              d="M0 -4.25L4.25 0 0 4.25 -4.25 0Z"
              fill="none"
              stroke="#a9401d"
              strokeWidth="1.25"
            />
          </g>
          <text
            textAnchor="middle"
            x="6"
            y="4.5588"
            fontSize="13.1"
            fontWeight="605"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#7d3118"
          >
            Right project?
          </text>
        </g>
        <g data-draw="line3" {...pose.line3}>
          <path
            d="M185 291H234.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.32"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag3" {...pose.tag3}>
            <rect
              x="197.192"
              y="284.038"
              width="25.116000000000003"
              height="14.396"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="209.75"
              y="295.1064"
              fontSize="11.8"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              Yes
            </text>
            <g transform="translate(234.5 291) rotate(0) scale(1)">
              <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
            </g>
          </g>
        </g>
        <g data-draw="out3" {...pose.out3}>
          <rect
            x="238.5"
            y="276"
            width="109"
            height="30"
            rx="7"
            fill="#fffcf5"
            stroke="#d0aa83"
            strokeWidth="1.13"
          />
          <text
            textAnchor="middle"
            x="293"
            y="295.5588"
            fontSize="13.1"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Resume it
          </text>
        </g>
        <g data-draw="choice3" {...pose.choice3}>
          <rect
            x="-77"
            y="-15"
            width="154"
            height="30"
            rx="7"
            fill="#fff1d6"
            stroke="#bc6229"
            strokeWidth="1.25"
          />
          <g transform="translate(-67 0) rotate(0) scale(1)">
            <path
              d="M0 -4.25L4.25 0 0 4.25 -4.25 0Z"
              fill="none"
              stroke="#a9401d"
              strokeWidth="1.25"
            />
          </g>
          <text
            textAnchor="middle"
            x="6"
            y="4.5588"
            fontSize="13.1"
            fontWeight="605"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#7d3118"
          >
            Related thread?
          </text>
        </g>
        <g data-draw="early" {...pose.early}>
          <path d="M134.5 130H166.5" fill="none" stroke="#854530" strokeWidth="1.32" />
          <text
            textAnchor="middle"
            x="150.5"
            y="123.654"
            fontSize="10.5"
            fontWeight="590"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            Chat
          </text>
          <g transform="translate(166.5 130) rotate(0) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <rect
            x="169.5"
            y="115.5"
            width="79"
            height="29"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.06"
          />
          <text
            textAnchor="middle"
            x="209"
            y="134.0716"
            fontSize="11.700000000000001"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Open Chat
          </text>
        </g>
        <g data-draw="task" {...pose.task}>
          <path d="M134.5 244H166.5" fill="none" stroke="#854530" strokeWidth="1.32" />
          <text
            textAnchor="middle"
            x="150.5"
            y="237.654"
            fontSize="10.5"
            fontWeight="590"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            None
          </text>
          <g transform="translate(166.5 244) rotate(0) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <path d="M78 258.5V292" fill="none" stroke="#854530" strokeWidth="1.32" />
          <g transform="translate(78 292) rotate(90) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
          <path d="M133.5 308H166.5" fill="none" stroke="#854530" strokeWidth="1.32" />
          <g transform="translate(166.5 308) rotate(0) scale(1)">
            <path d="M-4.4 -4.4L0 0l-4.4 4.4" fill="none" stroke="#854530" strokeWidth="1.32" />
          </g>
        </g>
        <g data-draw="casual" {...pose.casual}>
          <rect
            x="169.5"
            y="229.5"
            width="79"
            height="29"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.06"
          />
          <text
            textAnchor="middle"
            x="209"
            y="248.0716"
            fontSize="11.700000000000001"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            One-off task
          </text>
        </g>
        <g data-draw="simple" {...pose.simple}>
          <rect
            x="169.5"
            y="229.5"
            width="79"
            height="29"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.06"
          />
          <text
            textAnchor="middle"
            x="209"
            y="248.0716"
            fontSize="11.700000000000001"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Just ask
          </text>
        </g>
        <g data-draw="direct" {...pose.direct}>
          <rect
            x="169.5"
            y="293.5"
            width="79"
            height="29"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.06"
          />
          <text
            textAnchor="middle"
            x="209"
            y="312.0716"
            fontSize="11.700000000000001"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Name it
          </text>
        </g>
        <g data-draw="relay" {...pose.relay}>
          <rect
            x="169.5"
            y="293.5"
            width="79"
            height="29"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.06"
          />
          <text
            textAnchor="middle"
            x="209"
            y="312.0716"
            fontSize="11.700000000000001"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Tell my dot
          </text>
        </g>
        <g data-draw="contact" {...pose.contact}>
          <path d="M78 185H272.35" fill="none" stroke="#1f6a58" strokeWidth="1.7" />
          <circle cx="78" cy="185" r="2.7" fill="#1f6a58" stroke="none" strokeWidth="2" />
          <g transform="translate(272.35 185) rotate(0) scale(1)">
            <path d="M-5-5 0 0-5 5" fill="none" stroke="#1f6a58" strokeWidth="1.62" />
          </g>
          <g data-draw="workLabel" {...pose.workLabel}>
            <text
              textAnchor="middle"
              x="144"
              y="176.1934"
              fontSize="12.05"
              fontWeight="640"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#1f6a58"
            >
              Work
            </text>
          </g>
          <g data-draw="dotLabel" {...pose.dotLabel}>
            <text
              textAnchor="middle"
              x="151"
              y="177.1934"
              fontSize="12.05"
              fontWeight="640"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#1f6a58"
            >
              Ask my dot
            </text>
          </g>
        </g>
      </g>
      <g data-draw="seed" {...pose.seed}>
        <g data-draw="idea" {...pose.idea}>
          <text
            textAnchor="middle"
            x="0"
            y="4.6284"
            fontSize="13.3"
            fontWeight="640"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--display)",
            }}
            fill="#431927"
          >
            My question or idea
          </text>
        </g>
        <g data-draw="question" {...pose.question}>
          <text
            textAnchor="middle"
            x="0"
            y="5.637599999999999"
            fontSize="16.2"
            fontWeight="630"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--display)",
            }}
            fill="#431927"
          >
            My question
          </text>
        </g>
      </g>
      <circle
        data-draw="tail0"
        {...pose.tail0}
        stroke="#996853"
        strokeWidth="1.35"
        fill="#fffdf6"
      />
      <circle
        data-draw="tail1"
        {...pose.tail1}
        stroke="#996853"
        strokeWidth="1.35"
        fill="#fffdf6"
      />
      <circle
        data-draw="tail2"
        {...pose.tail2}
        stroke="#996853"
        strokeWidth="1.35"
        fill="#fffdf6"
      />
      <g data-draw="actor" {...pose.actor}>
        <g data-draw="head" {...pose.head} fill="none" stroke="#895844" strokeWidth="2.05">
          <path
            d="M-2 15Q-2 21 -9 25Q-9 30 -1 29Q6 25 7 16M-19 9C-32 13 -26 26 -16 24Q-9 24 -7 17"
            fill="#ffd9bb"
          />
          <path
            d="M-31 -4C-32 -13 -25 -20 -17 -18C-13 -27 -3 -28 2 -23C10 -30 23 -23 24 -15C32 -14 36 -6 33 1C39 11 28 19 19 16C13 23 2 23 -4 18C-13 23 -21 19 -23 15C-37 17 -42 2 -31 -4Z"
            fill="#ffe1c9"
          />
          <path d="M-31 -4Q-26 -7 -21 -4M-17 -18Q-15 -11 -9 -11M2 -23Q6 -19 3 -14M24 -15Q17 -15 16 -10M-23 15Q-24 10 -21 7" />
          <g data-draw="choice" {...pose.choice}>
            <g transform="translate(-11 -40)" strokeWidth="2.3">
              <path d="M-4 -3C-4 -8 4 -8 4 -3C4 .5 0 0 0 3" />
              <circle cy="7.3" r="1.34" fill="#895844" stroke="none" />
            </g>
            <path
              d="M-20 -34Q-24 -41 -33 -41L-28 -46M-33 -41L-28 -36 M-2 -34Q2 -41 11 -41L6 -46M11 -41L6 -36"
              stroke="#b98150"
              strokeWidth="1.85"
            />
          </g>
          <g data-draw="whites" {...pose.whites} fill="#fffaf0" strokeWidth="1.25">
            <ellipse cx="-1.8" cy="1.4" rx="4" ry="4.2" />
            <ellipse cx="18.2" cy="1.4" rx="4" ry="4.2" />
          </g>
          <path data-draw="brows" {...pose.brows} />
          <path data-draw="eyes" {...pose.eyes} />
          <path data-draw="mouth" {...pose.mouth} />
          <path
            data-draw="tongue"
            {...pose.tongue}
            d="M6 11Q8 10 10 11"
            stroke="#ffa893"
            strokeWidth="2"
          />
          <path
            data-draw="blush"
            {...pose.blush}
            d="M-8 7h3M22 7h3"
            stroke="#e39c7d"
            strokeWidth="2.6"
          />
          <path
            data-draw="spark"
            {...pose.spark}
            d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9Z"
            strokeWidth="1.3"
            stroke="#cc8739"
            fill="#f8c762"
          />
        </g>
      </g>
      <g data-draw="numbers" {...pose.numbers}>
        <g data-draw="load0" {...pose.load0}>
          <path
            transform="translate(-24 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            transform="translate(-8 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            transform="translate(8 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            transform="translate(24 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <text
            y="14"
            textAnchor="middle"
            fill="#8f4024"
            fontSize="17.5"
            fontWeight="600"
            style={{
              fontFamily: "var(--sans)",
              letterSpacing: "-.02em",
            }}
          >
            4 decisions
          </text>
        </g>
        <g data-draw="load1" {...pose.load1}>
          <path
            transform="translate(-16 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            transform="translate(0 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            transform="translate(16 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <text
            y="14"
            textAnchor="middle"
            fill="#8f4024"
            fontSize="17.5"
            fontWeight="600"
            style={{
              fontFamily: "var(--sans)",
              letterSpacing: "-.02em",
            }}
          >
            3 decisions
          </text>
        </g>
        <g data-draw="load2" {...pose.load2}>
          <path
            transform="translate(-8 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            transform="translate(8 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <text
            y="14"
            textAnchor="middle"
            fill="#8f4024"
            fontSize="17.5"
            fontWeight="600"
            style={{
              fontFamily: "var(--sans)",
              letterSpacing: "-.02em",
            }}
          >
            2 decisions
          </text>
        </g>
        <g data-draw="load3" {...pose.load3}>
          <path
            transform="translate(0 -12)"
            d="M-4 0l4 -4 4 4 -4 4Z"
            stroke="#ad522c"
            strokeWidth="1.6"
            fill="none"
          />
          <text
            y="14"
            textAnchor="middle"
            fill="#8f4024"
            fontSize="17.5"
            fontWeight="600"
            style={{
              fontFamily: "var(--sans)",
              letterSpacing: "-.02em",
            }}
          >
            1 decision
          </text>
        </g>
        <g data-draw="load4" {...pose.load4}>
          <text
            y="3"
            textAnchor="middle"
            fill="#8f4024"
            fontSize="17.5"
            fontWeight="600"
            style={{
              fontFamily: "var(--sans)",
              letterSpacing: "-.02em",
            }}
          >
            0 decisions
          </text>
        </g>
      </g>
      <g data-draw="filing" {...pose.filing}>
        <rect
          x="-110"
          y="-51"
          width="217"
          height="146"
          rx="10"
          fill="#80b89f"
          stroke="#1f6a58"
          strokeWidth="2.4"
        />
        <g data-draw="skills" {...pose.skills}>
          <rect
            x="-102"
            y="-99"
            width="188"
            height="138"
            rx="6"
            fill="#c5dcc2"
            stroke="#1f6a58"
            strokeWidth="2.1"
          />
          <g data-draw="tabs2" {...pose.tabs2}>
            <text
              textAnchor="middle"
              x="-8"
              y="-75.04"
              fontSize="20"
              fontWeight="650"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#1f6a58"
            >
              Skills
            </text>
          </g>
        </g>
        <g data-draw="rules" {...pose.rules}>
          <rect
            x="-91"
            y="-99"
            width="188"
            height="138"
            rx="6"
            fill="#dfebcd"
            stroke="#1f6a58"
            strokeWidth="2.1"
          />
          <g data-draw="tabs1" {...pose.tabs1}>
            <text
              textAnchor="middle"
              x="3"
              y="-75.04"
              fontSize="20"
              fontWeight="650"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#1f6a58"
            >
              Rules
            </text>
          </g>
        </g>
        <rect
          x="-101"
          y="-105"
          width="202"
          height="99"
          rx="6"
          fill="#fffcf4"
          stroke="#1f6a58"
          strokeWidth="2.3"
        />
        <g data-draw="newThread" {...pose.newThread}>
          <text
            textAnchor="middle"
            x="0"
            y="-29.158216867469882"
            fontSize="27"
            fontWeight="640"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--display)",
            }}
            fill="#431927"
          >
            New thread
          </text>
          <g transform="translate(0 -76) rotate(0) scale(1)">
            <path
              d="M-9-8H9Q13-8 13-4V6Q13 10 9 10H-3L-10 15V10Q-15 10-15 6V-4Q-15-8-9-8Z"
              fill="#fffcf4"
              stroke="#1f6a58"
              strokeWidth="1.9"
            />
            <path d="M-6 1h11M0-4V6" fill="none" stroke="#1f6a58" strokeWidth="1.8" />
          </g>
        </g>
        <g data-draw="file" {...pose.file}>
          <text
            textAnchor="middle"
            x="0"
            y="-74.04"
            fontSize="20"
            fontWeight="720"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#1f6a58"
          >
            AGENTS.md
          </text>
        </g>
        <path d="M-82-18H45M-82-10H15" fill="none" stroke="#92ab91" strokeWidth="2" />
      </g>
      <g data-draw="transfer" {...pose.transfer}>
        <g data-draw="project" {...pose.project}>
          <path
            d="M-55.5 -13.5H46.5l9 9V13.5H-55.5Z"
            fill="#fff0c5"
            stroke="#a9401d"
            strokeWidth="1.6"
          />
          <path d="M46.5 -13.5v9h9" fill="none" stroke="#a9401d" strokeWidth="1.5" />
          <text
            textAnchor="middle"
            x="-2"
            y="4.1934"
            fontSize="12.05"
            fontWeight="650"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#a9401d"
          >
            Project name
          </text>
        </g>
        <g data-draw="saved" {...pose.saved}>
          <path
            d="M-55.5 -13.5H46.5l9 9V13.5H-55.5Z"
            fill="#e4f4df"
            stroke="#1f6a58"
            strokeWidth="1.6"
          />
          <path d="M46.5 -13.5v9h9" fill="none" stroke="#1f6a58" strokeWidth="1.5" />
          <text
            textAnchor="middle"
            x="-2"
            y="5.1156"
            fontSize="14.7"
            fontWeight="650"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#1f6a58"
          >
            Project index
          </text>
        </g>
      </g>
      <g data-draw="front" {...pose.front}>
        <path
          d="M-109 84L-95-1Q-94-10-83-10H108Q119-10 118 1L105 85Q104 96 93 96H-99Q-109 96-109 84Z"
          fill="#b3ddba"
          stroke="#1f6a58"
          strokeWidth="2.5"
        />
        <path d="M-101 79L-89 2Q-89-3-81-3H108" fill="none" stroke="#f0ffe8" strokeWidth="2.1" />
        <g transform="translate(4 42) rotate(0) scale(1)">
          <g data-draw="star" {...pose.star}>
            <svg
              x="-41"
              y="-41"
              width="82"
              height="82"
              viewBox="864 576 288 288"
              style={{
                overflow: "hidden",
              }}
            >
              <image href="/notes/starlab/parts.webp" width="1152" height="864" />
            </svg>
          </g>
        </g>
      </g>
      <g data-draw="straight" {...pose.straight}>
        <path
          d="M161 247H233.04"
          fill="none"
          stroke="#1f6a58"
          strokeWidth="2.3"
          pathLength="1"
          strokeDasharray="1 1"
        />
      </g>
      <g data-draw="pointer" {...pose.pointer}>
        <g transform="translate(233.04 247) rotate(0) scale(1)">
          <path d="M-7-7l7 7-7 7" fill="none" stroke="#1f6a58" strokeWidth="2.3" />
        </g>
      </g>
      <g data-draw="originName" {...pose.originName}>
        <text
          textAnchor="middle"
          x="0"
          y="5.2547999999999995"
          fontSize="15.1"
          fontWeight="660"
          letterSpacing="-.02em"
          style={{
            fontFamily: "var(--display)",
          }}
          fill="#1f6a58"
        >
          Central
        </text>
      </g>
      <g data-draw="open" {...pose.open}>
        <g data-draw="local" {...pose.local}>
          <text
            textAnchor="middle"
            x="197.01999999999998"
            y="236.3848"
            fontSize="12.6"
            fontWeight="625"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#1f6a58"
          >
            Ask directly
          </text>
        </g>
        <g data-draw="lab" {...pose.lab}>
          <text
            textAnchor="middle"
            x="197.01999999999998"
            y="236.2456"
            fontSize="12.2"
            fontWeight="625"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#1f6a58"
          >
            New thread
          </text>
          <text
            textAnchor="middle"
            x="300"
            y="320.104"
            fontSize="16"
            fontWeight="670"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--display)",
            }}
            fill="#1f6a58"
          >
            StarLab
          </text>
        </g>
      </g>
      <g data-draw="dotWindow" {...pose.dotWindow}>
        <path
          d="M-93 -37H96Q111 -37 111 -22V54Q111 70 96 70H-93Q-109 70-109 54V-21Q-109 -37-93 -37Z"
          fill="#eff5df"
          stroke="#1f6a58"
          strokeWidth="2.3"
        />
        <g transform="translate(-78 -4) rotate(0) scale(1)">
          <ellipse
            rx="12"
            ry="6.6"
            transform="rotate(0)"
            fill="none"
            stroke="#1f6a58"
            strokeWidth="2.25"
          />
          <ellipse
            rx="12"
            ry="6.6"
            transform="rotate(60)"
            fill="none"
            stroke="#1f6a58"
            strokeWidth="2.25"
          />
          <ellipse
            rx="12"
            ry="6.6"
            transform="rotate(120)"
            fill="none"
            stroke="#1f6a58"
            strokeWidth="2.25"
          />
        </g>
        <text
          textAnchor="middle"
          x="6"
          y="6.4399999999999995"
          fontSize="30"
          fontWeight="680"
          letterSpacing="-.02em"
          style={{
            fontFamily: "var(--display)",
          }}
          fill="#1f6a58"
        >
          My dot
        </text>
        <path d="M-88 16H88" fill="none" stroke="#aac5ac" strokeWidth="1.5" />
        <text
          textAnchor="middle"
          x="0"
          y="49.352000000000004"
          fontSize="24"
          fontWeight="580"
          letterSpacing="-.02em"
          style={{
            fontFamily: "var(--sans)",
          }}
          fill="#431927"
        >
          One chat
        </text>
      </g>
    </svg>
  );
}
