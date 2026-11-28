const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const E = require("../assets/experience-model.js");
const M = require("../assets/simulation.js");

test("plans are bounded, discretized and normalized without accepting malformed input", () => {
  assert.deepEqual(E.normalizePlan(null), { priority: "echilibru", reserve: 50 });
  for (const reserve of [NaN, Infinity, -Infinity, true, [], {}, "", "50<script>", "1e309"]) {
    assert.equal(E.normalizePlan({ reserve }).reserve, 50);
  }
  assert.deepEqual(E.normalizePlan({ priority: "rezerva", reserve: " 57 " }), { priority: "rezerva", reserve: 55 });
  assert.deepEqual(E.normalizePlan({ priority: "experienta", reserve: 102 }), { priority: "experienta", reserve: 100 });
  assert.equal(E.normalizePlan({ reserve: -20 }).reserve, 0);
  assert.equal(E.normalizePlan({ priority: "<img>", reserve: 2.5 }).priority, "echilibru");
  for (let reserve = -150; reserve <= 250; reserve += 0.5) {
    const result = E.normalizePlan({ reserve });
    assert.ok(result.reserve >= 0 && result.reserve <= 100);
    assert.equal(result.reserve % 5, 0);
  }
});

test("changing a reserve goal never changes or clamps the actual remaining balance", () => {
  const plan = Object.freeze({ priority: "rezerva", reserve: 50 });
  assert.deepEqual(E.budgetStatus(6, plan), { remaining: 6, goal: 50, gap: -44, availableAboveGoal: 0 });
  assert.deepEqual(E.budgetStatus(96, plan), { remaining: 96, goal: 50, gap: 46, availableAboveGoal: 46 });
  assert.equal(E.budgetStatus(-10, plan).remaining, -10);
  assert.equal(E.budgetStatus(-10, plan).gap, -60);
  for (const reserve of [0, 20, 50, 100]) {
    assert.equal(E.budgetStatus(71, { reserve }).remaining, 71);
  }
  for (const invalid of [NaN, Infinity, "<script>", [], null]) {
    assert.equal(E.budgetStatus(invalid, plan).remaining, 0);
  }
});

test("single-choice comparisons preserve the original route and reconcile all alternatives", () => {
  for (let mask = 0; mask < 8; mask++) {
    const original = Object.freeze(Object.fromEntries(M.EVENTS.map((event, i) => [event.id, event.choices[(mask >> i) & 1].id])));
    const originalTotal = M.totals(original).flex;
    for (const event of M.EVENTS) {
      for (const option of event.choices) {
        const changed = E.compareOne(original, event.id, option.id);
        assert.notStrictEqual(changed, original);
        assert.equal(Object.keys(changed).filter((key) => changed[key] !== original[key]).length, option.id === original[event.id] ? 0 : 1);
        const previousCost = M.choiceFor(event, original).cost;
        assert.equal(M.totals(changed).flex, originalTotal + previousCost - option.cost);
        assert.equal(M.totals(original).flex, originalTotal);
        assert.equal(M.totals(changed).protected, 70);
      }
    }
  }
});

test("invalid event or option identifiers produce an unchanged independent copy", () => {
  const source = Object.freeze({ concert: "buy", subscription: "keep", surprise: "replace" });
  for (const [event, option] of [["concert", "invented"], ["unknown", "buy"], ["__proto__", "buy"], ["constructor", "buy"], [null, null]]) {
    const result = E.compareOne(source, event, option);
    assert.deepEqual(result, source);
    assert.notStrictEqual(result, source);
  }
  assert.deepEqual(E.compareOne(null, "unknown", "none"), {});
});

test("the formative test accepts both financially viable adaptations", () => {
  const answers = { obligations: ["bill", "needs"], flexible: "130", afterWish: "40", adaptation: "reduce", opportunity: "experience" };
  for (const adaptation of ["reduce", "skip"]) {
    const grade = E.gradeTransfer({ ...answers, adaptation });
    assert.equal(grade.score, 5);
    assert.equal(grade.total, 5);
    assert.ok(grade.items.every((item) => item.correct && item.explanation.length > 20));
  }
  const funds = E.TRANSFER.budget - E.TRANSFER.needs - E.TRANSFER.bill;
  assert.equal(funds - 80 - E.TRANSFER.surprise, 0);
  assert.equal(funds - 0 - E.TRANSFER.surprise, 80);
  for (const adaptation of ["borrowNeeds", "ignoreBill"]) {
    const grade = E.gradeTransfer({ ...answers, adaptation });
    assert.equal(grade.score, 4);
    assert.equal(grade.items[3].correct, false);
  }
});

test("grading rejects omissions, extraneous obligations and partially numeric strings", () => {
  assert.equal(E.gradeTransfer({}).score, 0);
  const grade = E.gradeTransfer({ obligations: ["needs", "bill", "wish"], flexible: "130<script>", afterWish: [40], adaptation: "ignoreBill", opportunity: "income" });
  assert.equal(grade.score, 0);
  assert.equal(E.gradeTransfer({ obligations: ["needs", "needs", "bill"] }).items[0].correct, false);
  for (const value of [null, [], false, "payload", { flexible: NaN, afterWish: Infinity }]) {
    const grade = E.gradeTransfer(value);
    assert.ok(Number.isInteger(grade.score));
    assert.ok(grade.score >= 0 && grade.score <= 5);
    assert.equal(grade.items.length, 5);
  }
});

test("browser UMD export has the same behavior and isolated result data", () => {
  const context = vm.createContext({ PanaVineri: M });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../assets/experience-model.js"), "utf8"), context);
  assert.equal(context.PVExperience.budgetStatus(6, { reserve: 50 }).gap, -44);
  const first = E.gradeTransfer({});
  first.items[0].expected.push("wish");
  assert.deepEqual(E.gradeTransfer({}).items[0].expected, ["needs", "bill"]);
  assert.ok(Object.isFrozen(E.TRANSFER));
});
