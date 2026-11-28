(() => {
  "use strict";
  const M = window.PanaVineri;
  const { EVENTS: events, BUDGET: budget, format } = M;
  const STORAGE = "pana-vineri-state-v3";
  const LEGACY_STORAGE = "pana-vineri-state-v2";
  const dayNames = [
    "Lun",
    "Mar",
    "Mie",
    "Joi",
    "Vin",
    "Sâm",
    "Dum",
    "Lun",
    "Mar",
    "Mie",
    "Joi",
    "Vin",
  ];
  const $ = (id) => document.getElementById(id);
  let storageWarning = "";
  let state = load();
  let view =
    state.started && !["#acasa", "#laborator"].includes(location.hash)
      ? "game"
      : "home";
  const intro = document.querySelector(".intro");
  const game = document.querySelector(".game");
  const scene = $("scene");
  const resetDialog = $("reset-dialog");
  const finishDialog = $("finish-dialog");
  const resetButton = $("reset-open");
  const icons = {
    ticket:
      '<path d="M4 7h24v5a4 4 0 0 0 0 8v5H4v-5a4 4 0 0 0 0-8V7Z"/><path d="M21 8v3m0 4v2m0 4v3M10 13l5 3-5 3v-6Z"/>',
    music:
      '<path d="M12 24V8l15-3v16M12 12l15-3"/><ellipse cx="8" cy="24" rx="4" ry="3"/><ellipse cx="23" cy="21" rx="4" ry="3"/>',
    charger:
      '<path d="M10 3v6m12-6v6M8 9h16v8a8 8 0 0 1-16 0V9Zm8 16v4M18 13l-4 5h5l-4 5"/>',
    check: '<path d="m7 16 6 6L26 9"/>',
    arrow: '<path d="M5 16h22m-8-8 8 8-8 8"/>',
    shield:
      '<path d="m16 3 11 4v8c0 7-11 14-11 14S5 22 5 15V7l11-4Z"/><path d="m11 15 4 4 7-8"/>',
    compare: '<path d="M7 7h19m-5-5 5 5-5 5M25 25H6m5-5-5 5 5 5"/>',
    wallet:
      '<path d="M27 10V6H7a4 4 0 0 0 0 8h22v14H7a4 4 0 0 1-4-4V10m26 7h-8v7h8M24 20h1"/>',
  };
  function icon(name, className = "") {
    return `<svg class="ui-icon ${className}" viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.wallet}</svg>`;
  }
  function escapeHtml(value) {
    return String(value).replace(
      /[&<>'"]/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[char],
    );
  }
  function load() {
    try {
      const saved =
        localStorage.getItem(STORAGE) ?? localStorage.getItem(LEGACY_STORAGE);
      return M.restore(saved ? JSON.parse(saved) : null);
    } catch {
      storageWarning =
        "Salvarea locală nu este disponibilă sau nu a putut fi citită. Poți continua pe această pagină.";
      return M.initialState();
    }
  }
  function showStorageStatus() {
    let status = $("storage-status");
    if (!status) {
      status = document.createElement("p");
      status.id = "storage-status";
      status.className = "storage-status";
      status.setAttribute("role", "status");
      document
        .querySelector(".topbar")
        .insertAdjacentElement("afterend", status);
    }
    status.hidden = !storageWarning;
    status.textContent = storageWarning;
  }
  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
      localStorage.removeItem(LEGACY_STORAGE);
      storageWarning = "";
      showStorageStatus();
      return true;
    } catch {
      storageWarning =
        "Browserul a blocat salvarea. Poți juca în continuare, dar progresul se poate pierde când închizi pagina.";
      showStorageStatus();
      return false;
    }
  }
  function totals(choices = state.choices) {
    return M.totals(choices);
  }
  function selectedFor(event, choices = state.choices) {
    return M.choiceFor(event, choices);
  }
  function moveFocus(id) {
    $(id)?.focus({ preventScroll: false });
  }

  function updateChrome() {
    const total = totals();
    $("cash").textContent = format(total.cash);
    $("flex").textContent = format(total.flex);
    const current = events[state.stage];
    const decisionCount = state.stage + (state.feedback ? 1 : 0);
    if ($("journey-count"))
      $("journey-count").textContent = `${decisionCount} / 3 alegeri`;
    $("status-copy").textContent = current
      ? `Ziua ${current.day} din 12 · ${current.daysLeft} zile rămase, inclusiv azi.`
      : "12 zile, trei alegeri și un traseu care îți aparține.";
    const activeIndex = current ? current.day - 1 : 11;
    $("ticket-strip").style.setProperty(
      "--ticket-width",
      `${(100 * (12 - activeIndex)) / 12}%`,
    );
    $("week")
      .querySelectorAll(".day")
      .forEach((day) => day.remove());
    $("week").insertAdjacentHTML(
      "beforeend",
      dayNames
        .map((name, index) => {
          const event = events.find((item) => item.day === index + 1);
          const dayClass =
            index < activeIndex ? "past" : index === activeIndex ? "now" : "";
          const label = `Ziua ${index + 1}, ${name}${event ? ", " + event.category : ""}${index === activeIndex ? ", acum" : ""}`;
          return `<span class="day ${dayClass}${event ? " event-day" : ""}" aria-label="${label}"${index === activeIndex ? ' aria-current="step"' : ""}><span class="day-name">${name}</span><strong>${index + 1}</strong>${event ? '<i class="day-dot" aria-hidden="true"></i>' : ""}</span>`;
        })
        .join(""),
    );
  }

  function receipt(event) {
    const total = totals();
    const completed = events.filter((item) => selectedFor(item));
    return `<aside class="receipt-aside"><article class="receipt"><div class="paper-head"><strong>BONUL TRASEULUI</strong><span>ZIUA ${event.day}</span></div><h3>Fiecare leu contează.</h3><div class="receipt-row"><span>Buget de pornire</span><strong>270 lei</strong></div><div class="receipt-row protected-row"><span>Drum & mâncare</span><strong>70 lei separat</strong></div>${completed.map((item) => `<div class="receipt-row"><span>${item.id === "concert" ? "Concert" : item.id === "subscription" ? "Muzică" : "Încărcător"}</span><strong>−${format(selectedFor(item).cost)}</strong></div>`).join("")}<div class="receipt-total-label">FLEXIBILI ACUM</div><div class="receipt-result">${format(total.flex)}</div><div class="budget-meter" role="img" aria-label="${format(total.flex)} din cei 200 lei flexibili inițiali"><span style="width:${total.flex / 2}%"></span><i style="left:25%" aria-hidden="true"></i></div><p class="receipt-note">Reper de explorat: <strong>50 lei la final</strong></p><div class="receipt-barcode" aria-hidden="true"></div><p class="receipt-footnote">SIMULARE · FĂRĂ BANI REALI</p></article><div class="tip">${icon("shield")}<div><strong>Cei 70 lei sunt protejați.</strong><p>Deciziile schimbă doar bugetul flexibil. Reperul de 50 lei este didactic, nu o regulă universală.</p></div></div></aside>`;
  }
  function eventVisual(event) {
    const visualCopy =
      event.id === "concert"
        ? ["BILET DE CONCERT", "LIVE", "90 lei · o experiență"]
        : event.id === "subscription"
          ? ["ABONAMENT LUNAR", "PLAY", "39 lei · în fiecare lună"]
          : ["PLANURI NEPREVĂZUTE", "RESTART", "65 lei · sau o altă soluție"];
    return `<div class="event-visual event-visual-${event.id}" aria-hidden="true"><div class="event-symbol">${icon(event.symbol)}</div><div class="event-visual-copy"><span>${visualCopy[0]}</span><strong>${visualCopy[1]}</strong><small>${visualCopy[2]}</small></div><svg class="event-visual-decoration" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5v90M5 50h90M18 18l64 64M18 82l64-64" fill="none" stroke="currentColor" stroke-width="1"/></svg></div>`;
  }
  function renderEvent(event) {
    const total = totals();
    scene.innerHTML = `<div class="scene"><article class="decision"><div class="scene-progress"><span>DECIZIA 0${state.stage + 1} / 03</span><span>${event.category}</span></div>${eventVisual(event)}<p class="scene-day">${event.kicker}</p><h2 id="scene-title" tabindex="-1">${event.title}</h2><p class="decision-copy">${event.copy}</p><p class="detail">${event.detail}</p><div class="choices" role="group" aria-label="Alege o variantă; confirmi în pasul următor">${event.choices.map((choice, index) => `<button class="choice choice-option${state.pending === choice.id ? " is-selected" : ""}" type="button" data-event="${event.id}" data-choice="${choice.id}" aria-pressed="${state.pending === choice.id}"><span class="choice-letter" aria-hidden="true">${index === 0 ? "A" : "B"}</span><span class="choice-content"><strong>${choice.label}</strong><small>Rămân ${format(total.flex - choice.cost)} flexibili</small></span><span class="choice-cost">${choice.note}</span></button>`).join("")}</div><div id="choice-preview" class="choice-preview" role="status" aria-live="polite"></div><button type="button" class="continue decision-confirm" id="confirm-choice"${state.pending ? "" : " disabled"}>Confirmă alegerea ${icon("arrow")}</button><p class="decision-hint">Bugetul se schimbă doar după confirmare.</p></article>${receipt(event)}</div>`;
    updatePreview();
  }
  function updatePreview() {
    const event = events[state.stage];
    const choice = event?.choices.find((item) => item.id === state.pending);
    const preview = $("choice-preview");
    if (!preview) return;
    scene.querySelectorAll("[data-choice]").forEach((button) => {
      const active = button.dataset.choice === state.pending;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("confirm-choice").disabled = !choice;
    if (!choice) {
      preview.innerHTML = `<span class="preview-hint">${icon("compare")} Alege o variantă și vezi impactul înainte să confirmi.</span>`;
      return;
    }
    const after = totals().flex - choice.cost;
    preview.innerHTML = `<div class="preview-numbers"><div><span>Cost acum</span><strong>${format(choice.cost)}</strong></div><div><span>Flexibili după</span><strong>${format(after)}</strong></div><div><span>Ritm orientativ</span><strong>${format(after / event.daysLeft)}<small> / zi</small></strong></div></div><p class="preview-tradeoff">${choice.benefit} ${choice.sacrifice}</p><p class="preview-footnote">Media împarte banii rămași la ${event.daysLeft} zile, inclusiv azi. Nu este o cheltuială automată.</p>`;
  }
  function renderFeedback(event) {
    const choice = selectedFor(event);
    const after = totals().flex;
    const next = events[state.stage + 1];
    scene.innerHTML = `<div class="scene feedback-scene"><section class="feedback"><span class="feedback-check">${icon("check")}</span><p class="scene-day">Decizia ${state.stage + 1} a fost înregistrată</p><h2 id="scene-title" tabindex="-1">${choice.label}</h2><p>${choice.benefit} ${choice.sacrifice}</p><div class="feedback-equation" aria-label="${format(after + choice.cost)} minus ${format(choice.cost)} egal ${format(after)}"><div><span>Înainte</span><strong>${format(after + choice.cost)}</strong></div><b aria-hidden="true">−</b><div><span>Cost</span><strong>${format(choice.cost)}</strong></div><b aria-hidden="true">=</b><div class="feedback-after"><span>Flexibili acum</span><strong>${format(after)}</strong></div></div><p class="feedback-safety">${icon("shield")} Cei 70 lei pentru necesități rămân separați.</p><div class="next-chapter"><span>${next ? `URMEAZĂ · ZIUA ${next.day}` : "URMEAZĂ · VINERI"}</span><p>${next ? next.category : "Bilanțul și traseele alternative"}</p></div><button type="button" class="continue" id="continue-choice">${next ? `Continuă spre ziua ${next.day}` : "Descoperă bilanțul"} ${icon("arrow")}</button></section>${receipt(event)}</div>`;
  }
  function historyCard(event) {
    const original = selectedFor(event);
    const alternative = selectedFor(event, state.comparison);
    return `<article class="history-card"><div class="history-heading">${icon(event.symbol)}<small>Ziua ${event.day}</small></div><h3 id="history-${event.id}">${event.id === "concert" ? "Concertul" : event.id === "subscription" ? "Abonamentul" : "Încărcătorul"}</h3><p class="original-choice"><span>Ai ales</span>${original.label} · ${format(original.cost)}</p><div class="compare-options" role="group" aria-label="Testează alternative pentru ${event.title}">${event.choices.map((choice) => `<button class="compare-option${alternative?.id === choice.id ? " is-selected" : ""}" type="button" data-comparison="${event.id}" data-option="${choice.id}" aria-pressed="${alternative?.id === choice.id}"><span>${choice.label}</span><strong>${choice.cost ? "−" : ""}${format(choice.cost)}</strong></button>`).join("")}</div></article>`;
  }
  function chart() {
    const x = (day) => 46 + day * 45;
    const y = (balance) => 170 - balance * 0.65;
    const path = (choices) =>
      M.trajectory(choices)
        .map(
          (point, index) =>
            `${index ? "L" : "M"} ${x(point.day)} ${y(point.balance)}`,
        )
        .join(" ");
    const changed = events.some(
      (event) => state.choices[event.id] !== state.comparison[event.id],
    );
    const originalPoints = M.trajectory(state.choices);
    const alternativePoints = M.trajectory(state.comparison);
    const balanceAt = (points, day) =>
      points.reduce(
        (balance, point) => (point.day <= day ? point.balance : balance),
        budget.flexible,
      );
    const dataRows = [0, 1, 4, 8, 12]
      .map(
        (day) =>
          `<tr><th scope="row">${day === 0 ? "Start" : day === 12 ? "Vineri" : "Ziua " + day}</th><td>${format(balanceAt(originalPoints, day))}</td><td>${format(balanceAt(alternativePoints, day))}</td></tr>`,
      )
      .join("");
    return `<div class="outcome-chart"><svg viewBox="0 0 620 214" role="img" aria-labelledby="chart-title chart-description"><title id="chart-title">Cum s-a schimbat bugetul flexibil</title><desc id="chart-description">Traseul inițial pornește de la 200 lei și ajunge la ${format(totals().flex)}. ${changed ? `Alternativa ajunge la ${format(totals(state.comparison).flex)}.` : ""} Linia punctată marchează reperul didactic de 50 lei.</desc>${[200, 100, 50, 0].map((amount) => `<line x1="46" y1="${y(amount)}" x2="586" y2="${y(amount)}" class="chart-grid${amount === 50 ? " chart-reference" : ""}"/><text x="34" y="${y(amount) + 4}" text-anchor="end" class="chart-axis">${amount}</text>`).join("")}<path d="${path(state.choices)}" class="chart-route"/>${changed ? `<path d="${path(state.comparison)}" class="chart-route chart-alternative"/>` : ""}${[0, 1, 4, 8, 12].map((day) => `<text x="${x(day)}" y="196" text-anchor="middle" class="chart-axis${day === 0 ? ' chart-start' : ''}">${day === 0 ? "Start" : day === 12 ? "Vineri" : "Ziua " + day}</text>`).join("")}</svg><div class="chart-legend"><span><i class="legend-original"></i>Traseul inițial</span>${changed ? '<span><i class="legend-alternative"></i>Alternativa ta</span>' : ""}<span><i class="legend-reference"></i>Reper: 50 lei</span></div><details class="chart-data"><summary>Vezi valorile pe zile</summary><table><caption>Bani flexibili după alegerea zilei respective</caption><thead><tr><th scope="col">Moment</th><th scope="col">Traseul inițial</th><th scope="col">Alternativa</th></tr></thead><tbody>${dataRows}</tbody></table></details></div>`;
  }
  function comparisonSummary() {
    const original = totals();
    const alternative = totals(state.comparison);
    const difference = alternative.flex - original.flex;
    const count = events.filter(
      (event) => state.choices[event.id] !== state.comparison[event.id],
    ).length;
    return `<div class="compare-grid"><div class="route"><span>Traseul tău inițial</span><strong>${format(original.flex)}</strong><small>flexibili la final</small></div><div class="route alt"><span>${count ? "Traseul alternativ" : "Aceleași alegeri, deocamdată"}</span><strong>${format(alternative.flex)}</strong><small>${count ? `${difference > 0 ? "+" : ""}${format(difference)} față de original` : "Schimbă o opțiune mai jos"}</small></div></div><p class="comparison-note">${count ? `${count === 1 ? "O alegere schimbată" : count + " alegeri schimbate"}. Traseul inițial rămâne păstrat. Banii rămași arată o consecință, nu valoarea alegerilor tale.` : "Poți combina liber cele trei alternative. Observă atât banii rămași, cât și experiențele sau avantajele la care renunți."}</p>`;
  }
  function insights() {
    const total = totals();
    const beforeSurprise = totals({
      concert: state.choices.concert,
      subscription: state.choices.subscription,
    }).flex;
    return `<div class="insight-grid"><article class="insight-card"><span class="insight-number">01</span><h3>Spațiul de manevră</h3><p>Ai încheiat cu <strong>${format(total.flex)} flexibili</strong>, ${total.flex >= 50 ? `${format(total.flex - 50)} peste` : `${format(50 - total.flex)} sub`} reperul didactic. Ce ai câștigat în schimbul banilor cheltuiți?</p></article><article class="insight-card"><span class="insight-number">02</span><h3>Mic, dar repetat</h3><p><strong>39 lei × 12 luni = 468 lei.</strong> În această rundă ${state.choices.subscription === "keep" ? "ai plătit o singură lună" : "ai oprit abonamentul"}. Frecvența schimbă costul total.</p></article><article class="insight-card"><span class="insight-number">03</span><h3>Când planul se schimbă</h3><p>În ziua 8 aveai <strong>${format(beforeSurprise)} flexibili</strong> înaintea problemei cu încărcătorul. Alegerile anterioare au stabilit opțiunile de atunci.</p></article></div>`;
  }
  function renderFinal() {
    const total = totals();
    scene.innerHTML = `<div class="final"><section class="final-head"><div class="final-heading"><p class="scene-day">Ziua 12 · vineri · traseu încheiat</p><h2 id="scene-title" tabindex="-1">Ai ajuns până vineri.</h2><p>Trei decizii. Consecințe diferite. Acum poți vedea povestea banilor tăi și explora ce s-ar fi întâmplat altfel.</p><span class="result-badge">${icon("check")} 3 din 3 alegeri explorate</span></div><div class="final-balance"><span>FLEXIBILI LA FINAL</span><strong>${new Intl.NumberFormat("ro-RO").format(total.flex)}<small>lei</small></strong><p>din cei 200 lei de la început</p></div><div class="result-grid"><div><span>Cheltuit pe alegeri</span><strong>${format(total.spent)}</strong></div><div><span>Alocați pentru necesități</span><strong>70 lei</strong></div><div><span>În portofel la final</span><strong>${format(total.cash)}</strong></div></div></section><section class="insights-section" aria-labelledby="insights-title"><p class="eyebrow">Dincolo de cifre</p><h3 id="insights-title" class="section-title">Ce îți spune traseul tău?</h3>${insights()}</section><section class="compare" data-active="true" aria-labelledby="compare-title"><div class="section-heading"><div><p class="eyebrow">Laboratorul de alternative</p><h3 id="compare-title" tabindex="-1">Și dacă alegeai altfel?</h3></div><button class="reset" type="button" id="reset-comparison">Revino la alegerile inițiale</button></div><div id="comparison-summary" aria-live="polite" aria-atomic="true">${comparisonSummary()}</div><div class="history">${events.map(historyCard).join("")}</div><div id="comparison-chart">${chart()}</div></section><section class="summary-panel"><div><p class="eyebrow">Bonul tău de final</p><h3>Ia ideile bune cu tine.</h3><p>Descarcă alegerile și calculele. Exportul anonim nu include regula personală.</p></div><button class="continue" type="button" id="download-summary">Descarcă rezumatul ${icon("arrow")}</button></section><section class="reflection"><p class="eyebrow">Un pas pentru data viitoare</p><label for="reflection">Ce regulă ai lua în viața reală?</label><textarea id="reflection" maxlength="240" placeholder="De exemplu: înainte de un abonament, verific cât costă într-un an." aria-describedby="reflection-privacy">${escapeHtml(state.reflection)}</textarea><div class="reflection-meta"><p class="terms" id="reflection-privacy">Rămâne doar în acest browser. Evită numele sau alte date personale.</p><span id="reflection-count" class="reflection-count">${state.reflection.length}/240</span></div><button type="button" class="save" id="save-reflection">Salvează regula</button><span class="save-status" id="save-status" role="status"></span><div class="session-finish"><p>Dispozitiv folosit la clasă?</p><button type="button" class="reset" id="finish-reset">Încheie și șterge sesiunea</button></div></section></div>`;
  }
  function render(move = false) {
    const active = view === "game" && state.started;
    $("home-open").hidden = !active;
    resetButton.hidden = !state.started;
    $("start").innerHTML =
      `${state.started ? "Continuă simularea" : "Începe cele 12 zile"} ${icon("arrow")}`;
    $("start").setAttribute(
      "aria-label",
      state.started ? "Continuă simularea salvată" : "Începe cele 12 zile",
    );
    $("skip-content").href = active ? "#joc" : "#acasa";
    intro.dataset.hidden = String(active);
    game.dataset.active = String(active);
    document.body.dataset.view = active ? "game" : "home";
    showStorageStatus();
    if (!active) return;
    updateChrome();
    if (state.stage < events.length) {
      if (state.feedback) renderFeedback(events[state.stage]);
      else renderEvent(events[state.stage]);
    } else renderFinal();
    if (move) moveFocus("scene-title");
  }
  function start() {
    if (!state.started) state = M.initialState(true);
    view = "game";
    save();
    history.replaceState(null, "", "#joc");
    render(true);
  }
  function showHome(target = "#acasa") {
    view = "home";
    history.replaceState(null, "", target);
    render();
    const targetId = target === "#laborator" ? "lab-title" : "intro-title";
    moveFocus(targetId);
    if (target === "#laborator")
      $("laborator")?.scrollIntoView({ block: "start" });
  }
  function clearSession() {
    try {
      localStorage.removeItem(STORAGE);
      localStorage.removeItem(LEGACY_STORAGE);
      storageWarning = "";
    } catch {
      storageWarning =
        "Sesiunea de pe pagină a fost încheiată, dar browserul a blocat ștergerea salvării. Șterge datele acestui site înainte de următorul elev.";
    }
    state = M.initialState();
    showHome();
  }
  function downloadSummary() {
    const url = URL.createObjectURL(
      new Blob([M.summary(state)], { type: "text/plain;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pana-vineri-rezumat.txt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function updateComparison(eventId, optionId) {
    state = M.changeComparison(state, eventId, optionId);
    save();
    // Keep the pressed control in place so keyboard focus is never lost.
    scene.querySelectorAll("[data-comparison]").forEach((button) => {
      const active =
        state.comparison[button.dataset.comparison] === button.dataset.option;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("comparison-summary").innerHTML = comparisonSummary();
    $("comparison-chart").innerHTML = chart();
  }

  $("start").addEventListener("click", start);
  $("guide-open").addEventListener("click", () =>
    $("guide-dialog").showModal(),
  );
  $("home-open").addEventListener("click", () => showHome());
  $("brand-link").addEventListener("click", (event) => {
    event.preventDefault();
    showHome();
  });
  $("simulator-nav")?.addEventListener("click", (event) => {
    event.preventDefault();
    showHome();
  });
  $("lab-nav")?.addEventListener("click", (event) => {
    event.preventDefault();
    showHome("#laborator");
  });
  resetButton.addEventListener("click", () => {
    resetDialog.returnValue = "";
    resetDialog.showModal();
  });
  resetDialog.addEventListener("close", () => {
    if (resetDialog.returnValue === "confirm") clearSession();
    else resetButton.focus();
  });
  finishDialog.addEventListener("close", () => {
    if (finishDialog.returnValue === "confirm") clearSession();
  });
  scene.addEventListener("input", (event) => {
    if (event.target.id !== "reflection") return;
    state.reflection = event.target.value.slice(0, 240);
    $("reflection-count").textContent = `${state.reflection.length}/240`;
    $("save-status").textContent = save()
      ? "Salvat automat pe acest dispozitiv."
      : "Regula este disponibilă doar până închizi pagina.";
  });
  scene.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-choice]");
    if (choice) {
      state = M.selectChoice(
        state,
        choice.dataset.event,
        choice.dataset.choice,
      );
      save();
      updatePreview();
      return;
    }
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "confirm-choice") {
      const next = M.confirmChoice(state);
      if (next !== state) {
        state = next;
        save();
        render(true);
      }
    }
    if (button.id === "continue-choice") {
      const next = M.advance(state);
      if (next !== state) {
        state = next;
        save();
        render(true);
      }
    }
    if (button.dataset.comparison)
      updateComparison(button.dataset.comparison, button.dataset.option);
    if (button.id === "reset-comparison") {
      state.comparison = { ...state.choices };
      updateComparison(events[0].id, state.choices[events[0].id]);
    }
    if (button.id === "save-reflection") {
      state.reflection = $("reflection").value.trim().slice(0, 240);
      $("reflection").value = state.reflection;
      $("reflection-count").textContent = `${state.reflection.length}/240`;
      $("save-status").textContent = save()
        ? "Regula a fost salvată pe acest dispozitiv."
        : "Browserul nu permite salvarea regulii. Copiază textul înainte să închizi pagina.";
    }
    if (button.id === "download-summary") downloadSummary();
    if (button.id === "finish-reset") {
      finishDialog.returnValue = "";
      finishDialog.showModal();
    }
  });
  if (view === "game") history.replaceState(null, "", "#joc");
  render();
})();
