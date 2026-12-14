import { useRef, useState, type DragEvent } from "react";
import { flushSync } from "react-dom";
import { picnic } from "./sample";

export function useSurveyEditor() {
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

  function dropPosition(index: number) {
    if (!drag || drag.to !== index || drag.from === index) return undefined;
    return drag.from < index ? "after" : "before";
  }

  function startDrag(index: number, event: DragEvent<HTMLSpanElement>) {
    const row = rows.current[index];
    if (!row) return;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", "");
    event.dataTransfer.setDragImage(row, 8, 20);
    setDrag({ from: index, to: index });
  }

  function dragOver(index: number, event: DragEvent<HTMLDivElement>) {
    if (!drag) return;
    event.preventDefault();
    if (drag.to !== index) setDrag({ ...drag, to: index });
  }

  function dropAt(index: number, event: DragEvent<HTMLDivElement>) {
    if (!drag) return;
    event.preventDefault();
    setDrag(undefined);
    move(drag.from, index);
  }

  function endDrag() {
    setDrag(undefined);
  }

  return {
    title,
    setTitle,
    blocks,
    message,
    announce,
    reset,
    add,
    move,
    remove,
    dropPosition,
    startDrag,
    endDrag,
    dragOver,
    dropAt,
    bindRow: (index: number, row: HTMLDivElement | null) => {
      rows.current[index] = row;
    },
  };
}

export function useSurveyComparison() {
  const [comparing, compare] = useState(false);
  const editor = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);

  function showComparison(open: boolean) {
    flushSync(() => compare(open));
    const target = open ? back.current : editor.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return { comparing, editor, back, showComparison };
}
