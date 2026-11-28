/* Original practice missions. All amounts are fictional and independent of the simulator. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PVMissions = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CHAPTERS = [
    { id: "alegi", title: "Alegi cu un plan", summary: "Separi obligațiile și vezi cât efort reprezintă un preț.", missions: ["nevoi-si-dorinte", "pretul-in-ore"] },
    { id: "compari", title: "Compari costurile", summary: "Privești dincolo de prețul mic afișat la început.", missions: ["abonamente", "pretul-complet"] },
    { id: "te-pregatesti", title: "Te pregătești pentru ce urmează", summary: "Citești o factură și adaptezi un plan când apare o nevoie.", missions: ["citeste-factura", "neprevazut"] },
  ];

  const MISSIONS = [
    {
      id: "nevoi-si-dorinte", chapter: "alegi", title: "Nevoi și dorințe", duration: "3 min",
      summary: "Hotărăști ce bani trebuie separați înainte de o cumpărătură.",
      intro: "Exemplu fictiv, separat de simulator. Ai 160 lei pentru opt zile. Transportul costă 36 lei, iar mesele 44 lei. Ai deja haine potrivite; un hanorac nou de 60 lei este o dorință pe care o poți compara cu alte alegeri.",
      questions: [
        { id: "nevoi-obligatii", type: "multiple", prompt: "Ce sume separi pentru obligațiile descrise? Alege toate variantele potrivite.", options: [{ id: "transport", label: "36 lei pentru transport" }, { id: "mese", label: "44 lei pentru mese" }, { id: "hanorac", label: "60 lei pentru hanoracul nou" }, { id: "joc", label: "25 lei pentru un joc opțional" }], correct: ["transport", "mese"], hint: "Folosește nevoile precizate în scenariu, nu o regulă despre ce ar trebui să cumpere fiecare persoană.", explanation: "Transportul și mesele sunt obligațiile cunoscute ale acestui scenariu: 36 + 44 = 80 lei. Hanoracul și jocul pot fi comparate după separarea lor." },
        { id: "nevoi-flexibil", type: "number", prompt: "Câți lei rămân flexibili după ce separi transportul și mesele?", correct: 80, unit: "lei", hint: "Pornește de la 160 lei și scade ambele obligații.", explanation: "160 − 36 − 44 = 80 lei flexibili. Cei 80 lei separați pentru obligații nu devin bani pentru cumpărături opționale." },
        { id: "nevoi-sacrificiu", type: "single", prompt: "Cumperi hanoracul cu 60 lei din cei 80 lei flexibili. Ce descrie corect consecința?", options: [{ id: "alternative", label: "Îmi rămân 20 lei flexibili și reduc banii pentru alte alegeri." }, { id: "transport", label: "Nu mai am bani pentru transport, deși i-am separat deja." }, { id: "venit", label: "Am câștigat încă 60 lei pentru că am ales hanoracul." }], correct: "alternative", hint: "Un obiect poate avea valoare pentru tine, dar banii cheltuiți nu mai pot finanța altceva.", explanation: "80 − 60 = 20 lei flexibili. Ai hanoracul și renunți la alte utilizări posibile ale celor 60 lei; obligațiile separate rămân acoperite." },
      ],
    },
    {
      id: "pretul-in-ore", chapter: "alegi", title: "Prețul în ore", duration: "3 min",
      summary: "Transformi un preț într-o măsură a efortului, apoi decizi ce merită pentru tine.",
      intro: "Exemplu fictiv. În acest exercițiu, o oră de activitate îți aduce 12 lei net. O pereche de căști costă 84 lei, iar o carte 48 lei. Nu este o estimare a salariilor reale; folosim aceste sume doar pentru comparație.",
      questions: [
        { id: "ore-casti", type: "number", prompt: "Câte ore de activitate reprezintă căștile de 84 lei, la 12 lei pe oră?", correct: 7, unit: "ore", hint: "Împarte prețul la suma obținută într-o oră.", explanation: "84 ÷ 12 = 7 ore. Comparația face efortul vizibil; nu stabilește singură dacă produsul merită cumpărat." },
        { id: "ore-carte", type: "number", prompt: "Câte ore reprezintă cartea de 48 lei, în același exercițiu?", correct: 4, unit: "ore", hint: "Folosește aceeași sumă de 12 lei pe oră.", explanation: "48 ÷ 12 = 4 ore. Folosim aceeași bază pentru ca diferența dintre produse să fie ușor de înțeles." },
        { id: "ore-decizie", type: "single", prompt: "Ce concluzie te ajută să alegi între cele două produse?", options: [{ id: "efort-utilitate", label: "Căștile cer cu 3 ore mai mult; compar diferența cu utilitatea pentru mine." }, { id: "ieftin-obligatoriu", label: "Trebuie să aleg cartea, pentru că orice produs mai ieftin este mai bun." }, { id: "ore-dispar", label: "Dacă plătesc cu cardul, comparația în ore nu mai contează." }], correct: "efort-utilitate", hint: "Prețul este o informație pentru decizie, nu o notă dată preferințelor tale.", explanation: "7 − 4 = 3 ore în plus pentru căști. Poți justifica oricare alegere prin utilitate și priorități, după ce înțelegi diferența de efort." },
      ],
    },
    {
      id: "abonamente", chapter: "compari", title: "Abonamentele care se adună", duration: "3 min",
      summary: "Vezi costul pe un an și verifici ce se întâmplă după o probă gratuită.",
      intro: "Exemplu fictiv. Ai un abonament muzical de 18 lei pe lună și unul pentru jocuri de 12 lei pe lună. Tarifele rămân constante în exercițiu. Poți opri reînnoirea înainte de următoarea taxare; plățile trecute nu sunt rambursate.",
      questions: [
        { id: "abonamente-an", type: "number", prompt: "Cât costă împreună cele două abonamente în 12 luni?", correct: 360, unit: "lei", hint: "Adună întâi costurile lunare, apoi înmulțește cu 12.", explanation: "(18 + 12) × 12 = 360 lei într-un an, dacă păstrezi ambele abonamente la aceleași tarife." },
        { id: "abonamente-oprire", type: "single", prompt: "Oprești abonamentul pentru jocuri înainte de următoarea taxare și nu îl reactivezi un an. Ce se schimbă?", options: [{ id: "plati-viitoare", label: "Evit 144 lei de plăți viitoare, în condițiile acestui exercițiu." }, { id: "rambursare", label: "Primesc automat înapoi 144 lei din plățile trecute." }, { id: "fara-efect", label: "Nu se schimbă nimic, fiindcă 12 lei este o sumă mică." }], correct: "plati-viitoare", hint: "Separă banii deja plătiți de taxările care încă nu au avut loc.", explanation: "12 × 12 = 144 lei de plăți viitoare evitate. Anularea reînnoirii din scenariu nu înseamnă rambursarea plăților anterioare." },
        { id: "abonamente-proba", type: "multiple", prompt: "Ce verifici înainte de o nouă probă gratuită? Alege toate informațiile relevante.", options: [{ id: "pret", label: "Prețul după perioada gratuită" }, { id: "data", label: "Data primei taxări automate" }, { id: "anulare", label: "Cum și până când pot opri reînnoirea" }, { id: "culoare", label: "Culoarea siglei aplicației" }], correct: ["pret", "data", "anulare"], hint: "Caută informațiile care schimbă ce vei plăti sau controlul asupra plății.", explanation: "Prețul, data taxării și regulile de anulare îți permit să planifici plata. Aspectul siglei nu arată costul viitor." },
      ],
    },
    {
      id: "pretul-complet", chapter: "compari", title: "Prețul complet", duration: "3 min",
      summary: "Compari aceeași cumpărătură cu toate costurile cunoscute.",
      intro: "Exemplu fictiv. Același produs costă online 75 lei, plus 15 lei livrare obligatorie. În magazin costă 82 lei, iar în acest scenariu nu ai cost de deplasare. Produsul și condițiile de garanție și retur sunt aceleași.",
      questions: [
        { id: "oferta-total", type: "number", prompt: "Care este totalul de plată pentru oferta online?", correct: 90, unit: "lei", hint: "Prețul produsului nu include livrarea obligatorie.", explanation: "75 + 15 = 90 lei. Oferta trebuie comparată după totalul cunoscut, nu doar după numărul afișat lângă produs." },
        { id: "oferta-compara", type: "single", prompt: "Care variantă are costul total mai mic în condițiile precizate?", options: [{ id: "magazin", label: "Magazinul: 82 lei, cu 8 lei mai puțin." }, { id: "online", label: "Online: 75 lei, fiindcă livrarea nu contează." }, { id: "egale", label: "Sunt egale, fiindcă produsul este același." }], correct: "magazin", hint: "Compară 90 lei cu 82 lei. Nu adăuga alte costuri care nu există în scenariu.", explanation: "90 − 82 = 8 lei diferență. Magazinul este mai ieftin în acest caz, deoarece deplasarea nu costă și celelalte condiții sunt egale." },
        { id: "oferta-verifica", type: "multiple", prompt: "Într-o comparație nouă, ce informații verifici? Alege toate variantele relevante.", options: [{ id: "pret", label: "Prețul produsului" }, { id: "costuri", label: "Livrarea și alte costuri obligatorii cunoscute" }, { id: "conditii", label: "Condițiile de garanție și retur" }, { id: "likeuri", label: "Numărul de like-uri ca dovadă a prețului total" }], correct: ["pret", "costuri", "conditii"], hint: "Compară atât suma plătită, cât și condițiile ofertei.", explanation: "Prețul, costurile obligatorii și condițiile ofertei pot schimba decizia. Popularitatea unei postări nu înlocuiește aceste informații." },
      ],
    },
    {
      id: "citeste-factura", chapter: "te-pregatesti", title: "Factura pe înțeles", duration: "3 min",
      summary: "Deosebești costurile lunii, un sold anterior și data de plată.",
      intro: "Factură fictivă: serviciu 48 lei, consum suplimentar 22 lei, sold anterior 14 lei și reducere de 4 lei. Plata este scadentă peste șapte zile. În luna următoare, soldul anterior este stins, iar celelalte valori rămân aceleași în exercițiu.",
      questions: [
        { id: "factura-total", type: "number", prompt: "Care este totalul de plată al facturii descrise?", correct: 80, unit: "lei", hint: "Adună cele trei sume datorate și scade reducerea.", explanation: "48 + 22 + 14 − 4 = 80 lei. Soldul anterior se adaugă, iar reducerea se scade." },
        { id: "factura-data", type: "single", prompt: "Ce informație îți spune până când trebuie planificată plata?", options: [{ id: "scadenta", label: "Scadența: peste șapte zile" }, { id: "numar", label: "Numărul de identificare al facturii" }, { id: "logo", label: "Dimensiunea siglei de pe document" }], correct: "scadenta", hint: "Caută termenul de plată, nu data sau numărul folosit pentru identificare.", explanation: "Scadența este termenul de plată din scenariu. Trebuie să ai suma pregătită până atunci, chiar dacă banii sunt încă în cont astăzi." },
        { id: "factura-luna-urmatoare", type: "number", prompt: "Luna următoare nu mai ai soldul anterior de 14 lei. Restul valorilor rămân identice. Cât vei plăti?", correct: 66, unit: "lei", hint: "Elimină doar soldul anterior; păstrează serviciul, consumul și reducerea.", explanation: "48 + 22 − 4 = 66 lei. Un cost dintr-o factură nu se repetă automat dacă motivul lui a dispărut." },
      ],
    },
    {
      id: "neprevazut", chapter: "te-pregatesti", title: "Când apare ceva neprevăzut", duration: "3 min",
      summary: "Schimbi o dorință pentru a acoperi o nevoie nouă, fără să consumi banii protejați.",
      intro: "Exemplu fictiv. Ai 250 lei, din care 100 lei sunt deja alocați pentru necesități. Planifici o ieșire de 80 lei, apoi afli, înainte să plătești ieșirea, că ai nevoie de o reparație de 95 lei. Poți alege o ieșire mai scurtă de 55 lei sau poți renunța la ea.",
      questions: [
        { id: "neprevazut-flexibil", type: "number", prompt: "Câți lei flexibili ai după separarea celor 100 lei pentru necesități?", correct: 150, unit: "lei", hint: "Scade banii alocați din bugetul inițial de 250 lei.", explanation: "250 − 100 = 150 lei flexibili. Obligațiile cunoscute rămân separate când compari ieșirea și reparația." },
        { id: "neprevazut-dupa-iesire", type: "number", prompt: "Dacă ai păstra ieșirea de 80 lei, câți lei flexibili ar rămâne pentru reparație?", correct: 70, unit: "lei", hint: "Folosește disponibilul flexibil de 150 lei.", explanation: "150 − 80 = 70 lei. Pentru reparația de 95 lei ar lipsi 25 lei, deci planul inițial trebuie schimbat." },
        { id: "neprevazut-adaptare", type: "multiple", prompt: "Ce variante acoperă reparația și păstrează cei 100 lei pentru necesități? Alege toate variantele viabile.", options: [{ id: "scurta", label: "Aleg ieșirea de 55 lei, apoi plătesc reparația de 95 lei." }, { id: "renunt", label: "Renunț la ieșire și plătesc reparația de 95 lei." }, { id: "necesitati", label: "Păstrez ieșirea de 80 lei și iau diferența din cei 100 lei protejați." }, { id: "ignor", label: "Păstrez ieșirea de 80 lei și presupun că reparația se plătește singură." }], correct: ["scurta", "renunt"], hint: "Verifică fiecare total. Suma pentru necesități trebuie să rămână întreagă.", explanation: "55 + 95 = 150 lei, deci ieșirea mai scurtă și reparația încap exact. Dacă renunți la ieșire, rămân 55 lei flexibili după reparație. Ambele variante sacrifică o parte din experiența inițială, în moduri diferite." },
      ],
    },
  ];

  function freeze(value) {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }
  freeze(CHAPTERS); freeze(MISSIONS);

  function record(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  }

  function number(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : null;
    if (typeof value !== "string" || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())) return null;
    const result = Number(value.trim());
    return Number.isFinite(result) ? result : null;
  }

  function getMission(id) {
    return MISSIONS.find((mission) => mission.id === id) || null;
  }

  function validAnswer(question, answer) {
    if (question?.type === "number") return number(answer);
    const ids = Array.isArray(question?.options) ? question.options.map((option) => option.id) : [];
    if (question?.type === "single") return typeof answer === "string" && ids.includes(answer) ? answer : null;
    if (question?.type === "multiple") {
      if (!Array.isArray(answer) || answer.some((id) => typeof id !== "string" || !ids.includes(id)) || new Set(answer).size !== answer.length) return null;
      return [...answer];
    }
    return null;
  }

  function gradeAnswer(question, answer) {
    if (!question || !["single", "multiple", "number"].includes(question.type)) return { correct: false, explanation: "Întrebarea nu este disponibilă." };
    const value = validAnswer(question, answer);
    let correct = false;
    if (value !== null) {
      if (question.type === "multiple") {
        correct = Array.isArray(question.correct) && value.length === question.correct.length && question.correct.every((id) => value.includes(id));
      } else correct = value === question.correct;
    }
    return { correct, explanation: question.explanation };
  }

  function normalizeProgress(raw) {
    const source = record(raw);
    if (!source) return {};
    const progress = {};
    for (const mission of MISSIONS) {
      if (!Object.prototype.hasOwnProperty.call(source, mission.id)) continue;
      const entry = record(source[mission.id]);
      if (!entry) continue;
      const supplied = record(entry.answers) || {};
      const answers = {};
      for (const question of mission.questions) {
        if (!Object.prototype.hasOwnProperty.call(supplied, question.id)) continue;
        const value = validAnswer(question, supplied[question.id]);
        if (value !== null) answers[question.id] = value;
      }
      const allCorrect = mission.questions.every((question) => gradeAnswer(question, answers[question.id]).correct);
      progress[mission.id] = { answers, completed: entry.completed === true && allCorrect };
    }
    return progress;
  }

  return Object.freeze({ CHAPTERS, MISSIONS, getMission, gradeAnswer, normalizeProgress });
});
