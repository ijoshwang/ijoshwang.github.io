import { expect, it } from "vitest";
import { answer, changeType, sampleQuestion } from "../question";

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
