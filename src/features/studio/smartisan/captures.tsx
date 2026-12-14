import { useCaptures, type CapturesProps } from "./use-captures";

export function Captures(props: CapturesProps) {
  const { page, change } = props;
  const { choices, missing, available, skipMissing, onChoiceKeyDown, bindButton } =
    useCaptures(props);

  return (
    <>
      <div ref={choices} className="launch-choices" role="group" aria-label="Public page captures">
        {available.map((item, index) => (
          <button
            type="button"
            key={item.src}
            ref={(element) => bindButton(index, element)}
            aria-pressed={item === page}
            onClick={() => change(item)}
            onKeyDown={(event) => onChoiceKeyDown(index, event)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <img
        key={page.src}
        width={1440}
        height={900}
        src={page.src}
        alt={page.name + " launch page"}
        draggable={false}
        onError={skipMissing}
      />
      {missing.length > 0 && (
        <p className="sr-only" role="status">
          Couldn’t load {missing.map((item) => item.name).join(", ")}.
        </p>
      )}
    </>
  );
}
