import { cometIntro, cometSections, type CometTable } from "@/domain/comet-note";
import { todayNote } from "@/domain/starlab-today-note";
import { EssayFrame, type EssayPage } from "./essay-frame";
import { CometCover } from "./comet-cover";
import { SelectionDemo } from "./comet-selection";
import { LookupPath, ProviderPath } from "./comet-diagrams";
import "./comet-essay.css";

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\bOption\b)/g).map((part, i) => {
    if (part === "Option")
      return (
        <a key={i} className="key" href="#comet-try">
          Option
        </a>
      );
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
    if (link)
      return (
        <a key={i} href={link[2]}>
          {link[1]}
        </a>
      );
    return part;
  });
}

function Table({ id, label, headers, rows }: CometTable) {
  return (
    <div id={id} className="comet-table">
      <table aria-label={label}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((value, index) => {
                const cell =
                  typeof value === "string" ? (
                    inline(value)
                  ) : (
                    <ul>
                      {value.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                const header = headers[index];
                return index === 0 ? (
                  <th key={header} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={header} data-label={header}>
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CometEssay({ note, next }: EssayPage) {
  return (
    <EssayFrame
      note={note}
      next={next}
      related={todayNote}
      className="comet"
      cover={
        <a className="comet-cover" href="#comet-try" aria-label="Try a word or a sentence">
          <CometCover />
        </a>
      }
      intro={
        <>
          {cometIntro.map((text, i) => (
            <p key={i} className={i === 0 ? "opening" : undefined}>
              {inline(text)}
            </p>
          ))}
          <SelectionDemo />
        </>
      }
    >
      {cometSections.map(({ id, heading, blocks }) => (
        <section className="comet-section" key={id} id={id}>
          <h2>{heading}</h2>
          {blocks.map((block, i) => {
            switch (block.type) {
              case "paragraph":
                return (
                  <p key={i} className={block.limitations ? "limitations" : undefined}>
                    {inline(block.text)}
                  </p>
                );
              case "list":
                return (
                  <ul className="requirements" key={i}>
                    {block.items.map((item) => (
                      <li key={item}>{inline(item)}</li>
                    ))}
                  </ul>
                );
              case "table":
                return <Table key={block.id} {...block} />;
              case "lookup":
                return <LookupPath key={i} />;
              default:
                return <ProviderPath key={i} />;
            }
          })}
        </section>
      ))}
    </EssayFrame>
  );
}
