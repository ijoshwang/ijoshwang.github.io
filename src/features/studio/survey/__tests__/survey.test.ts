import { expect, it } from "vitest";
import { pastedOptions, replaceOptions, answer, changeType, sampleQuestion } from "../question";

it("keeps the most recent remaining answer across repeated choice type changes", () => {
  const start = sampleQuestion();
  const withTea = answer(start, 2, true);
  const withFruit = answer(withTea, 1, true);
  const single = changeType(withFruit, "radio");
  expect(single.selected).toEqual([1]);
  expect(changeType(single, "checkbox").selected).toEqual([1]);
  const withoutFruit = answer(withFruit, 1, false);
  expect(changeType(withoutFruit, "radio").selected).toEqual([2]);
  expect(changeType(answer(single, 0, true), "checkbox").selected).toEqual([0]);
});

it("keeps the remaining answers and limits pasted options without reusing their IDs", () => {
  const q = answer(sampleQuestion(), 2, true);
  const pasted = pastedOptions("☐ A\r\n\n☐ B ");
  expect(pasted).toEqual(["A", "B"]);
  const result = replaceOptions(q, 0, 1, pasted, 3)!;
  expect(result.question.selected).toEqual([2]);
  expect(result.question.options.map((o) => o.id)).toEqual([3, 4, 1, 2]);
  const full = replaceOptions(result.question, 4, 0, Array(1000).fill("C"), result.nextId)!;
  expect(full.question.options).toHaveLength(1000);
  expect(replaceOptions(full.question, 1000, 0, [""], full.nextId)).toBeNull();
});
