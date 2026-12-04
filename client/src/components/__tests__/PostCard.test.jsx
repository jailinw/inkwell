// client/src/components/__tests__/PostCard.test.jsx (new, Workshop 22)

import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import { PostCard } from "../PostCard";

test("shows the author's name and the publish date", () => {
  const publishedAt = "2026-12-01T15:30:00.000Z";

  render(
    <ul>
      <PostCard
        post={{
          id: "p1",
          title: "Hello",
          body: "World",
          publishedAt,
          author: { id: "u1", displayName: "Ada" }
        }}
      />
    </ul>
  );

  expect(screen.getByText(/By Ada/)).toBeInTheDocument();

  const time = screen.getByText(new Date(publishedAt).toLocaleDateString());
  expect(time.tagName).toBe("TIME");
  expect(time).toHaveAttribute("dateTime", publishedAt);
});

test("falls back to 'Unknown author' when the post has no author", () => {
  render(
    <ul>
      <PostCard post={{ id: "p1", title: "Hello", body: "World" }} />
    </ul>
  );

  expect(screen.getByText(/By Unknown author/)).toBeInTheDocument();
});
