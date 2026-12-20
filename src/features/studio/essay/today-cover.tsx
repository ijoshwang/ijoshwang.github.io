import "./cover.css";
import "./today-cover.css";
export function TodayCover() {
  return (
    <div className="note-cover home-cover today-cover">
      <img
        src="/notes/starlab/today.webp"
        alt="Two little agents pass notes through a green folder while I watch."
        width="1536"
        height="1024"
      />
      <svg viewBox="0 0 530 340" aria-hidden="true">
        <g fill="#ed9430">
          <path d="M389 36q3 17 17 19-15 2-17 20-3-17-16-20 14-2 16-19M438 76q1 10 10 11-9 1-10 11-1-9-10-11 9-1 10-11M38 83q2 12 12 14-10 2-12 14-2-12-12-14 10-2 12-14" />
        </g>
      </svg>
    </div>
  );
}
