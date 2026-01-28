//Simple unit test for the sum function in addtest.ts
import { expect, test } from "vitest";
import { sum } from "../src/addtest.ts";

test("sum function adds two numbers correctly", () => {
  const result = sum(2, 3);
  expect(result).toBe(5);
});
