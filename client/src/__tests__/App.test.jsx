// client/src/__tests__/App.test.jsx (new, Workshop 22)
//
// Renders the real App (BrowserRouter included) at a chosen URL, to check
// the /write route guard and the /register route.

import { render, screen } from "@testing-library/react";
import { vi, test, expect, beforeEach, afterEach } from "vitest";
import App from "../App";
import { saveToken, saveUser } from "../lib/auth";

beforeEach(() => {
  localStorage.clear();
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ posts: [] })
  });
});

afterEach(() => {
  window.history.pushState({}, "", "/");
});

function renderAt(path) {
  window.history.pushState({}, "", path);
  render(<App />);
}

test("signed out: /write redirects to the login page", () => {
  renderAt("/write");

  expect(screen.getByRole("heading", { name: "Log In" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("signed in: /write opens the editor", () => {
  saveToken("test-token");
  saveUser({ id: "u1", displayName: "Ada" });

  renderAt("/write");

  expect(
    screen.getByRole("heading", { name: "Write a new post" })
  ).toBeInTheDocument();
});

test("/register shows the registration form", () => {
  renderAt("/register");

  expect(
    screen.getByRole("heading", { name: "Create an account" })
  ).toBeInTheDocument();
});
