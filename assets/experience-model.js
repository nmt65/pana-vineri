/* Personal planning and formative transfer. Load after simulation.js in browsers. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./simulation.js"));
  } else {
    root.PVExperience = factory(root.PanaVineri);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (simulation) {
  "use strict";

  const PRIORITIES = Object.freeze(["experienta", "rezerva", "echilibru"]);
  const TRANSFER = Object.freeze({
    budget: 240,
    needs: 75,
    bill: 35,
    wish: 90,
    surprise: 50,
  });

  function record(value) {
    return value && typeof value === "object" && !Array.isArray(value)
      ? value
      : {};
  }

  // Accept finite numbers and ordinary numeric input values, without coercing
  // booleans, arrays, empty strings, Infinity or partially numeric markup.
  function numeric(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : null;
    if (typeof value !== "string") return null;
    const input = value.trim();
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input)) return null;
    const result = Number(input);
    return Number.isFinite(result) ? result : null;
  }

  function normalizePlan(raw) {
    const source = record(raw);
    const value = numeric(source.reserve);
    const bounded = value === null ? 50 : Math.max(0, Math.min(100, value));
    return {
      priority: PRIORITIES.includes(source.priority) ? source.priority : "echilibru",
      reserve: Math.round(bounded / 5) * 5,
    };
  }

  function budgetStatus(flexible, plan) {
    const parsed = numeric(flexible);
    const remaining = parsed === null ? 0 : parsed;
    const goal = normalizePlan(plan).reserve;
    const gap = remaining - goal;
    // A personal goal does not subtract money or manufacture a new balance.
    return { remaining, goal, gap, availableAboveGoal: Math.max(0, gap) };
  }

  function compareOne(choices, eventId, optionId) {
    const result = { ...record(choices) };
    const events = Array.isArray(simulation?.EVENTS) ? simulation.EVENTS : [];
    const event = events.find((item) => item.id === eventId);
    if (event && event.choices.some((option) => option.id === optionId)) {
      result[event.id] = optionId;
    }
    return result;
  }

  function gradeTransfer(answers) {
    const a = record(answers);
    const obligations = a.obligations;
    const flexible = TRANSFER.budget - TRANSFER.needs - TRANSFER.bill;
    const afterWish = flexible - TRANSFER.wish;
    const items = [
      {
        correct:
          Array.isArray(obligations) &&
          obligations.length === 2 &&
          obligations.includes("needs") &&
          obligations.includes("bill"),
        expected: ["needs", "bill"],
        explanation:
          "Transportul și mâncarea (75 lei) și plata recurentă (35 lei) sunt obligațiile deja cunoscute: 110 lei în total.",
      },
      {
        correct: numeric(a.flexible) === flexible,
        expected: flexible,
        explanation: "240 − 75 − 35 = 130 lei flexibili, după separarea obligațiilor cunoscute.",
      },
      {
        correct: numeric(a.afterWish) === afterWish,
        expected: afterWish,
        explanation: "130 − 90 = 40 lei flexibili după ieșire; costul neprevăzut de 50 lei depășește acest disponibil cu 10 lei.",
      },
      {
        correct: a.adaptation === "reduce" || a.adaptation === "skip",
        expected: ["reduce", "skip"],
        explanation:
          "Reducerea ieșirii la 80 lei lasă exact 50 lei pentru costul nou. Renunțarea la ieșire lasă 80 lei după plata lui. Ambele variante protejează cei 110 lei pentru obligații.",
      },
      {
        correct: a.opportunity === "experience",
        expected: "experience",
        explanation:
          "Planul revizuit sacrifică experiența inițială sau o parte din ea. Banii păstrați nu sunt un venit nou, iar alegerea poate fi justificată prin prioritățile tale.",
      },
    ];
    return {
      score: items.reduce((sum, item) => sum + Number(item.correct), 0),
      total: 5,
      items,
    };
  }

  return Object.freeze({ normalizePlan, budgetStatus, compareOne, TRANSFER, gradeTransfer });
});
