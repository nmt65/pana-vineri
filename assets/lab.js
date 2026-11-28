(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const fields = ["budget", "needs", "reserve", "days"];
  const sliders = Object.fromEntries(
    fields.map((name) => [name, $(`lab-${name}`)]),
  );
  const presets = {
    game: { budget: 270, needs: 70, reserve: 50, days: 12 },
    week: { budget: 210, needs: 70, reserve: 35, days: 7 },
    weekend: { budget: 160, needs: 40, reserve: 30, days: 3 },
  };
  const amount = (value) =>
    new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 }).format(value);
  let announceTimer;

  function updateLab(announce = false) {
    const budget = Number(sliders.budget.value);
    sliders.needs.max = budget;
    sliders.needs.value = Math.min(Number(sliders.needs.value), budget);
    const needs = Number(sliders.needs.value);
    sliders.reserve.max = budget - needs;
    sliders.reserve.value = Math.min(
      Number(sliders.reserve.value),
      budget - needs,
    );
    const reserve = Number(sliders.reserve.value);
    const days = Number(sliders.days.value);
    const spend = budget - needs - reserve;
    const values = { budget, needs, reserve, days };
    const daily = new Intl.NumberFormat("ro-RO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(spend / days);

    for (const name of fields) {
      const value = values[name];
      const unit = name === "days" ? (value === 1 ? "zi" : "zile") : "lei";
      $(`lab-${name}-value`).textContent = `${amount(value)} ${unit}`;
      sliders[name].setAttribute("aria-valuetext", `${amount(value)} ${unit}`);
      const min = Number(sliders[name].min);
      const max = Number(sliders[name].max);
      const percentage = max > min ? ((value - min) / (max - min)) * 100 : 0;
      sliders[name].style.setProperty("--range-percent", `${percentage}%`);
    }
    $("lab-daily").textContent = daily;
    for (const [name, value] of Object.entries({ needs, reserve, spend })) {
      $(`allocation-${name}`).style.width = `${(value / budget) * 100}%`;
      $(`legend-${name}`).textContent = `${amount(value)} lei`;
    }
    $("lab-allocation").setAttribute(
      "aria-label",
      `${needs} lei necesități, ${reserve} lei rezervă, ${spend} lei disponibili pentru cheltuieli.`,
    );
    $("lab-formula").textContent =
      `(${budget} − ${needs} − ${reserve}) ÷ ${days} ${days === 1 ? "zi" : "zile"}`;
    $("lab-feedback").textContent =
      spend === 0
        ? "Toți banii sunt alocați. Micșorează o sumă pentru a explora un alt echilibru."
        : reserve === 0
          ? "Acest plan nu include o rezervă. Ce ai schimba dacă ar apărea o surpriză?"
          : `Ai ${amount(reserve)} lei puși deoparte. Restul poate fi împărțit diferit, în funcție de zile.`;
    document.querySelectorAll("[data-preset]").forEach((button) => {
      const active = fields.every(
        (name) => presets[button.dataset.preset][name] === values[name],
      );
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (announce) {
      clearTimeout(announceTimer);
      announceTimer = setTimeout(() => {
        $("lab-announcement").textContent =
          `${daily} lei pe zi pentru cheltuieli, cu ${reserve} lei rezervă și ${needs} lei pentru necesități.`;
      }, 300);
    }
  }

  fields.forEach((name) =>
    sliders[name].addEventListener("input", () => updateLab(true)),
  );
  document.querySelectorAll("[data-preset]").forEach((button) =>
    button.addEventListener("click", () => {
      const values = presets[button.dataset.preset];
      // Expand dependent bounds before assigning so the browser cannot clamp a preset to a previous range.
      sliders.needs.max = values.budget;
      sliders.reserve.max = values.budget - values.needs;
      fields.forEach((name) => {
        sliders[name].value = values[name];
      });
      updateLab(true);
    }),
  );
  updateLab();

  $("start-bottom").addEventListener("click", () => $("start").click());
  document.querySelector(".footer-brand").addEventListener("click", (event) => {
    event.preventDefault();
    $("brand-link").click();
  });
  function updateNavigation() {
    const isLab = location.hash === "#laborator";
    $("lab-nav").classList.toggle("active", isLab);
    $("simulator-nav").classList.toggle("active", !isLab);
    $("lab-nav").toggleAttribute("aria-current", isLab);
    $("simulator-nav").toggleAttribute("aria-current", !isLab);
    (isLab ? $("lab-nav") : $("simulator-nav")).setAttribute(
      "aria-current",
      "location",
    );
  }
  [
    "lab-nav",
    "simulator-nav",
    "brand-link",
    "home-open",
    "start",
    "start-bottom",
  ].forEach((id) => $(id).addEventListener("click", updateNavigation));
  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();

  const previewFacts = {
    concert:
      "90 lei pentru bilet · 110 lei flexibili după cumpărare, dacă este prima cheltuială.",
    subscription:
      "39 lei × 12 luni = 468 lei. În joc se plătește cel mult o lună.",
    surprise:
      "65 lei pentru un încărcător nou. Împrumutul este o alternativă temporară în scenariu.",
  };
  document.querySelectorAll("[data-preview]").forEach((button) =>
    button.addEventListener("click", () => {
      const event = window.PanaVineri.EVENTS.find(
        (item) => item.id === button.dataset.preview,
      );
      $("preview-day").textContent =
        `ZIUA ${String(event.day).padStart(2, "0")} · ${event.category}`;
      $("preview-title").textContent = event.title;
      $("preview-copy").textContent = event.copy;
      $("preview-fact").textContent = previewFacts[event.id];
      $("preview-dialog").showModal();
    }),
  );

  const filmDialog = $("film-dialog");
  const motionRoot = $("motion-root");
  let motionPromise;
  let motionController;
  let filmVersion = 0;
  function loadMotion() {
    if (window.PanaVineriMotion) return Promise.resolve();
    if (!motionPromise) {
      motionPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL("assets/motion-preview.js", document.baseURI).href;
        script.onload = () =>
          window.PanaVineriMotion
            ? resolve()
            : reject(new Error("Player indisponibil"));
        script.onerror = () => {
          script.remove();
          reject(new Error("Fișierul nu a putut fi încărcat"));
        };
        document.head.appendChild(script);
      }).catch((error) => {
        motionPromise = null;
        throw error;
      });
    }
    return motionPromise;
  }
  $("film-open").addEventListener("click", async () => {
    const thisVersion = ++filmVersion;
    motionRoot.innerHTML =
      '<p class="motion-loading" role="status">Pregătim povestea…</p>';
    filmDialog.showModal();
    try {
      await loadMotion();
      if (!filmDialog.open || filmVersion !== thisVersion) return;
      motionRoot.replaceChildren();
      motionController = window.PanaVineriMotion.mount(motionRoot);
      if (!motionController.reducedMotion) motionController.play();
    } catch {
      if (filmVersion !== thisVersion || !filmDialog.open) return;
      motionRoot.innerHTML =
        '<p class="motion-loading" role="status">Animația nu s-a încărcat. Închide și încearcă din nou. Poți începe simularea oricând.</p>';
    }
  });
  $("film-close").addEventListener("click", () => filmDialog.close());
  filmDialog.addEventListener("close", () => {
    filmVersion += 1;
    motionController?.destroy();
    motionController = null;
    motionRoot.replaceChildren();
    $("film-open").focus({ preventScroll: true });
  });
})();
