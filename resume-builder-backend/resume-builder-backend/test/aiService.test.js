const test = require("node:test");
const assert = require("node:assert");
const { improveText } = require("../src/services/aiService");

const ask = () => improveText({ fieldLabel: "x", text: "y", instruction: "z" });
const ok = { ok: true, json: async () => ({ choices: [{ message: { content: "done" } }] }) };
const limited = { ok: false, status: 429, text: async () => "" };

test("uses the backup provider, and reports 429 when both are limited", async (t) => {
  process.env.OPENAI_API_KEY = "a";
  process.env.FALLBACK_API_KEY = "b";
  t.mock.method(console, "error", () => {});
  const fetch = t.mock.method(global, "fetch", async () => limited);
  await assert.rejects(ask, { statusCode: 429 });
  assert.equal(fetch.mock.callCount(), 2);
  fetch.mock.mockImplementation(async (url) => (url.includes("groq") ? ok : limited));
  assert.equal(await ask(), "done");
});
