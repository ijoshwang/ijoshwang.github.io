"use client";

import { useState } from "react";

export function SelectionDemo() {
  const [sentence, setSentence] = useState(false);
  return (
    <div
      id="comet-try"
      data-lookup={sentence ? "sentence" : "word"}
      role="group"
      aria-label="COMET lookup preview"
    >
      <div className="ct-bar">
        <span className="ct-label">COMET · Try a selection</span>
        <div
          className="ct-choices"
          role="group"
          aria-label="Select text"
          onKeyDown={(event) => {
            if (event.key === "Alt" && !event.repeat) {
              event.preventDefault();
              setSentence((previous) => !previous);
            }
          }}
        >
          <button type="button" aria-pressed={!sentence} onClick={() => setSentence(false)}>
            Word
          </button>
          <button type="button" aria-pressed={sentence} onClick={() => setSentence(true)}>
            Sentence
          </button>
        </div>
      </div>
      <div className="ct-line">
        <span>
          I use the same <b>shortcut</b> for words and sentences.
        </span>
      </div>
      <div className="ct-card" aria-live="polite" aria-atomic="true">
        {!sentence && (
          <>
            <div className="ct-entry">
              shortcut <small>noun &nbsp; /ˈʃɔrtˌkʌt/</small>
            </div>
            <div className="ct-def">A key or combination of keys that performs a command.</div>
          </>
        )}
        <div className="ct-cn" lang="zh-Hans">
          {sentence ? "查单词和翻译句子，我用的是同一个快捷键。" : "快捷键"}
        </div>
      </div>
    </div>
  );
}
