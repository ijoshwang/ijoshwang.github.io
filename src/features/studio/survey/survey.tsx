import { PurchasedForm } from "./purchased";
import { Activity, useState, useRef } from "react";
import { flushSync } from "react-dom";
import { ArrowDown, ArrowUp, GripVertical, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { ProjectItem } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import { Block } from "./block";
import { picnic } from "./sample";
import "./survey.css";

function useSurveyEditor() {
  const [title, setTitle] = useState(picnic.title);
  const [blocks, setBlocks] = useState([{ id: 0, sample: true }]);
  const [message, announce] = useState("");
  const nextId = useRef(1);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const [drag, setDrag] = useState<{ from: number; to: number }>();

  function reset() {
    setTitle(picnic.title);
    setBlocks([{ id: nextId.current++, sample: true }]);
    announce("Sample restored");
  }

  function add() {
    if (blocks.length >= 99) return announce("The survey is full");
    const block = { id: nextId.current++, sample: false };
    flushSync(() => setBlocks([...blocks, block]));
    const row = rows.current[blocks.length];
    row?.querySelector("input")?.focus();
    row?.scrollIntoView({ block: "nearest" });
    announce("Question added");
  }

  function remove(index: number) {
    flushSync(() => setBlocks(blocks.toSpliced(index, 1)));
    rows.current[Math.min(index, blocks.length - 2)]?.querySelector("input")?.focus();
    announce("Question removed");
  }

  function move(from: number, to: number) {
    const block = blocks[from];
    if (!block || to === from || !blocks[to]) return;
    // The stable key moves the whole editor, including the selection history.
    flushSync(() => setBlocks(blocks.toSpliced(from, 1).toSpliced(to, 0, block)));
    const row = rows.current[to];
    row?.scrollIntoView({ block: "nearest" });
    // Keep repeated key presses moving in the same direction until the end.
    const moves = row?.querySelectorAll<HTMLButtonElement>(".sv-move");
    if (moves) moves[from < to ? moves.length - 1 : 0]?.focus();
    announce(`Moved question ${from + 1} to position ${to + 1}`);
  }

  return {
    title,
    setTitle,
    blocks,
    message,
    announce,
    drag,
    setDrag,
    reset,
    add,
    move,
    remove,
    bindRow: (index: number, row: HTMLDivElement | null) => {
      rows.current[index] = row;
    },
    rowAt: (index: number) => {
      return rows.current[index];
    },
  };
}

function Editor() {
  const editor = useSurveyEditor();
  const { blocks, drag, setDrag, move } = editor;
  return (
    <div className="sv-editor">
      <div className="sv-header">
        <input
          aria-label="Survey title"
          value={editor.title}
          onChange={(e) => editor.setTitle(e.currentTarget.value)}
          placeholder="Untitled survey"
          maxLength={48}
        />
        <button
          type="button"
          onClick={editor.reset}
          title="Reset sample survey"
          aria-label="Reset sample survey"
        >
          <RotateCcw size={18} aria-hidden />
        </button>
      </div>
      <div className="sv-paper">
        {blocks.map(({ id, sample }, index) => (
          <div
            key={id}
            ref={(node) => editor.bindRow(index, node)}
            role="group"
            className="sv-block"
            aria-label={`Question ${index + 1}`}
            data-drop={
              drag?.to === index && drag.from !== index
                ? drag.from < index
                  ? "after"
                  : "before"
                : undefined
            }
            onDragOver={(event) => {
              if (!drag) return;
              event.preventDefault();
              if (drag.to !== index) setDrag({ ...drag, to: index });
            }}
            onDrop={(event) => {
              if (!drag) return;
              event.preventDefault();
              setDrag(undefined);
              move(drag.from, index);
            }}
          >
            <Block
              number={index + 1}
              sample={sample}
              announce={editor.announce}
              grip={
                blocks.length > 1 && (
                  <span
                    className="sv-grip"
                    draggable
                    aria-hidden
                    title="Drag to move this question"
                    onDragStart={(event) => {
                      const row = editor.rowAt(index);
                      if (!row) return;
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", "");
                      event.dataTransfer.setDragImage(row, 8, 20);
                      setDrag({ from: index, to: index });
                    }}
                    onDragEnd={() => setDrag(undefined)}
                  >
                    <GripVertical size={20} />
                  </span>
                )
              }
              controls={
                blocks.length > 1 && (
                  <>
                    {index > 0 && (
                      <button
                        type="button"
                        className="sv-move"
                        aria-label={`Move question ${index + 1} up`}
                        onClick={() => move(index, index - 1)}
                      >
                        <ArrowUp size={18} aria-hidden />
                      </button>
                    )}
                    {index < blocks.length - 1 && (
                      <button
                        type="button"
                        className="sv-move"
                        aria-label={`Move question ${index + 1} down`}
                        onClick={() => move(index, index + 1)}
                      >
                        <ArrowDown size={18} aria-hidden />
                      </button>
                    )}
                    <button
                      type="button"
                      className="sv-remove"
                      aria-label={`Delete question ${index + 1}`}
                      onClick={() => editor.remove(index)}
                    >
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </>
                )
              }
            />
          </div>
        ))}
        <button type="button" className="sv-new" onClick={editor.add}>
          <Plus size={18} aria-hidden /> Add question
        </button>
      </div>
      <span className="sr-only" role="status">
        {editor.message}
      </span>
    </div>
  );
}

export function Survey({ project }: { project: ProjectItem }) {
  const [comparing, compare] = useState(false);
  const editor = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  function showComparison(open: boolean) {
    flushSync(() => compare(open));
    const target = open ? back.current : editor.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  return (
    <ShowcaseFrame
      project={project}
      origin="Interactive recreation"
      storyTitle="Why we replaced the old form"
      credits={
        <>
          {project.highlights?.map((note) => (
            <p key={note}>{note}</p>
          ))}
          <button
            type="button"
            className="sv-compare"
            aria-expanded={comparing}
            onClick={() => showComparison(!comparing)}
          >
            {comparing ? "Close comparison" : "Compare the two workflows"}
          </button>
        </>
      }
    >
      <div className={comparing ? "sv-comparison" : "sv-standard"}>
        <Activity mode={comparing ? "visible" : "hidden"}>
          <button
            type="button"
            className="sv-compare"
            ref={back}
            onClick={() => showComparison(false)}
          >
            Back to block editor
          </button>
          <div>
            <h3>Purchased form</h3>
            <p>{project.highlights?.[1]} Start with Actions to add a question.</p>
            <PurchasedForm onReturn={() => showComparison(false)} />
          </div>
        </Activity>
        <div
          className="sv-current"
          tabIndex={-1}
          role="group"
          aria-label="Block editor"
          ref={editor}
        >
          {comparing && (
            <>
              <h3>Block editor</h3>
              <p>Edit a question and press Enter to add options.</p>
            </>
          )}
          <Editor />
        </div>
      </div>
    </ShowcaseFrame>
  );
}
