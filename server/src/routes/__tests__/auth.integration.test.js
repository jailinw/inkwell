// server/src/routes/__tests__/auth.integration.test.js (new, Workshop 22)
//
// Exercises the real auth routes, service, and database together. Two
// Workshop 22 defects are covered at the HTTP level:
//   - a wrong password used to crash with "logger is not defined" and
//     return 400 instead of 401;
//   - register and login used to return the user's email address.
// Kept in its own file so its requests get their own rate-limiter state
// (each Jest test file loads app.js afresh).

import request from "supertest";
import { app } from "../../app.js";
import { prisma } from "../../db/client.js";
import { resetDatabase } from "../../test-utils/fixtures.js";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

const account = {
  email: "bob@example.com",
  displayName: "Bob",
  password: "correcthorse"
};

test("register responds with only public user fields", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send(account);

  expect(res.status).toBe(201);
  expect(res.body.user).toEqual({
    id: expect.any(String),
    displayName: "Bob"
  });
  expect(JSON.stringify(res.body)).not.toContain(account.email);
  expect(res.body.accessToken).toEqual(expect.any(String));
});

test("a wrong password returns 401 with a generic message, not a crash", async () => {
  await request(app).post("/api/auth/register").send(account);

  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: account.email, password: "wrong-password" });

  expect(res.status).toBe(401);
  expect(res.body.error).toEqual({
    code: "INVALID_CREDENTIALS",
    message: "Invalid email or password."
  });
});
