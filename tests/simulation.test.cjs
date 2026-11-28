const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../assets/simulation.js");

function complete(choices) {
  let state = M.initialState(true);
  for (const event of M.EVENTS) {
    state = M.selectChoice(state, event.id, choices[event.id]);
    state = M.confirmChoice(state);
    state = M.advance(state);
  }
  return state;
}

test("all eight valid routes preserve protected money and reconcile every leu", () => {
  for (let mask = 0; mask < 8; mask++) {
    const choices = Object.fromEntries(
      M.EVENTS.map((event, i) => [event.id, event.choices[(mask >> i) & 1].id]),
    );
    const state = complete(choices);
    const expected = M.EVENTS.reduce(
      (sum, event) => sum + M.choiceFor(event, choices).cost,
      0,
    );
    assert.equal(state.stage, 3);
    assert.equal(M.totals(state.choices).spent, expected);
    assert.equal(M.totals(state.choices).cash, 270 - expected);
    assert.equal(M.totals(state.choices).flex, 200 - expected);
    assert.equal(
      M.totals(state.choices).cash - M.totals(state.choices).flex,
      70,
    );
    assert.deepEqual(M.restore(JSON.parse(JSON.stringify(state))), state);
    assert.equal(M.trajectory(state.choices).at(-1).balance, 200 - expected);
  }
});

test("preview does not spend money; confirmation cannot double debit or skip stages", () => {
  let state = M.initialState(true);
  assert.strictEqual(M.advance(state), state);
  assert.strictEqual(M.selectChoice(state, "surprise", "replace"), state);
  state = M.selectChoice(state, "concert", "buy");
  assert.equal(M.totals(state.choices).flex, 200);
  assert.equal(M.restore(state).pending, "buy");
  state = M.confirmChoice(state);
  assert.equal(M.totals(state.choices).flex, 110);
  assert.strictEqual(M.confirmChoice(state), state);
  assert.strictEqual(M.selectChoice(state, "concert", "nobuy"), state);
  assert.deepEqual(M.restore(state), state);
  assert.equal(M.advance(state).stage, 1);
});

test("comparison supports repeated independent changes without rewriting the original route", () => {
  const initial = complete({
    concert: "buy",
    subscription: "keep",
    surprise: "replace",
  });
  let changed = M.changeComparison(initial, "concert", "nobuy");
  changed = M.changeComparison(changed, "subscription", "cancel");
  changed = M.changeComparison(changed, "surprise", "borrow");
  assert.equal(M.totals(initial.choices).flex, 6);
  assert.equal(M.totals(changed.comparison).flex, 200);
  assert.deepEqual(changed.choices, initial.choices);
  changed = M.changeComparison(changed, "concert", "buy");
  assert.equal(M.totals(changed.comparison).flex, 110);
  assert.strictEqual(
    M.changeComparison(changed, "surprise", "invented"),
    changed,
  );
  assert.deepEqual(M.restore(changed), changed);
});

test("restore validates progress, truncates free text, migrates v2, and ignores injected values", () => {
  for (const invalid of [
    null,
    false,
    [],
    { version: 99 },
    { version: 3, started: "yes" },
  ])
    assert.deepEqual(M.restore(invalid), M.initialState());
  const state = M.restore({
    version: 3,
    started: true,
    stage: 3,
    choices: { concert: "buy", subscription: "invented", surprise: "replace" },
    feedback: { eventId: "subscription", choiceId: "keep" },
  });
  assert.equal(state.stage, 1);
  assert.deepEqual(state.choices, { concert: "buy" });
  assert.equal(state.feedback, null);
  const migrated = M.restore({
    version: 2,
    started: true,
    stage: 3,
    choices: { concert: "buy", subscription: "keep", surprise: "replace" },
    alternate: { eventId: "concert", from: "buy", to: "nobuy" },
    reflection: "a".repeat(300),
  });
  assert.equal(migrated.version, 3);
  assert.equal(migrated.comparison.concert, "nobuy");
  assert.equal(migrated.reflection.length, 240);
  assert.equal(M.restore({ ...migrated, stage: -1 }).stage, 0);
  assert.equal(M.restore({ ...migrated, stage: 900 }).stage, 0);
});

test("export contains actual alternative choices and excludes free text and identifiers", () => {
  let state = complete({
    concert: "buy",
    subscription: "cancel",
    surprise: "borrow",
  });
  state.reflection = "PRIVATE-TEXT-0791234567";
  state = M.changeComparison(state, "surprise", "replace");
  const text = M.summary(state);
  assert.match(text, /Flexibili rămași: 110 lei/);
  assert.match(text, /Flexibili rămași în alternativă: 45 lei/);
  assert.match(text, /Ziua 8: Cumpăr unul nou/);
  assert.doesNotMatch(text, /PRIVATE-TEXT|0791234567/);
});
