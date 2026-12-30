// How the tile follows someone's text size. Run with: node --test
import assert from "node:assert/strict";
import { test } from "node:test";
import { resize } from "./views.js";

/** A stand-in for measuring: `high` is the room, and each row is as high as its letters. The first way to say something is twice as long. */
const shown = (best, scale, high, count = 5) => {
  let now;
  const fits = (rows, text, size) => { now = { rows, text, size }; return rows * size * (text ? 1 : 2) <= high; };
  resize(best, scale, { count, tiny: 11, fits, grow: (text, from, to) => { now = { rows: 1, text, size: Math.max(from, Math.min(to, high / (text ? 1 : 2))) }; } });
  return now;
};

test("smaller letters are smaller by just as much, and make room for more", () => {
  assert.deepEqual(shown({ rows: 2, text: 0, size: 40 }, 0.5, 160), { rows: 4, text: 0, size: 20 });
  assert.deepEqual(shown({ rows: 1, text: 1, size: 40 }, 0.5, 50), { rows: 1, text: 0, size: 20 }); // room to say all of it
  assert.equal(shown({ rows: 1, text: 0, size: 14 }, 0.6, 50).size, 11); // still readable
});

test("larger letters get fewer rows first, and then stop where the last one fits", () => {
  assert.deepEqual(shown({ rows: 2, text: 0, size: 40 }, 1.5, 160), { rows: 1, text: 0, size: 60 });
  assert.deepEqual(shown({ rows: 1, text: 0, size: 40 }, 1.6, 100), { rows: 1, text: 0, size: 50 });
});

test("a larger text size never gives smaller letters", () => {
  const all = [60, 70, 80, 90, 110, 120, 130, 140, 150, 160].map((percent) => shown({ rows: 3, text: 0, size: 26 }, percent / 100, 160).size);
  assert.deepEqual(all, all.toSorted((a, b) => a - b));
});
