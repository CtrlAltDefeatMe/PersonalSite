import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { findAnswer } from "./search.mjs";

const knowledge = JSON.parse(await readFile(new URL("knowledge.json", import.meta.url)));
const page = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("finds the right public product answer for common questions", () => {
  const questions = [
    ["What does KeyPiece do?", "What is KeyPiece?"],
    ["Can I import an entity list from Excel?", "Can I import an entity list or ownership from Excel?"],
    ["What does the Treasury view show?", "What does the Treasury view show?"],
    ["Where is my data stored?", "Where is my data stored?"],
    ["How do I see the group on a prior date?", "How do I see the group on a prior date?"],
    ["How can I calculate dividend withholding?", "Can I model dividends or bringing cash home?"],
    ["Does it generate a PDF org chart?", "What can I export?"],
  ];
  for (const [question, title] of questions) {
    assert.equal(findAnswer(question, knowledge)[0]?.question, title, question);
  }
});

test("declines unrelated or unsupported questions", () => {
  for (const question of ["", "How do I bake a cake?", "Who is president of Germany?", "Is the product free?", "Explain § 163(j) for my company"]) {
    assert.deepEqual(findAnswer(question, knowledge), [], question);
  }
});

test("every answer links to an existing page section", () => {
  for (const { section } of knowledge) assert.ok(page.includes(`id="${section}"`), section);
});
