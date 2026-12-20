import test from "node:test";
import assert from "node:assert/strict";
import {
  drawPrompt,
  formatDuration,
  formatPhrase,
  getWinningTeamIndices,
  nextTeamIndex,
  phraseKey
} from "./game-logic.mjs";

test("formats the complete prompt in the expected word order", () => {
  assert.equal(
    formatPhrase({ person: "Julenissen", activity: "danser swing", place: "på stranden" }),
    "Julenissen danser swing på stranden"
  );
});

test("draws an unused combination, then reshuffles after every combination is used", () => {
  const library = { people: ["A"], activities: ["B"], places: ["C", "D"] };
  const used = new Set([phraseKey("A", "B", "C")]);
  const next = drawPrompt(library, used, () => 0);
  assert.equal(next.place, "D");
  used.add(next.key);
  const recycled = drawPrompt(library, used, () => 0);
  assert.equal(recycled.place, "C");
});

test("cycles from the last team to the first", () => {
  assert.equal(nextTeamIndex(1, 2), 0);
  assert.equal(nextTeamIndex(2, 3), 0);
});

test("formats elapsed time to tenths of a second", () => {
  assert.equal(formatDuration(0), "0:00.0");
  assert.equal(formatDuration(61540), "1:01.5");
});

test("picks the team with the shortest combined time and preserves ties", () => {
  assert.deepEqual(getWinningTeamIndices([72500, 64800, 81000]), [1]);
  assert.deepEqual(getWinningTeamIndices([64800, 64800, 81000]), [0, 1]);
});

test("rejects a library with an empty category", () => {
  assert.throws(
    () => drawPrompt({ people: [], activities: ["danser"], places: ["på stranden"] }),
    /minst ett valg/
  );
});

test("rejects incomplete team-time results", () => {
  assert.throws(() => getWinningTeamIndices([1000]), /minst to lag/);
});
