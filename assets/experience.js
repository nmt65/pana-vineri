/* Până vineri: local, accessible learning experience. No network or account required. */
(function () {
  "use strict";
  const M = window.PanaVineri;
  const X = window.PVExperience;
  const MM = window.PVMissions;
  const main = document.getElementById("main");
  const KEY = "pana-vineri-experience-v1";
  const priorityNames = {experienta: "Experiențe care contează", rezerva: "Spațiu pentru neprevăzut", echilibru: "Un echilibru ales de mine"};
  const shortPriorities = {experienta: "Experiență", rezerva: "Rezervă", echilibru: "Echilibru"};
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const money = M.format;
  const number = value => new Intl.NumberFormat("ro-RO", {maximumFractionDigits:2}).format(value);
  let storageAvailable = true;
  let lab = {total:270, needs:70, reserve:50, days:12};
  let toastTimer;
  let resetAll = false;

  function fresh() {
    return {version:1, core:M.initialState(), plan:X.normalizePlan({}), planReady:false, compareId:null, missions:{}, transfer:null};
  }
  function storageWarning() {
    storageAvailable = false;
    const warning = document.getElementById("storage-warning");
    warning.textContent = "Browserul nu permite salvarea locală. Poți continua; la închiderea paginii progresul se poate pierde.";
    warning.hidden = false;
  }
  function parseSaved(text) { try { return JSON.parse(text || "null"); } catch (_) { return null; } }
  function load() {
    try {
      const raw = parseSaved(localStorage.getItem(KEY));
      if (raw?.version === 1) {
        const result = fresh();
        result.core = M.restore(raw.core);
        result.plan = X.normalizePlan(raw.plan);
        result.planReady = raw.planReady === true;
        result.compareId = M.EVENTS.some(event => event.id === raw.compareId) ? raw.compareId : null;
        result.missions = MM ? MM.normalizeProgress(raw.missions) : {};
        result.transfer = raw.transfer && typeof raw.transfer === "object" && !Array.isArray(raw.transfer) ? raw.transfer : null;
        return result;
      }
      for (const key of ["pana-vineri-state-v3", "pana-vineri-state-v2"]) {
        const legacy = parseSaved(localStorage.getItem(key));
        if (legacy?.started) return {...fresh(), core:M.restore(legacy)};
      }
    } catch (_) { storageWarning(); }
    return fresh();
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (_) { storageWarning(); }
  }
  function notify(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
  }
  function go(hash) {
    if (location.hash === hash) render(true);
    else location.hash = hash;
  }
  function stepNav(current) {
    return `<div class="step-nav" aria-label="Etapele experienței">${["Planul tău","12 zile","Ce ai ales","Transfer"].map((label,i) => `<span class="${i===current?"current":i<current?"done":""}" ${i===current?'aria-current="step"':""}>${i+1}. ${label}</span>`).join("")}</div>`;
  }
  function resumeLink() {
    return !state.core.started || !state.planReady ? "#plan" : state.core.stage === M.EVENTS.length ? "#bilant" : "#joc";
  }
  function targetText(flex) {
    const gap = flex - state.plan.reserve;
    return gap >= 0 ? `${money(gap)} peste rezerva pe care ai ales-o.` : `${money(-gap)} sub rezerva pe care ai ales-o.`;
  }
  function renderHome() {
    const completed = Object.values(state.missions).filter(value => value.completed).length;
    main.innerHTML = `<section class="home-hero" aria-labelledby="hero-title">
      <div><p class="eyebrow">UN MIC ANTRENAMENT PENTRU VIAȚA REALĂ</p><h1 id="hero-title">12 zile.<br>Tu faci<br><em>planul.</em></h1>
      <p class="hero-lead">Un concert, un abonament și o surpriză. Ai 270 de lei fictivi. Descoperă ce se schimbă când alegi cu un plan.</p>
      <div class="hero-actions"><a class="button orange" href="${resumeLink()}">${state.core.started?"Continuă experiența":"Îmi fac planul"}</a><a class="button secondary" href="#misiuni">Explorează misiunile</a></div>
      <p class="micro-line"><span>Bani fictivi</span><span>Fără cont</span><span>În ritmul tău</span></p></div>
      <div class="hero-art" aria-hidden="true"><div class="calendar-page"><div class="calendar-head"><span>PÂNĂ VINERI</span><span>12 ZILE / O POVESTE</span></div><div class="calendar-grid">${Array.from({length:12},(_,i)=>`<span class="cal-cell ${[0,3,7].includes(i)?"marked":""}">${i+1}${i===0?"<small>concert</small>":i===3?"<small>abonament</small>":i===7?"<small>surpriză</small>":""}</span>`).join("")}</div></div>
      <div class="wallet"><span class="wallet-label">BUGETUL DE LA CARE PORNEȘTI</span><div class="wallet-value">270 <small>lei</small></div><div class="wallet-split"><div><strong>70 lei</strong><span>necesități protejate</span></div><div><strong>200 lei</strong><span>alegerile tale</span></div></div></div><span class="paper-tag">Fiecare „da” înseamnă și un „nu”.</span></div>
      </section>
      <section class="process-strip" aria-label="Cum funcționează">${[
        ["01 / PLANIFICI","Ce contează pentru tine?","Alegi o prioritate și rezerva cu care vrei să închei."],
        ["02 / DECIZI","Viața intră în plan.","Vezi costul, alegi și urmărești consecința."],
        ["03 / COMPARI","Dacă schimbai un singur lucru?","Păstrezi traseul inițial și testezi o alternativă."],
        ["04 / TRANSFERI","Un alt buget. Aceeași idee.","Aplici ce ai înțeles într-o situație nouă."]
      ].map(([n,t,p])=>`<article class="process-item"><span>${n}</span><h3>${t}</h3><p>${p}</p></article>`).join("")}</section>
      <section class="practice-banner"><div><p class="eyebrow">MAI DEPARTE DE SIMULATOR</p><h2>Lucruri mici.<br>Decizii mai bune.</h2><p>Șase misiuni despre buget, timp, abonamente, oferte, facturi și neprevăzut. Cu situații concrete și explicații la fiecare pas.</p><a class="button" href="#misiuni">Deschide harta misiunilor</a></div><div class="practice-visual" aria-label="${completed} din 6 misiuni rezolvate"><div class="mission-stamps" aria-hidden="true">${["01","02","03","04","05","06"].map((n,i)=>`<span class="${state.missions[MM.MISSIONS[i].id]?.completed?"filled":""}">${state.missions[MM.MISSIONS[i].id]?.completed?"✓":n}</span>`).join("")}</div><strong>${completed}<span> / 6</span></strong><p>misiuni rezolvate în acest browser</p></div></section>
      <section class="home-bottom"><article><p class="eyebrow">LABORATORUL TĂU</p><h2>Mută un număr.<br>Vezi ce se schimbă.</h2><p>Testează un buget, cheltuielile necesare și rezerva. Explorează ritmul zilnic care rezultă.</p><a href="#laborator">Intră în laborator</a></article><article><p class="eyebrow">PENTRU O ORĂ LA CLASĂ</p><h2>45 de minute.<br>O conversație utilă.</h2><p>Simulare, discuție și aplicare într-un caz nou. Ghidul explică pașii, limitele și evaluarea propusă.</p><a href="#profesor">Vezi ghidul profesorului</a></article></section>`;
  }
  function planPreview() {
    const reserve = state.plan.reserve;
    return `<p class="eyebrow">HARTA CELOR 270 DE LEI</p><h2>Fiecare leu<br>are un loc.</h2>
      <div class="allocation" aria-hidden="true"><span class="needs" style="width:${70/270*100}%"></span><span class="reserve" style="width:${reserve/270*100}%"></span><span class="space" style="width:${(200-reserve)/270*100}%"></span></div>
      <div class="allocation-row"><span>Necesități protejate<small>Mâncare și transport în scenariu</small></span><strong>70 lei</strong></div>
      <div class="allocation-row"><span>Rezerva dorită la final<small>Parte din cei 200 de lei flexibili</small></span><strong>${money(reserve)}</strong></div>
      <div class="allocation-row"><span>De cheltuit în planul tău<small>Dacă vrei să păstrezi rezerva</small></span><strong>${money(200-reserve)}</strong></div>
      <p class="footnote">Rezerva este un obiectiv, nu o sumă în plus. Cei 70 lei sunt alocați necesităților; simulatorul nu îi debitează automat.</p>`;
  }
  function renderPlan() {
    const locked = state.core.started && state.planReady;
    main.innerHTML = `<section class="section-shell">${stepNav(0)}<header class="section-head"><div><p class="eyebrow">ÎNAINTE DE PRIMA ALEGERE</p><h1>Ce vrei să păstrezi<br>până vineri?</h1><p class="muted">Ai <strong>200 lei flexibili</strong>, după ce separi 70 lei pentru necesități. Definește ce înseamnă un plan bun pentru tine.</p></div></header>
      <div class="plan-grid"><div class="plan-form"><span class="field-label" id="priority-label">1. Care este prioritatea ta?</span>
      <div class="priority-options" role="group" aria-labelledby="priority-label">${[["experienta","Experiență","Îmi fac loc pentru ceva ce contează."],["rezerva","Rezervă","Vreau mai mult spațiu pentru surprize."],["echilibru","Echilibru","Caut o combinație potrivită mie."]].map(([id,t,p])=>`<button type="button" class="priority" data-priority="${id}" aria-pressed="${state.plan.priority===id}" ${locked?"disabled":""}><strong>${t}</strong><small>${p}</small></button>`).join("")}</div>
      <div class="range-label"><label class="field-label" for="plan-reserve">2. Cu cât vrei să rămâi?</label><output class="range-value" id="plan-reserve-value" for="plan-reserve">${money(state.plan.reserve)}</output></div>
      <input class="range" type="range" id="plan-reserve" min="0" max="100" step="5" value="${state.plan.reserve}" ${locked?"disabled":""} aria-describedby="reserve-help"><div class="range-limits"><span>0 lei</span><span>100 lei</span></div>
      <p class="plan-note" id="reserve-help">${locked?"Acesta este planul cu care ai pornit. Îl păstrăm ca reper pentru alegerile tale. Pentru un alt plan, poți relua simularea.":"50 lei este doar o valoare de pornire. Tu alegi între 0 și 100 lei. Rezerva rămâne în bugetul flexibil și o poți folosi dacă accepți compromisul."}</p>
      ${state.core.started&&!state.planReady?'<p class="plan-note">Am păstrat alegerile din versiunea anterioară. Rezerva aleasă acum va servi drept reper pentru analiza lor.</p>':""}
      <button class="button orange full" type="button" data-action="start">${locked?"Continuă traseul":"Planul e gata. Să vedem ce apare."}</button></div>
      <aside class="plan-preview" id="plan-preview" aria-label="Împărțirea bugetului">${planPreview()}</aside></div></section>`;
  }
  const messages = {
    concert:["M","Mara · mesaj fictiv","Luăm azi biletele la concert. Vii și tu?"],
    subscription:["♪","Notificare fictivă","Perioada gratuită se termină. Următoarea plată: 39 lei."],
    surprise:["A","Alex · mesaj fictiv","Îți pot împrumuta încărcătorul meu de rezervă până vineri."]
  };
  function receipt() {
    const total = M.totals(state.core.choices);
    const chosen = M.EVENTS.filter(event => M.choiceFor(event,state.core.choices));
    return `<aside><div class="receipt"><div class="receipt-head"><span>PÂNĂ VINERI</span><span>BON DE DECIZII</span></div><h3>Banii, la zi.</h3><div class="receipt-row"><span>Buget inițial</span><strong>270 lei</strong></div><div class="receipt-row"><span>Alocați necesităților</span><strong>70 lei</strong></div>${chosen.map(event=>`<div class="receipt-row"><span>${event.id==="concert"?"Concert":event.id==="subscription"?"Abonament":"Încărcător"}</span><strong>−${money(M.choiceFor(event,state.core.choices).cost)}</strong></div>`).join("")}<div class="receipt-total"><small>FLEXIBILI RĂMAȘI</small><strong>${total.flex}<i>lei</i></strong></div><div class="goal-line" aria-hidden="true"><span style="width:${total.flex/2}%"></span></div><p class="goal-copy">${escape(targetText(total.flex))}</p></div>
      <div class="plan-tag"><small>PLANUL CU CARE AI PORNIT</small><strong>${priorityNames[state.plan.priority]}</strong><p>Rezervă dorită: <b>${money(state.plan.reserve)}</b>.<br>O alegere bună are o explicație, nu doar un sold.</p></div>
      <details class="journal-mini"><summary>Jurnalul alegerilor (${chosen.length}/3)</summary>${chosen.length?`<ol>${chosen.map(event=>`<li>Ziua ${event.day}: ${M.choiceFor(event,state.core.choices).label} — ${money(M.choiceFor(event,state.core.choices).cost)}</li>`).join("")}</ol>`:'<p class="small muted">Prima alegere confirmată va apărea aici.</p>'}</details></aside>`;
  }
  function timeline(day) {
    return `<div class="timeline" aria-label="Ziua ${day} din 12">${Array.from({length:12},(_,i)=>`<span class="day ${i+1===day?"now":i+1<day?"past":""} ${[1,4,8].includes(i+1)?"key":""}" ${i+1===day?'aria-current="step"':""}><small>ZIUA</small>${i+1}</span>`).join("")}</div>`;
  }
  function choicePreview(event) {
    const choice = event.choices.find(item=>item.id===state.core.pending);
    if(!choice) return '<p>Alege o variantă pentru a vedea efectul în buget. Decizia se înregistrează numai după confirmare.</p>';
    const before=M.totals(state.core.choices).flex, after=before-choice.cost;
    return `<div class="preview-grid"><div><span>AI ACUM</span><strong>${money(before)}</strong></div><div><span>COSTUL ALEGERII</span><strong>−${money(choice.cost)}</strong></div><div><span>AI RĂMÂNE CU</span><strong>${money(after)}</strong></div></div><p>${escape(targetText(after))} Cei 70 lei pentru necesități rămân protejați.</p>`;
  }
  function renderGame() {
    const event=M.EVENTS[state.core.stage];
    const total=M.totals(state.core.choices);
    const feedback=state.core.feedback;
    const chosen=feedback?M.choiceFor(event,state.core.choices):null;
    const [avatar,sender,message]=messages[event.id];
    let body;
    if(!feedback) {
      body=`<div class="scene-topline"><span>${event.category.toUpperCase()}</span><span>DECIZIA ${state.core.stage+1} / 3</span></div><div class="message"><span class="avatar" aria-hidden="true">${avatar}</span><p><small>${sender}</small>${message}</p></div>
      <h2>${event.title}</h2><p>${event.copy}</p><p class="small">${event.detail}</p>
      <div class="choice-group" role="group" aria-label="Alege varianta">${event.choices.map((choice,i)=>`<button type="button" class="choice" data-event="${event.id}" data-choice="${choice.id}" aria-pressed="${state.core.pending===choice.id}"><span class="choice-letter" aria-hidden="true">${i===0?"A":"B"}</span><span><strong>${choice.label}</strong><small>${choice.benefit}</small></span><span class="price">${choice.cost?"−":""}${money(choice.cost)}</span></button>`).join("")}</div>
      <div class="choice-impact" id="choice-impact" aria-live="polite">${choicePreview(event)}</div><button class="button orange full" type="button" data-action="confirm" id="confirm-choice" ${state.core.pending?"":"disabled"}>Confirm alegerea</button><p class="choice-foot">Nu există bani reali, cumpărături sau plăți în această experiență.</p>`;
    } else {
      const next=M.EVENTS[state.core.stage+1];
      body=`<div class="scene-topline"><span>DECIZIE ÎNREGISTRATĂ</span><span>ZIUA ${event.day} / 12</span></div><div class="feedback-icon" aria-hidden="true">✓</div><h2>${chosen.label}.</h2><p>${escape(targetText(total.flex))}</p><div class="equation"><div><small>Înainte</small><strong>${money(total.flex+chosen.cost)}</strong></div><span>−</span><div><small>Costul ales</small><strong>${money(chosen.cost)}</strong></div><span>=</span><div><small>Flexibili acum</small><strong>${money(total.flex)}</strong></div></div>
      <div class="tradeoff"><div><span>CE CÂȘTIGI</span><p>${chosen.benefit}</p></div><div><span>LA CE RENUNȚI</span><p>${chosen.sacrifice}</p></div></div>
      <p class="next-note">${next?`Povestea continuă în ziua ${next.day}. Bugetul tău merge mai departe cu această alegere.`:"Ai trecut prin cele trei situații. Acum poți vedea traseul complet și schimba o singură alegere pentru comparație."}</p><button type="button" class="button orange full" data-action="advance">${next?`Continuă în ziua ${next.day}`:"Vezi bilanțul până vineri"}</button>`;
    }
    main.innerHTML=`<section class="game-shell">${stepNav(1)}<div class="game-status"><div><h1>Planul tău întâlnește viața.</h1><p>${event.kicker}</p></div><div class="money-pills"><div class="money-pill active"><small>Flexibili acum</small><strong>${money(total.flex)}</strong></div><div class="money-pill"><small>Necesități</small><strong>70 lei</strong></div><div class="money-pill"><small>Rezervă dorită</small><strong>${money(state.plan.reserve)}</strong></div></div></div>${timeline(event.day)}<div class="scene-grid"><article class="scene-card">${body}</article>${receipt()}</div></section>`;
  }
  function alternateChoices() {
    const event=M.EVENTS.find(item=>item.id===state.compareId);
    return event?X.compareOne(state.core.choices,event.id,event.choices.find(choice=>choice.id!==state.core.choices[event.id]).id):{...state.core.choices};
  }
  function chart(original,alternative) {
    const x=day=>48+day/12*680, y=balance=>188-balance/200*158;
    const path=choices=>M.trajectory(choices).map((p,i)=>`${i?"L":"M"}${x(p.day)},${y(p.balance)}`).join(" ");
    return `<div class="chart-wrap"><svg viewBox="0 0 780 230" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Evoluția banilor flexibili în cele 12 zile</title><desc id="chart-desc">Traseul tău încheie cu ${M.totals(original).flex} lei. Alternativa încheie cu ${M.totals(alternative).flex} lei. Rezerva dorită este ${state.plan.reserve} lei. Toate cele opt variante sunt în tabelul de mai jos.</desc>
      ${[0,50,100,150,200].map(value=>`<path d="M48 ${y(value)}H728" stroke="#dbe1dd" stroke-width="1"/><text x="38" y="${y(value)+4}" text-anchor="end">${value}</text>`).join("")}
      <path d="M48 ${y(state.plan.reserve)}H728" stroke="#9b814c" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="${path(original)}" stroke="#142b3b" stroke-width="3" fill="none"/>
      ${state.compareId?`<path d="${path(alternative)}" stroke="#d15a2d" stroke-width="3" fill="none" stroke-dasharray="8 4"/>`:""}
      ${[0,1,4,8,12].map(day=>`<text x="${x(day)}" y="216" text-anchor="middle">${day===0?"Start":`Ziua ${day}`}</text>`).join("")}</svg><div class="chart-legend"><span><i></i>Traseul tău</span>${state.compareId?'<span><i class="alternative"></i>O alegere schimbată</span>':""}<span><i class="target"></i>Rezerva dorită: ${money(state.plan.reserve)}</span></div></div>`;
  }
  function allRoutes() {
    const rows=[];
    for(const concert of M.EVENTS[0].choices) for(const subscription of M.EVENTS[1].choices) for(const surprise of M.EVENTS[2].choices) {
      const choices={concert:concert.id,subscription:subscription.id,surprise:surprise.id};
      const same=M.EVENTS.every(event=>choices[event.id]===state.core.choices[event.id]);
      rows.push(`<tr ${same?'class="current-route"':""}><td>${concert.id==="buy"?"Da":"Nu"}${same?" · tu":""}</td><td>${subscription.id==="keep"?"Păstrez":"Opresc"}</td><td>${surprise.id==="replace"?"Cumpăr":"Împrumut"}</td><td><strong>${money(M.totals(choices).flex)}</strong></td></tr>`);
    }
    return `<details class="routes-table"><summary>Vezi toate cele 8 trasee posibile</summary><div class="table-scroll"><table><caption>Aceleași prețuri și aceiași 70 lei protejați în toate variantele.</caption><thead><tr><th scope="col">Concert</th><th scope="col">Abonament</th><th scope="col">Încărcător</th><th scope="col">Flexibili la final</th></tr></thead><tbody>${rows.join("")}</tbody></table></div></details>`;
  }
  function comparisonPanel() {
    const alternative=alternateChoices(), original=M.totals(state.core.choices), alt=M.totals(alternative);
    state.core.comparison=alternative;
    const changed=M.EVENTS.find(event=>event.id===state.compareId);
    const option=changed?M.choiceFor(changed,alternative):null;
    const diff=alt.flex-original.flex;
    return `<div class="comparison-title"><div><p class="eyebrow">LABORATORUL ALEGERILOR</p><h2>Dacă schimbai un singur lucru?</h2><p>Traseul tău rămâne păstrat. Modifică o singură decizie și vezi exact de unde vine diferența.</p></div></div>
      <div class="comparison-tabs" role="group" aria-label="Alegerea de comparat">${[[null,"Traseul meu"],["concert","Schimb concertul"],["subscription","Schimb abonamentul"],["surprise","Schimb încărcătorul"]].map(([id,label])=>`<button class="pill-button" type="button" data-compare="${id||""}" aria-pressed="${state.compareId===id}">${label}</button>`).join("")}</div>
      <div class="compare-balances" aria-live="polite"><div class="balance-box"><span>TRASEUL TĂU · FLEXIBILI</span><strong>${money(original.flex)}</strong><p>${escape(targetText(original.flex))}</p></div><div class="balance-box alt"><span>${changed?"O ALEGERE SCHIMBATĂ":"ACELAȘI TRASEU"}</span><strong>${money(alt.flex)}</strong><p>${changed?`${diff>0?"+":""}${money(diff)} · ${option.label}`:"Alege o decizie de mai sus pentru comparație."}</p></div></div>
      ${changed?`<p class="comparison-insight"><strong>Câștigul alternativei:</strong> ${option.benefit} <strong>Compromisul:</strong> ${option.sacrifice} Soldul mai mare nu spune singur dacă alternativa se potrivește priorității tale.</p>`:'<p class="comparison-insight">Comparația te ajută să explici o alegere. Nu există un clasament al elevilor după banii rămași.</p>'}
      ${chart(state.core.choices,alternative)}${allRoutes()}`;
  }
  function renderResult() {
    const total=M.totals(state.core.choices), gap=total.flex-state.plan.reserve;
    main.innerHTML=`<section class="section-shell">${stepNav(2)}<div class="result-hero"><div><p class="eyebrow">ZIUA 12 / PÂNĂ VINERI</p><h1>Acesta e<br>traseul tău.</h1><p>Ai pornit cu 200 lei flexibili. Ai ales ce merită pentru tine și ai păstrat cei 70 lei alocați necesităților.</p><div class="goal-result"><span>Rezervă dorită: <strong>${money(state.plan.reserve)}</strong></span><span>${gap>=0?`Ai atins reperul cu ${money(gap)} în plus.`:`Au lipsit ${money(-gap)} față de reperul tău.`}</span></div></div><div class="result-number"><strong>${total.flex}</strong><span>lei flexibili rămași<br>+ 70 lei pentru necesități</span></div></div>
      <section aria-labelledby="journal-title"><p class="eyebrow">JURNALUL DECIZIILOR</p><h2 id="journal-title">Ce ai cumpărat. Ce ai păstrat.</h2><div class="journal-grid">${M.EVENTS.map(event=>{const choice=M.choiceFor(event,state.core.choices);return `<article class="journal-card"><small>ZIUA ${event.day} / ${event.category.toUpperCase()}</small><h3>${choice.label}</h3><p>${choice.benefit}</p><p><strong>Compromis:</strong> ${choice.sacrifice}</p><div class="choice-result">Cost: ${money(choice.cost)}</div></article>`;}).join("")}</div></section>
      <section class="comparison-section" id="comparison-panel" aria-label="Comparația unei singure alegeri">${comparisonPanel()}</section>
      <div class="next-grid"><article class="next-card warm"><p class="eyebrow">SCHIMBĂ SITUAȚIA, NU DOAR NUMERELE</p><h3>Ai înțeles ideea?<br>Încearc-o într-un alt caz.</h3><p>O ieșire, o obligație recurentă și un cost nou. Cinci întrebări pentru a exersa transferul.</p><a class="button" href="#transfer">Încearcă situația nouă</a></article><article class="next-card"><label for="reflection" class="reflection-label">Ce regulă iei cu tine?</label><p class="small muted">Completează: „Data viitoare când…, voi…, pentru că…”. Evită nume, date de contact sau informații financiare reale.</p><textarea class="reflection" id="reflection" maxlength="240" placeholder="Data viitoare când…">${escape(state.core.reflection)}</textarea><div class="reflection-footer"><span>Rămâne aici. Nu apare în export.</span><span id="reflection-count">${state.core.reflection.length}/240</span></div><p class="small muted" style="margin:18px 0 0">Prioritatea ta inițială: <strong>${priorityNames[state.plan.priority]}</strong>.</p></article></div>
      <div class="result-actions"><button type="button" class="button secondary" data-action="export">Descarcă rezumatul simulării</button><a href="#misiuni" class="button secondary">Continuă cu misiunile</a><button type="button" class="text-button" data-action="reset">Reia simularea</button></div></section>`;
  }
  function transferFeedback() {
    if(!state.transfer) return "";
    const result=X.gradeTransfer(state.transfer);
    return `<section class="transfer-result" tabindex="-1" aria-labelledby="transfer-result-title"><p class="eyebrow">FEEDBACK PENTRU EXERSARE</p><h3 id="transfer-result-title">${result.score} din ${result.total} idei aplicate corect.</h3><p class="small">Poți revizui răspunsurile. Acest exercițiu oferă feedback; nu reprezintă evaluarea unui pilot.</p><ol>${result.items.map(item=>`<li><span class="answer-badge ${item.correct?"":"review"}">${item.correct?"✓ Corect":"De revăzut"}</span>${item.explanation}</li>`).join("")}</ol><a href="#misiuni" class="button small">Exersează în misiuni</a></section>`;
  }
  function renderTransfer() {
    const a=state.transfer||{};
    const option=(name,id,label,type="radio")=>`<label class="check-row"><input type="${type}" name="${name}" value="${id}" ${(type==="checkbox"?Array.isArray(a[name])&&a[name].includes(id):a[name]===id)?"checked":""} ${type==="radio"?"required":""}><span>${label}</span></label>`;
    main.innerHTML=`<section class="section-shell">${stepNav(3)}<header class="section-head"><div><p class="eyebrow">PRACTICĂ DE TRANSFER / CAZ FICTIV</p><h1>Alt buget.<br>Tu refaci planul.</h1><p class="muted">Separă obligațiile, calculează ce poți decide și adaptează ieșirea când apare un cost nou.</p></div></header>
      <div class="transfer-grid"><aside class="case-file"><p class="eyebrow">DOSARUL SITUAȚIEI</p><h2>Până la următorii bani.</h2><p>Ai un buget fictiv de:</p><div class="case-total">240 <small>lei</small></div><div class="case-line"><span>Transport și mâncare</span><strong>75 lei</strong></div><div class="case-line"><span>Plată recurentă datorată</span><strong>35 lei</strong></div><div class="case-line"><span>Ieșirea pe care o dorești</span><strong>90 lei</strong></div><div class="case-surprise"><strong>Apare ceva nou.</strong><br>Ai nevoie de încă 50 lei pentru o reparație. Poți adapta ieșirea înainte să plătești.</div><p style="margin:20px 0 0">Sumele sunt independente de traseul parcurs în simulator.</p></aside>
      <div><form class="transfer-form" id="transfer-form"><fieldset class="question"><legend>1. Ce sume erau deja angajate înainte să planifici ieșirea?</legend><p class="hint">Selectează toate obligațiile cunoscute de la început.</p>${option("obligations","needs","75 lei pentru transport și mâncare","checkbox")}${option("obligations","bill","35 lei pentru plata recurentă datorată","checkbox")}${option("obligations","wish","90 lei pentru ieșire","checkbox")}</fieldset>
      <fieldset class="question"><legend>2. Câți lei flexibili rămân după aceste obligații?</legend><label class="number-answer"><input type="number" name="flexible" min="0" max="240" step="1" required inputmode="numeric" value="${escape(a.flexible??"")}" aria-label="Lei flexibili după obligații"><span>lei</span></label></fieldset>
      <fieldset class="question"><legend>3. Dacă ieșirea costă 90 lei, cu cât rămâi înainte de reparație?</legend><label class="number-answer"><input type="number" name="afterWish" min="0" max="240" step="1" required inputmode="numeric" value="${escape(a.afterWish??"")}" aria-label="Lei rămași după ieșire"><span>lei</span></label></fieldset>
      <fieldset class="question"><legend>4. Ce plan acoperă și reparația de 50 lei, fără să atingă obligațiile?</legend><p class="hint">Alege o variantă care funcționează. Există mai mult de o soluție justificată.</p>${option("adaptation","reduce","Reduc costul ieșirii la 80 lei.")}${option("adaptation","skip","Renunț acum la ieșire.")}${option("adaptation","borrowNeeds","Păstrez ieșirea de 90 lei și iau 10 lei de la necesități.")}${option("adaptation","ignoreBill","Ignor plata recurentă, fără să verific ce se întâmplă.")}</fieldset>
      <fieldset class="question"><legend>5. La ce renunți prin reducerea sau amânarea ieșirii?</legend>${option("opportunity","experience","La experiența inițială sau la o parte din ea.")}${option("opportunity","nothing","La nimic; fiecare variantă oferă exact același lucru.")}${option("opportunity","income","Pierd un venit nou care apărea automat.")}</fieldset>
      <button type="submit" class="button orange full">Verifică planul meu</button><p class="choice-foot">Răspunsurile se păstrează local. Nu sunt trimise unui profesor sau unui server.</p></form><div id="transfer-feedback">${transferFeedback()}</div></div></div></section>`;
  }
  function labResult() {
    const spendable=lab.total-lab.needs-lab.reserve;
    return `<p class="eyebrow">RITM ZILNIC ORIENTATIV</p><div class="daily-value">${number(spendable/lab.days)} <small>lei / zi</small></div><p class="lab-formula">(${lab.total} − ${lab.needs} − ${lab.reserve}) ÷ ${lab.days} = ${number(spendable/lab.days)}</p><div class="allocation" aria-hidden="true"><span class="needs" style="width:${lab.needs/lab.total*100}%"></span><span class="reserve" style="width:${lab.reserve/lab.total*100}%"></span><span class="space" style="width:${spendable/lab.total*100}%"></span></div><div class="lab-breakdown"><span>Necesități<strong>${money(lab.needs)}</strong></span><span>Rezervă<strong>${money(lab.reserve)}</strong></span><span>De cheltuit<strong>${money(spendable)}</strong></span></div><p class="lab-formula" style="margin-top:25px">Poți cheltui mai mult într-o zi și mai puțin în alta. Acesta este un ritm de planificare, nu o limită obligatorie.</p>`;
  }
  function renderLab() {
    const sliders=[["total","Buget total",50,1000,10,"lei"],["needs","Necesități",0,lab.total,5,"lei"],["reserve","Rezervă dorită",0,lab.total-lab.needs,5,"lei"],["days","Zile până la următorii bani",1,30,1,"zile"]];
    main.innerHTML=`<section class="section-shell"><header class="section-head"><div><p class="eyebrow">LABORATOR / ÎN AFARA SIMULĂRII</p><h1>Un plan care<br>se mișcă cu tine.</h1><p class="muted">Mută valorile și urmărește relația dintre ce ai, ce este deja necesar și ce vrei să păstrezi.</p></div><a href="${resumeLink()}" class="button secondary small">Revino la experiență</a></header><div class="lab-grid"><div class="lab-controls"><p class="small muted">Folosește sume fictive. Ajustările de aici nu schimbă traseul tău din simulator.</p>${sliders.map(([id,label,min,max,step,unit])=>`<div class="range-label"><label for="lab-${id}">${label}</label><output for="lab-${id}" id="lab-${id}-value">${lab[id]} ${unit}</output></div><input class="range" type="range" id="lab-${id}" data-lab="${id}" min="${min}" max="${max}" step="${step}" value="${lab[id]}">`).join("")}<button type="button" class="text-button" style="margin-top:23px" data-action="lab-reset">Revino la exemplul 270 / 70 / 50 / 12</button></div><div class="lab-result" id="lab-result" aria-live="polite">${labResult()}</div></div><p class="lab-note">Sumele pentru necesități și rezervă sunt limitate la bugetul disponibil. În viața reală, un buget insuficient cere schimbarea planului; un calculator nu creează bani.</p><div class="next-grid"><article class="next-card"><h3>Ce se întâmplă dacă ai încă 3 zile?</h3><p>Mărește doar numărul de zile. Observă efectul asupra ritmului zilnic, păstrând aceleași obligații.</p></article><article class="next-card warm"><h3>Rezerva și libertatea de azi.</h3><p>Mărește rezerva cu 20 lei. Ce alegere ai putea adapta pentru a-i face loc?</p><a href="#misiuni">Exersează în cele șase misiuni</a></article></div></section>`;
  }
  function renderTeacher() {
    main.innerHTML=`<section class="section-shell"><header class="section-head"><div><p class="eyebrow">GHID PENTRU PROFESORI ȘI FACILITATORI</p><h1>O oră despre alegeri.<br>Cu consecințe vizibile.</h1><p class="muted">Până vineri este un prototip educațional realizat de o echipă de elevi. Atelierul de mai jos este propus pentru pilotare.</p></div><button type="button" class="button secondary small" data-action="print">Tipărește ghidul</button></header><div class="teacher-grid">
      <article class="teacher-card wide"><span class="evidence-label">DISPONIBIL ÎN PROTOTIP</span><h2>Ce poate face elevul acum</h2><p>Își alege prioritatea și rezerva, parcurge trei decizii cu bani fictivi, vede beneficiul și compromisul fiecăreia, compară o singură schimbare și aplică ideea într-un caz nou. Cele șase misiuni și laboratorul sunt extensii pentru exersare în ritm propriu.</p><div class="result-actions"><a href="${resumeLink()}" class="button small">Deschide simularea</a><a href="#misiuni" class="button secondary small">Vezi misiunile</a></div></article>
      <article class="teacher-card"><p class="eyebrow">SCENARIUL COMUN</p><h2>270 lei. 12 zile.</h2><p>70 lei sunt alocați mâncării și transportului; rămân 200 lei flexibili. Concert: 90 lei. Abonament: o plată de 39 lei în interval. Încărcător: 65 lei sau împrumut temporar.</p><p>Rezerva aleasă de elev este un obiectiv inclus în banii flexibili. Nu reprezintă bani suplimentari și nu trebuie confundată cu cei 70 lei pentru necesități.</p><p>Nu punctăm elevii după câți bani au rămas. Cerem o explicație a priorității, consecinței și compromisului.</p></article>
      <article class="teacher-card"><p class="eyebrow">ÎNTREBĂRI PENTRU DISCUȚIE</p><h2>Dincolo de „am economisit”.</h2><ul><li>Ce alegere se potrivește priorității tale și de ce?</li><li>Ce ai obținut și ce ai sacrificat?</li><li>Ce ai schimbat când a apărut costul neprevăzut?</li><li>De ce două persoane pot justifica alegeri diferite?</li><li>Ce regulă concretă ai putea încerca săptămâna viitoare?</li></ul></article>
      <article class="teacher-card wide"><p class="eyebrow">ATELIER PROPUS / 45 MINUTE / MAXIM 25 ELEVI</p><h2>Un parcurs cu timp pentru explicații.</h2><div class="table-scroll"><table><thead><tr><th scope="col">Etapă</th><th scope="col">Activitate</th><th scope="col">Minute</th></tr></thead><tbody><tr><td>Informare și T0</td><td>Participare voluntară, instrucțiuni, evaluarea inițială separată.</td><td>8</td></tr><tr><td>Simulare</td><td>Plan personal, decizii și observarea consecințelor.</td><td>12</td></tr><tr><td>Discuție</td><td>Comparația unei alegeri și argumentarea compromisului.</td><td>14</td></tr><tr><td>T1 și revenire</td><td>Evaluare pe un caz separat; explicarea urmăririi la o lună.</td><td>11</td></tr></tbody></table></div><p class="small" style="margin-top:20px">Misiunile opționale și practica publică de transfer nu înlocuiesc variantele distincte T0, T1 și T30 din instrumentele proiectului. Formularele de evaluare nu sunt publicate ca exerciții în aplicație.</p></article>
      <article class="teacher-card"><span class="evidence-label">PROPUS PENTRU PILOT</span><h2>Ce vrem să verificăm</h2><p>Patru sesiuni a câte cel mult 25 de elevi. Ținte propuse: creștere medie de cel puțin 20 puncte procentuale între T0 și T30; minimum 75% cu cel puțin 4/5 la T30, inclusiv itemul conceptual; minimum 60% cu un exemplu concret în 3 din 4 săptămâni.</p><p>Acestea sunt obiective, nu rezultate obținute. Impactul și utilizabilitatea cu elevi trebuie măsurate separat de testele tehnice ale aplicației.</p></article>
      <article class="teacher-card"><span class="evidence-label">BUGET DE PLANIFICARE</span><h2>750 EUR pentru pilot.</h2><p>640 EUR costuri directe propuse și 110 EUR rezervă. La 100 de participanți, plafonul este de 7,50 EUR/elev; la 80, de aproximativ 9,38 EUR/elev.</p><p>Include revizie pedagogică, accesibilitate și utilizabilitate, analiză, kituri reutilizabile, imprimare și consumabile. Valorile sunt plafoane de planificare; sunt necesare oferte înainte de achiziții.</p></article>
      <article class="teacher-card"><p class="eyebrow">ACCES ȘI PARTICIPARE</p><h2>Fără cont. Fără clasament.</h2><p>Se poate lucra individual sau în grupuri mici, cu decizia personală discutată voluntar. Cazurile și banii sunt fictivi. Nu se cer venitul familiei, nume, e-mail sau date bancare.</p><p>Progresul aplicației rămâne în browser. Profesorul nu primește automat răspunsurile. Exportul simulării exclude reflecția liberă. Pentru lipsa accesului la dispozitive există varianta pe hârtie din pachetul proiectului.</p><button type="button" class="text-button" data-action="clear-all">Șterge progresul local al aplicației</button></article>
      <article class="teacher-card"><p class="eyebrow">DESPRE PROIECT</p><h2>De la o problemă la o experiență.</h2><p>Echipa proiectului: Saghin Mihnea, Păduraru Luca Eliza Elena, Hlaghie Sara Isabela, Asoltanei Luis și Neamțu Nadine Daria. Profesor coordonator: Cristian Amorăriței.</p><p>Proiect pentru concursul Banometrie 2026. Aplicația nu este o aplicație oficială a organizatorului.</p><p><a href="https://banometru.ro/elevi/tema-si-cerinte-concurs" target="_blank" rel="noopener noreferrer">Tema și cerințele concursului</a><br><a href="https://banometru.ro/elevi/calendar-concurs" target="_blank" rel="noopener noreferrer">Calendarul oficial</a></p></article></div></section>`;
  }
  function render(focus=false) {
    let [route, missionId]=location.hash.replace(/^#/,"").split("/");
    if(route==="main") { main.focus(); return; }
    route=route||"acasa";
    if((route==="joc"||route==="bilant")&&(!state.core.started||!state.planReady)) return go("#plan");
    if(route==="joc"&&state.core.stage===M.EVENTS.length) return go("#bilant");
    if(route==="bilant"&&state.core.stage!==M.EVENTS.length) return go("#joc");
    const navRoute=["plan","joc","bilant","transfer"].includes(route)?"acasa":route;
    document.querySelectorAll("[data-nav]").forEach(link=>{
      const active=link.dataset.nav===navRoute;
      link.classList.toggle("active",active);
      if(active) link.setAttribute("aria-current","page"); else link.removeAttribute("aria-current");
    });
    document.getElementById("reset-open").hidden=!state.core.started;
    if(route==="plan") renderPlan();
    else if(route==="joc") renderGame();
    else if(route==="bilant") renderResult();
    else if(route==="transfer") renderTransfer();
    else if(route==="laborator") renderLab();
    else if(route==="profesor") renderTeacher();
    else if(route==="misiuni"&&window.PVMissionUI) window.PVMissionUI.render(main,{progress:state.missions,missionId:missionId||null,onSave(progress){state.missions=MM.normalizeProgress(progress);save();},onNavigate:go});
    else renderHome();
    document.title=({acasa:"12 zile. Tu faci planul.",plan:"Planul tău",joc:"Traseul tău",bilant:"Bilanțul alegerilor",transfer:"O situație nouă",laborator:"Laboratorul bugetului",profesor:"Ghid pentru profesori",misiuni:"Misiuni de zi cu zi"}[route]||"Tu faci planul.")+" — Până vineri";
    if(focus) { main.focus({preventScroll:true}); window.scrollTo({top:0,behavior:"instant"}); }
  }
  function openReset(all=false) {
    resetAll=all;
    const dialog=document.getElementById("reset-dialog");
    dialog.querySelector("#reset-title").textContent=all?"Ștergi tot progresul local?":"O iei de la capăt?";
    dialog.querySelector("#reset-description").textContent=all?"Planul, alegerile, reflecția, răspunsurile de transfer și misiunile salvate în acest browser vor fi șterse.":"Planul, alegerile și reflecția simulării vor fi șterse. Misiunile rezolvate se păstrează.";
    dialog.returnValue="";
    dialog.showModal();
  }
  document.getElementById("reset-open").addEventListener("click",()=>openReset());
  document.getElementById("reset-dialog").addEventListener("close",event=>{
    if(event.target.returnValue!=="reset") return;
    const missions=resetAll?{}:state.missions, transfer=resetAll?null:state.transfer;
    state={...fresh(),missions,transfer};
    let removed=true;
    try {
      for(const key of [KEY,"pana-vineri-state-v3","pana-vineri-state-v2"]) localStorage.removeItem(key);
    } catch(_) { removed=false;storageWarning(); }
    save();go(resetAll?"#acasa":"#plan");notify(!removed?"Sesiunea curentă a fost resetată. Ștergerea datelor salvate nu a putut fi confirmată.":resetAll?"Progresul local a fost șters.":"Ai un traseu nou. Misiunile rezolvate s-au păstrat.");
  });
  main.addEventListener("click",event=>{
    const priority=event.target.closest("[data-priority]");
    if(priority&&!priority.disabled) {
      state.plan=X.normalizePlan({...state.plan,priority:priority.dataset.priority});save();
      main.querySelectorAll("[data-priority]").forEach(button=>button.setAttribute("aria-pressed",button===priority?"true":"false"));
      return;
    }
    const choice=event.target.closest("[data-choice]");
    if(choice) {
      state.core=M.selectChoice(state.core,choice.dataset.event,choice.dataset.choice);save();
      main.querySelectorAll("[data-choice]").forEach(button=>button.setAttribute("aria-pressed",button.dataset.choice===state.core.pending?"true":"false"));
      document.getElementById("choice-impact").innerHTML=choicePreview(M.EVENTS[state.core.stage]);
      document.getElementById("confirm-choice").disabled=!state.core.pending;
      return;
    }
    const compare=event.target.closest("[data-compare]");
    if(compare) {
      state.compareId=compare.dataset.compare||null;
      const id=compare.dataset.compare;
      document.getElementById("comparison-panel").innerHTML=comparisonPanel();
      save();
      main.querySelectorAll("[data-compare]").forEach(button=>{if(button.dataset.compare===id) button.focus({preventScroll:true});});
      return;
    }
    const button=event.target.closest("[data-action]");
    if(!button) return;
    const action=button.dataset.action;
    if(action==="start") {if(!state.core.started)state.core=M.initialState(true);state.planReady=true;save();go(state.core.stage===3?"#bilant":"#joc");}
    if(action==="confirm") {state.core=M.confirmChoice(state.core);save();render(true);}
    if(action==="advance") {state.core=M.advance(state.core);save();state.core.stage===3?go("#bilant"):render(true);}
    if(action==="reset")openReset();
    if(action==="clear-all")openReset(true);
    if(action==="print")window.print();
    if(action==="lab-reset"){lab={total:270,needs:70,reserve:50,days:12};renderLab();notify("Exemplul inițial a fost restabilit.");}
    if(action==="export"){
      state.core.comparison=alternateChoices();
      const text=M.summary(state.core).replace("Reperul de 50 lei este didactic, nu o regulă universală.","Rezerva aleasă este un obiectiv personal în această simulare, nu o regulă universală.");
      const extra=`\n\nPrioritatea selectată: ${priorityNames[state.plan.priority]}\nRezervă dorită: ${money(state.plan.reserve)}\nDiferența față de rezervă: ${money(M.totals(state.core.choices).flex-state.plan.reserve)}\n`;
      const url=URL.createObjectURL(new Blob(["\uFEFF"+text+extra],{type:"text/plain;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download="Pana_vineri_rezumat.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      notify("Rezumatul a fost pregătit. Reflecția liberă nu este inclusă.");
    }
  });
  main.addEventListener("input",event=>{
    const target=event.target;
    if(target.id==="plan-reserve"&&!target.disabled) {
      state.plan=X.normalizePlan({...state.plan,reserve:target.value});save();
      document.getElementById("plan-reserve-value").textContent=money(state.plan.reserve);
      document.getElementById("plan-preview").innerHTML=planPreview();
    }
    if(target.id==="reflection"){state.core.reflection=target.value.slice(0,240);save();document.getElementById("reflection-count").textContent=state.core.reflection.length+"/240";}
    if(target.dataset.lab) {
      lab[target.dataset.lab]=Number(target.value);
      lab.needs=Math.min(lab.needs,lab.total);
      lab.reserve=Math.min(lab.reserve,lab.total-lab.needs);
      document.getElementById("lab-needs").max=lab.total;
      document.getElementById("lab-reserve").max=lab.total-lab.needs;
      for(const key of ["total","needs","reserve","days"]) {
        document.getElementById("lab-"+key).value=lab[key];
        document.getElementById("lab-"+key+"-value").textContent=lab[key]+(key==="days"?" zile":" lei");
      }
      document.getElementById("lab-result").innerHTML=labResult();
    }
  });
  main.addEventListener("submit",event=>{
    if(event.target.id!=="transfer-form")return;
    event.preventDefault();
    const data=new FormData(event.target);
    state.transfer={obligations:data.getAll("obligations"),flexible:data.get("flexible"),afterWish:data.get("afterWish"),adaptation:data.get("adaptation"),opportunity:data.get("opportunity")};
    save();document.getElementById("transfer-feedback").innerHTML=transferFeedback();
    document.querySelector(".transfer-result").focus();
  });
  document.querySelector(".skip").addEventListener("click",event=>{event.preventDefault();main.focus();});
  window.addEventListener("hashchange",()=>render(true));
  render();
})();

