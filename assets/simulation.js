/* The financial model is shared by the browser and the dependency-free tests. */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PanaVineri = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const BUDGET = Object.freeze({
    cash: 270,
    protected: 70,
    flexible: 200,
    reference: 50,
    days: 12,
  });
  const EVENTS = [
    {
      id: "concert",
      day: 1,
      daysLeft: 12,
      category: "Dorințe & priorități",
      symbol: "ticket",
      kicker: "Ziua 1 · mesaj de la un coleg",
      title: "Mai vii la concert?",
      copy: "Biletul costă 90 de lei. Prietenii cumpără azi, iar tu ai 200 de lei flexibili pentru cele 12 zile simulate.",
      detail:
        "Experiența are valoare. Și banii pe care îi păstrezi au un rol. Ce contează pentru tine acum?",
      choices: [
        {
          id: "buy",
          label: "Cumpăr biletul",
          cost: 90,
          note: "−90 lei",
          benefit: "Mergi la concert în intervalul simulat.",
          sacrifice: "Rămân cu 90 lei mai puțin pentru alegerile următoare.",
        },
        {
          id: "nobuy",
          label: "Nu cumpăr biletul",
          cost: 0,
          note: "0 lei",
          benefit: "Păstrezi 90 lei flexibili în scenariu.",
          sacrifice: "Renunți la concert în acest interval.",
        },
      ],
    },
    {
      id: "subscription",
      day: 4,
      daysLeft: 9,
      category: "Plăți care se repetă",
      symbol: "music",
      kicker: "Ziua 4 · perioada gratuită se termină",
      title: "Păstrezi muzica fără reclame?",
      copy: "Abonamentul costă 39 de lei pe lună. Plata pare mică, dar se repetă automat.",
      detail:
        "În aceste 12 zile se debitează o singură plată. La același tarif, 12 luni ar costa 468 lei.",
      choices: [
        {
          id: "keep",
          label: "Păstrez abonamentul",
          cost: 39,
          note: "−39 lei",
          benefit: "Ai muzică fără reclame în perioada plătită.",
          sacrifice: "Scad banii flexibili disponibili acum.",
        },
        {
          id: "cancel",
          label: "Îl opresc acum",
          cost: 0,
          note: "0 lei",
          benefit: "Păstrezi banii în simulare.",
          sacrifice: "Renunți la funcțiile plătite ale abonamentului.",
        },
      ],
    },
    {
      id: "surprise",
      day: 8,
      daysLeft: 5,
      category: "Cheltuieli neprevăzute",
      symbol: "charger",
      kicker: "Ziua 8 · apare ceva neplanificat",
      title: "Ți s-a stricat încărcătorul",
      copy: "Ai nevoie de telefon pentru drum și școală. Un încărcător nou costă 65 de lei, iar un coleg îți poate împrumuta unul până vineri.",
      detail:
        "O nevoie poate avea mai multe soluții. Compară costul de acum cu ce presupune fiecare variantă.",
      choices: [
        {
          id: "replace",
          label: "Cumpăr unul nou",
          cost: 65,
          note: "−65 lei",
          benefit: "Ai un încărcător propriu pentru telefon.",
          sacrifice: "Scad 65 lei din banii flexibili.",
        },
        {
          id: "borrow",
          label: "Împrumut până vineri",
          cost: 0,
          note: "0 lei",
          benefit: "Păstrezi banii în intervalul simulat.",
          sacrifice: "Folosești un obiect care trebuie returnat.",
        },
      ],
    },
  ];
  EVENTS.forEach((event) => {
    event.choices.forEach(Object.freeze);
    Object.freeze(event.choices);
    Object.freeze(event);
  });
  Object.freeze(EVENTS);

  function initialState(started = false) {
    return {
      version: 3,
      started: started === true,
      stage: 0,
      choices: {},
      comparison: {},
      pending: null,
      feedback: null,
      reflection: "",
    };
  }
  function choiceFor(event, choices = {}) {
    return event.choices.find((choice) => choice.id === choices[event.id]);
  }
  function totals(choices = {}) {
    const spent = EVENTS.reduce(
      (sum, event) => sum + (choiceFor(event, choices)?.cost || 0),
      0,
    );
    return {
      spent,
      cash: BUDGET.cash - spent,
      flex: BUDGET.flexible - spent,
      protected: BUDGET.protected,
    };
  }
  function restore(saved) {
    if (!saved || ![2, 3].includes(saved.version) || saved.started !== true)
      return initialState();
    const state = initialState(true);
    const requestedStage =
      Number.isInteger(saved.stage) &&
      saved.stage >= 0 &&
      saved.stage <= EVENTS.length
        ? saved.stage
        : 0;
    for (const event of EVENTS.slice(0, requestedStage)) {
      const choice = choiceFor(event, saved.choices || {});
      if (!choice) break;
      state.choices[event.id] = choice.id;
      state.stage += 1;
    }
    const current = EVENTS[state.stage];
    if (current && state.stage === requestedStage) {
      const feedbackChoice = current.choices.find(
        (choice) => choice.id === saved.feedback?.choiceId,
      );
      if (saved.feedback?.eventId === current.id && feedbackChoice) {
        state.choices[current.id] = feedbackChoice.id;
        state.feedback = { eventId: current.id, choiceId: feedbackChoice.id };
      } else if (
        current.choices.some((choice) => choice.id === saved.pending)
      ) {
        state.pending = saved.pending;
      }
    }
    if (state.stage === EVENTS.length) {
      state.reflection =
        typeof saved.reflection === "string"
          ? saved.reflection.slice(0, 240)
          : "";
      for (const event of EVENTS) {
        state.comparison[event.id] =
          choiceFor(event, saved.comparison || {})?.id ||
          state.choices[event.id];
      }
      // A saved v2 single-choice comparison becomes an editable comparison route.
      const legacy = saved.alternate;
      const event = EVENTS.find((item) => item.id === legacy?.eventId);
      if (
        saved.version === 2 &&
        event &&
        legacy.from === state.choices[event.id] &&
        event.choices.some((choice) => choice.id === legacy.to)
      ) {
        state.comparison[event.id] = legacy.to;
      }
    }
    return state;
  }
  function selectChoice(state, eventId, choiceId) {
    const event = EVENTS[state.stage];
    if (
      !state.started ||
      state.feedback ||
      event?.id !== eventId ||
      !event.choices.some((choice) => choice.id === choiceId)
    )
      return state;
    return { ...state, pending: choiceId };
  }
  function confirmChoice(state) {
    const event = EVENTS[state.stage];
    if (
      !state.started ||
      state.feedback ||
      !event?.choices.some((choice) => choice.id === state.pending)
    )
      return state;
    return {
      ...state,
      choices: { ...state.choices, [event.id]: state.pending },
      feedback: { eventId: event.id, choiceId: state.pending },
      pending: null,
    };
  }
  function advance(state) {
    if (!state.feedback || state.feedback.eventId !== EVENTS[state.stage]?.id)
      return state;
    const next = {
      ...state,
      stage: state.stage + 1,
      feedback: null,
      pending: null,
    };
    if (next.stage === EVENTS.length) next.comparison = { ...next.choices };
    return next;
  }
  function changeComparison(state, eventId, choiceId) {
    const event = EVENTS.find((item) => item.id === eventId);
    if (
      state.stage !== EVENTS.length ||
      !event?.choices.some((choice) => choice.id === choiceId)
    )
      return state;
    return {
      ...state,
      comparison: {
        ...state.choices,
        ...state.comparison,
        [eventId]: choiceId,
      },
    };
  }
  function trajectory(choices = {}) {
    let balance = BUDGET.flexible;
    const points = [{ day: 0, balance }];
    for (const event of EVENTS) {
      points.push({ day: event.day, balance });
      balance -= choiceFor(event, choices)?.cost || 0;
      points.push({ day: event.day, balance });
    }
    points.push({ day: BUDGET.days, balance });
    return points;
  }
  function format(value) {
    return (
      new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 }).format(
        value,
      ) + " lei"
    );
  }
  function summary(state) {
    const total = totals(state.choices);
    const lines = [
      "PÂNĂ VINERI — Rezumatul simulării",
      "",
      "Buget inițial: 270 lei",
      "Alocați pentru necesități: 70 lei",
      "Buget flexibil inițial: 200 lei",
      "Cheltuit pe alegeri: " + format(total.spent),
      "Flexibili rămași: " + format(total.flex),
      "",
      "Traseul inițial:",
    ];
    for (const event of EVENTS) {
      const choice = choiceFor(event, state.choices);
      if (choice)
        lines.push(
          "Ziua " +
            event.day +
            ": " +
            choice.label +
            " (cost: " +
            format(choice.cost) +
            ")",
        );
    }
    if (
      state.stage === EVENTS.length &&
      EVENTS.some(
        (event) => state.comparison[event.id] !== state.choices[event.id],
      )
    ) {
      lines.push("", "Traseul alternativ:");
      for (const event of EVENTS) {
        const choice = choiceFor(event, state.comparison);
        if (choice)
          lines.push(
            "Ziua " +
              event.day +
              ": " +
              choice.label +
              " (cost: " +
              format(choice.cost) +
              ")",
          );
      }
      lines.push(
        "Flexibili rămași în alternativă: " +
          format(totals(state.comparison).flex),
      );
    }
    lines.push(
      "",
      "Scenariu fictiv, cu bani fictivi. Reperul de 50 lei este didactic, nu o regulă universală.",
      "Export anonim: nu include regula personală sau un identificator.",
    );
    return lines.join("\n");
  }
  return Object.freeze({
    BUDGET,
    EVENTS,
    initialState,
    choiceFor,
    totals,
    restore,
    selectChoice,
    confirmChoice,
    advance,
    changeComparison,
    trajectory,
    format,
    summary,
  });
});
