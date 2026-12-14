import { Activity } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { ProjectItem } from "@/domain/profile-schema";
import { ShowcaseFrame } from "../showcase-frame";
import { Block } from "./block";
import { PurchasedForm } from "./purchased";
import { useSurveyComparison, useSurveyEditor } from "./use-survey-editor";
import "./survey.css";

function Editor() {
  const editor = useSurveyEditor();
  const { blocks, move } = editor;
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
            data-drop={editor.dropPosition(index)}
            onDragOver={(event) => editor.dragOver(index, event)}
            onDrop={(event) => editor.dropAt(index, event)}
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
                    onDragStart={(event) => editor.startDrag(index, event)}
                    onDragEnd={editor.endDrag}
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
  const { comparing, editor, back, showComparison } = useSurveyComparison();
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
