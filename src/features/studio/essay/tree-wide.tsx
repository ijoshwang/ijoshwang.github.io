import { treePose } from "./tree-pose";

// The same landmarks are drawn at build time and animated in place on scroll.
export function WideTree({ stage }: { stage: number }) {
  const pattern = "thought-wide-" + stage;
  const pose = treePose(stage, false);
  return (
    <svg
      className="view wide"
      data-look="A"
      viewBox="0 0 880 488"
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
          d="M312 355Q530 -43 748 187"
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
      <path data-draw="cloud" {...pose.cloud} fill="#fffdf6" stroke="#60302a" strokeWidth="2.08" />
      <g data-draw="flow" {...pose.flow}>
        <path data-draw="stem" {...pose.stem} fill="none" stroke="#854530" strokeWidth="1.78" />
        <g data-draw="introTip" {...pose.introTip}>
          <g transform="translate(0 0) rotate(90) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
        </g>
        <g data-draw="stemEnd" {...pose.stemEnd}>
          <g transform="translate(0 0) rotate(90) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
        </g>
        <g data-draw="work" {...pose.work}>
          <rect
            x="397.22"
            y="156.56"
            width="45.56"
            height="19.52"
            rx="3"
            fill="#fffdf6"
            stroke="none"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            x="420"
            y="171.568"
            fontSize="16"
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
          <path d="M387 221V253" fill="none" stroke="#854530" strokeWidth="1.78" />
          <g transform="translate(387 253) rotate(90) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <g data-draw="oldDown" {...pose.oldDown}>
            <rect
              x="341.54"
              y="228.56"
              width="36.92"
              height="19.52"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="360"
              y="243.568"
              fontSize="16"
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
          <path d="M387 293V325" fill="none" stroke="#854530" strokeWidth="1.78" />
          <g transform="translate(387 325) rotate(90) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <rect
            x="341.54"
            y="300.56"
            width="36.92"
            height="19.52"
            rx="3"
            fill="#fffdf6"
            stroke="none"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            x="360"
            y="315.568"
            fontSize="16"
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
          <path d="M714 293V304q0 6-6 6H387" fill="none" stroke="#854530" strokeWidth="1.78" />
          <g transform="translate(403 310) rotate(180) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <circle cx="387" cy="310" r="3.55" fill="#854530" stroke="none" strokeWidth="2" />
        </g>
        <g data-draw="base" {...pose.base}>
          <rect
            x="610.5"
            y="399"
            width="207"
            height="38"
            rx="7"
            fill="#ffe19a"
            stroke="#cd792e"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="714"
            y="424.351"
            fontSize="18.25"
            fontWeight="700"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Open a new thread
          </text>
          <path d="M387 365V409q0 9 9 9H606.5" fill="none" stroke="#854530" strokeWidth="1.78" />
          <g transform="translate(606.5 418) rotate(0) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <rect
            x="349.86"
            y="382.06"
            width="28.28"
            height="19.52"
            rx="3"
            fill="#fffdf6"
            stroke="none"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            x="364"
            y="397.068"
            fontSize="16"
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
            d="M493.5 130H606.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.78"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag0" {...pose.tag0}>
            <rect
              x="527.22"
              y="120.56"
              width="45.56"
              height="19.52"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="550"
              y="135.568"
              fontSize="16"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              Chat
            </text>
            <g transform="translate(606.5 130) rotate(0) scale(1)">
              <path
                d="M-6.05 -6.05L0 0l-6.05 6.05"
                fill="none"
                stroke="#854530"
                strokeWidth="1.78"
              />
            </g>
          </g>
        </g>
        <g data-draw="out0" {...pose.out0}>
          <rect
            x="610.5"
            y="111"
            width="207"
            height="38"
            rx="7"
            fill="#fffcf5"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="714"
            y="136.351"
            fontSize="18.25"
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
              x="-106.5"
              y="-19"
              width="213"
              height="38"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.6"
            />
            <g transform="translate(-90.5 0) rotate(0) scale(1)">
              <path
                d="M0 -5.9L5.9 0 0 5.9 -5.9 0Z"
                fill="none"
                stroke="#a9401d"
                strokeWidth="1.6"
              />
            </g>
            <text
              textAnchor="middle"
              x="10"
              y="6.351"
              fontSize="18.25"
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
              x="-81"
              y="-19"
              width="162"
              height="38"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.55"
            />
            <g transform="translate(-66 0) rotate(0) scale(1.05)">
              <path d="M0 -5 5 0 0 5-5 0Z" fill="none" stroke="#a9401d" strokeWidth="1.65" />
            </g>
            <text
              textAnchor="middle"
              x="9"
              y="6.055199999999999"
              fontSize="17.4"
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
            d="M501.5 202H606.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.78"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag1" {...pose.tag1}>
            <g data-draw="oldTag" {...pose.oldTag}>
              <rect
                x="539.86"
                y="192.56"
                width="28.28"
                height="19.52"
                rx="3"
                fill="#fffdf6"
                stroke="none"
                strokeWidth="2"
              />
              <text
                textAnchor="middle"
                x="554"
                y="207.568"
                fontSize="16"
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
                x="531.22"
                y="192.56"
                width="45.56"
                height="19.52"
                rx="3"
                fill="#fffdf6"
                stroke="none"
                strokeWidth="2"
              />
              <text
                textAnchor="middle"
                x="554"
                y="207.568"
                fontSize="16"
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
            <g transform="translate(606.5 202) rotate(0) scale(1)">
              <path
                d="M-6.05 -6.05L0 0l-6.05 6.05"
                fill="none"
                stroke="#854530"
                strokeWidth="1.78"
              />
            </g>
          </g>
        </g>
        <g data-draw="out1" {...pose.out1}>
          <g data-draw="beforeBot" {...pose.beforeBot}>
            <rect
              x="610.5"
              y="183"
              width="207"
              height="38"
              rx="7"
              fill="#fffcf5"
              stroke="#d0aa83"
              strokeWidth="1.4"
            />
            <text
              textAnchor="middle"
              x="714"
              y="208.351"
              fontSize="18.25"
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
              x="610.5"
              y="183"
              width="207"
              height="38"
              rx="7"
              fill="#fffcf5"
              stroke="#d0aa83"
              strokeWidth="1.4"
            />
            <text
              textAnchor="middle"
              x="714"
              y="208.351"
              fontSize="18.25"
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
              x="-114.5"
              y="-19"
              width="229"
              height="38"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.6"
            />
            <g transform="translate(-98.5 0) rotate(0) scale(1)">
              <path
                d="M0 -5.9L5.9 0 0 5.9 -5.9 0Z"
                fill="none"
                stroke="#a9401d"
                strokeWidth="1.6"
              />
            </g>
            <g data-draw="old" {...pose.old}>
              <text
                textAnchor="middle"
                x="10"
                y="6.351"
                fontSize="18.25"
                fontWeight="605"
                letterSpacing="-.02em"
                style={{
                  fontFamily: "var(--sans)",
                }}
                fill="#7d3118"
              >
                Is it project work?
              </text>
            </g>
            <g data-draw="current" {...pose.current}>
              <text
                textAnchor="middle"
                x="10"
                y="6.351"
                fontSize="18.25"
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
              x="-81"
              y="-19"
              width="162"
              height="38"
              rx="7"
              fill="#fff1d6"
              stroke="#bc6229"
              strokeWidth="1.55"
            />
            <g transform="translate(-66 0) rotate(0) scale(1.05)">
              <path d="M0 -5 5 0 0 5-5 0Z" fill="none" stroke="#a9401d" strokeWidth="1.65" />
            </g>
            <text
              textAnchor="middle"
              x="9"
              y="6.055199999999999"
              fontSize="17.4"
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
            d="M525.5 274H606.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.78"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag2" {...pose.tag2}>
            <rect
              x="551.86"
              y="264.56"
              width="28.28"
              height="19.52"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="566"
              y="279.568"
              fontSize="16"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              No
            </text>
            <g transform="translate(606.5 274) rotate(0) scale(1)">
              <path
                d="M-6.05 -6.05L0 0l-6.05 6.05"
                fill="none"
                stroke="#854530"
                strokeWidth="1.78"
              />
            </g>
          </g>
        </g>
        <g data-draw="out2" {...pose.out2}>
          <rect
            x="610.5"
            y="255"
            width="207"
            height="38"
            rx="7"
            fill="#fffcf5"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="714"
            y="280.351"
            fontSize="18.25"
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
            x="-138.5"
            y="-19"
            width="277"
            height="38"
            rx="7"
            fill="#fff1d6"
            stroke="#bc6229"
            strokeWidth="1.6"
          />
          <g transform="translate(-122.5 0) rotate(0) scale(1)">
            <path d="M0 -5.9L5.9 0 0 5.9 -5.9 0Z" fill="none" stroke="#a9401d" strokeWidth="1.6" />
          </g>
          <text
            textAnchor="middle"
            x="10"
            y="6.351"
            fontSize="18.25"
            fontWeight="605"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#7d3118"
          >
            Am I in the right project?
          </text>
        </g>
        <g data-draw="line3" {...pose.line3}>
          <path
            d="M528 346H606.5"
            fill="none"
            stroke="#854530"
            strokeWidth="1.78"
            pathLength="1"
            strokeDasharray="1 1"
          />
          <g data-draw="tag3" {...pose.tag3}>
            <rect
              x="548.79"
              y="336.56"
              width="36.92"
              height="19.52"
              rx="3"
              fill="#fffdf6"
              stroke="none"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x="567.25"
              y="351.568"
              fontSize="16"
              fontWeight="550"
              letterSpacing="-.02em"
              style={{
                fontFamily: "var(--sans)",
              }}
              fill="#854530"
            >
              Yes
            </text>
            <g transform="translate(606.5 346) rotate(0) scale(1)">
              <path
                d="M-6.05 -6.05L0 0l-6.05 6.05"
                fill="none"
                stroke="#854530"
                strokeWidth="1.78"
              />
            </g>
          </g>
        </g>
        <g data-draw="out3" {...pose.out3}>
          <rect
            x="610.5"
            y="327"
            width="207"
            height="38"
            rx="7"
            fill="#fffcf5"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="714"
            y="352.351"
            fontSize="18.25"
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
            x="-141"
            y="-19"
            width="282"
            height="38"
            rx="7"
            fill="#fff1d6"
            stroke="#bc6229"
            strokeWidth="1.6"
          />
          <g transform="translate(-125 0) rotate(0) scale(1)">
            <path d="M0 -5.9L5.9 0 0 5.9 -5.9 0Z" fill="none" stroke="#a9401d" strokeWidth="1.6" />
          </g>
          <text
            textAnchor="middle"
            x="10"
            y="6.351"
            fontSize="18.25"
            fontWeight="605"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#7d3118"
          >
            Is there a related thread?
          </text>
        </g>
        <g data-draw="early" {...pose.early}>
          <path d="M393 149H450" fill="none" stroke="#854530" strokeWidth="1.78" />
          <text
            textAnchor="middle"
            x="421.5"
            y="141.22"
            fontSize="15"
            fontWeight="590"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            Chat
          </text>
          <g transform="translate(450 149) rotate(0) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <rect
            x="453"
            y="130"
            width="130"
            height="38"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="518"
            y="154.9334"
            fontSize="17.049999999999997"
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
          <path d="M393 278H450" fill="none" stroke="#854530" strokeWidth="1.78" />
          <text
            textAnchor="middle"
            x="421.5"
            y="270.22"
            fontSize="15"
            fontWeight="590"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#854530"
          >
            None
          </text>
          <g transform="translate(450 278) rotate(0) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <path d="M312 297V335" fill="none" stroke="#854530" strokeWidth="1.78" />
          <g transform="translate(312 335) rotate(90) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
          <path d="M394 355H450" fill="none" stroke="#854530" strokeWidth="1.78" />
          <g transform="translate(450 355) rotate(0) scale(1)">
            <path d="M-6.05 -6.05L0 0l-6.05 6.05" fill="none" stroke="#854530" strokeWidth="1.78" />
          </g>
        </g>
        <g data-draw="casual" {...pose.casual}>
          <rect
            x="453"
            y="259"
            width="130"
            height="38"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="518"
            y="283.9334"
            fontSize="17.049999999999997"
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
            x="453"
            y="259"
            width="130"
            height="38"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="518"
            y="283.9334"
            fontSize="17.049999999999997"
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
            x="453"
            y="336"
            width="130"
            height="38"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="518"
            y="360.9334"
            fontSize="17.049999999999997"
            fontWeight="535"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#431927"
          >
            Tell the agent
          </text>
        </g>
        <g data-draw="relay" {...pose.relay}>
          <rect
            x="453"
            y="336"
            width="130"
            height="38"
            rx="7"
            fill="#fffcf4"
            stroke="#d0aa83"
            strokeWidth="1.4"
          />
          <text
            textAnchor="middle"
            x="518"
            y="360.9334"
            fontSize="17.049999999999997"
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
          <path d="M312 213H668.8" fill="none" stroke="#1f6a58" strokeWidth="2.15" />
          <circle cx="312" cy="213" r="3.4" fill="#1f6a58" stroke="none" strokeWidth="2" />
          <g transform="translate(668.8 213) rotate(0) scale(1)">
            <path d="M-7-7 0 0-7 7" fill="none" stroke="#1f6a58" strokeWidth="2.2" />
          </g>
          <g data-draw="workLabel" {...pose.workLabel}>
            <text
              textAnchor="middle"
              x="438"
              y="203.0552"
              fontSize="17.4"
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
              x="447"
              y="203.0552"
              fontSize="17.4"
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
            y="6.959999999999999"
            fontSize="20"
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
            y="8.352"
            fontSize="24"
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
      <circle data-draw="tail0" {...pose.tail0} stroke="#996853" strokeWidth="1.6" fill="#fffdf6" />
      <circle data-draw="tail1" {...pose.tail1} stroke="#996853" strokeWidth="1.6" fill="#fffdf6" />
      <circle data-draw="tail2" {...pose.tail2} stroke="#996853" strokeWidth="1.6" fill="#fffdf6" />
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
              y="-76.3276"
              fontSize="16.3"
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
              y="-76.3276"
              fontSize="16.3"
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
            y="-29.148"
            fontSize="24"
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
            y="-74.5968"
            fontSize="18.4"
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
          <path d="M-82 -18H73l9 9V18H-82Z" fill="#fff0c5" stroke="#a9401d" strokeWidth="2" />
          <path d="M73 -18v9h9" fill="none" stroke="#a9401d" strokeWidth="1.5" />
          <text
            textAnchor="middle"
            x="-2"
            y="6.055199999999999"
            fontSize="17.4"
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
          <path d="M-82 -18H73l9 9V18H-82Z" fill="#e4f4df" stroke="#1f6a58" strokeWidth="2" />
          <path d="M73 -18v9h9" fill="none" stroke="#1f6a58" strokeWidth="1.5" />
          <text
            textAnchor="middle"
            x="-2"
            y="6.368399999999999"
            fontSize="18.3"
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
          d="M456.5 234H630"
          fill="none"
          stroke="#1f6a58"
          strokeWidth="2.65"
          pathLength="1"
          strokeDasharray="1 1"
        />
      </g>
      <g data-draw="pointer" {...pose.pointer}>
        <g transform="translate(630 234) rotate(0) scale(1)">
          <path d="M-7-7l7 7-7 7" fill="none" stroke="#1f6a58" strokeWidth="2.65" />
        </g>
      </g>
      <g data-draw="originName" {...pose.originName}>
        <text
          textAnchor="middle"
          x="0"
          y="8.004"
          fontSize="23"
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
            x="543.25"
            y="218.1596"
            fontSize="17.7"
            fontWeight="625"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#1f6a58"
          >
            Ask the agent
          </text>
        </g>
        <g data-draw="lab" {...pose.lab}>
          <text
            textAnchor="middle"
            x="543.25"
            y="218.1422"
            fontSize="17.65"
            fontWeight="625"
            letterSpacing="-.02em"
            style={{
              fontFamily: "var(--sans)",
            }}
            fill="#1f6a58"
          >
            Open a new thread
          </text>
          <text
            textAnchor="middle"
            x="748"
            y="368.004"
            fontSize="23"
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
        <g transform="translate(-70 -4) rotate(0) scale(1)">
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
          y="3.6559999999999997"
          fontSize="22"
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
          y="47.09"
          fontSize="20"
          fontWeight="580"
          letterSpacing="-.02em"
          style={{
            fontFamily: "var(--sans)",
          }}
          fill="#431927"
        >
          One conversation
        </text>
      </g>
    </svg>
  );
}
