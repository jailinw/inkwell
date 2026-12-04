// client/src/lib/__tests__/auth.test.js (new, Workshop 22)

import { test, expect, beforeEach } from "vitest";
import { getUser, saveUser } from "../auth";

beforeEach(() => {
  localStorage.clear();
});

test("getUser returns the stored user", () => {
  saveUser({ id: "u1", displayName: "Ada" });

  expect(getUser()).toEqual({ id: "u1", displayName: "Ada" });
});

test("getUser returns null when nothing is stored", () => {
  expect(getUser()).toBeNull();
});

test("getUser returns null instead of throwing on a corrupted value", () => {
  localStorage.setItem("inkwell_user", "{not json");

  expect(getUser()).toBeNull();
});
