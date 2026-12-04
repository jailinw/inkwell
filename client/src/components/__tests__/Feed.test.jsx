// client/src/components/__tests__/Feed.test.jsx (new, Workshop 22)

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, test, expect, beforeEach } from "vitest";
import { Feed } from "../Feed";

beforeEach(() => {
  globalThis.fetch = vi.fn();
});

function renderFeed() {
  render(<Feed />, { wrapper: MemoryRouter });
}

test("lists posts with their authors", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      posts: [
        {
          id: "p1",
          title: "Hello",
          body: "World",
          publishedAt: "2026-12-01T15:30:00.000Z",
          author: { id: "u1", displayName: "Ada" }
        }
      ]
    })
  });

  renderFeed();

  expect(
    await screen.findByRole("heading", { name: "Hello" })
  ).toBeInTheDocument();
  expect(screen.getByText(/By Ada/)).toBeInTheDocument();
});

test("shows an error instead of loading forever when the request fails", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({ error: { code: "INTERNAL_ERROR" } })
  });

  renderFeed();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load posts."
  );
  expect(screen.queryByText("Loading posts…")).toBeNull();
});

test("shows an error when the network is unreachable", async () => {
  globalThis.fetch.mockRejectedValue(new TypeError("Failed to fetch"));

  renderFeed();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load posts."
  );
});
