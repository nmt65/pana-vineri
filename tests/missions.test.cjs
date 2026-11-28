const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const M = require("../assets/missions-model.js");
const question = (mission, id) => M.getMission(mission).questions.find((q) => q.id === id);

test("catalog has six independent original missions across three complete chapters", () => {
  assert.equal(M.CHAPTERS.length, 3);
  assert.equal(M.MISSIONS.length, 6);
  assert.equal(new Set(M.MISSIONS.map((m) => m.id)).size, 6);
  const referenced = [];
  const questionIds = new Set();
  for (const chapter of M.CHAPTERS) {
    assert.equal(chapter.missions.length, 2);
    for (const id of chapter.missions) {
      const mission = M.getMission(id);
      assert.equal(mission.chapter, chapter.id);
      referenced.push(id);
      assert.equal(mission.questions.length, 3);
      assert.match(mission.intro, /fictiv/);
      for (const q of mission.questions) {
        assert.ok(!questionIds.has(q.id)); questionIds.add(q.id);
        assert.ok(q.hint && q.explanation && q.prompt);
        assert.ok(M.gradeAnswer(q, q.correct).correct);
      }
    }
  }
  assert.equal(new Set(referenced).size, 6);
  assert.equal(M.getMission("unknown"), null);
});

test("all fictional numerical answers reconcile with the stated examples", () => {
  const checks = [
    ["nevoi-si-dorinte", "nevoi-flexibil", 160 - 36 - 44],
    ["pretul-in-ore", "ore-casti", 84 / 12],
    ["pretul-in-ore", "ore-carte", 48 / 12],
    ["abonamente", "abonamente-an", (18 + 12) * 12],
    ["pretul-complet", "oferta-total", 75 + 15],
    ["citeste-factura", "factura-total", 48 + 22 + 14 - 4],
    ["citeste-factura", "factura-luna-urmatoare", 48 + 22 - 4],
    ["neprevazut", "neprevazut-flexibil", 250 - 100],
    ["neprevazut", "neprevazut-dupa-iesire", 250 - 100 - 80],
  ];
  for (const [mission,id,expected] of checks) {
    const q = question(mission,id);
    assert.equal(q.correct, expected);
    assert.equal(M.gradeAnswer(q, String(expected)).correct, true);
    assert.equal(M.gradeAnswer(q, expected + 1).correct, false);
  }
  assert.equal(55 + 95, 250 - 100);
  assert.equal(250 - 100 - 95, 55);
});

test("multiple selection requires the exact set without duplicates or unknown choices", () => {
  const q=question("abonamente", "abonamente-proba");
  assert.equal(M.gradeAnswer(q,["anulare","pret","data"]).correct,true);
  for(const answer of [["pret","data"],["pret","data","anulare","culoare"],["pret","data","anulare","inventat"],["pret","data","anulare","anulare"],"pret,data,anulare",null]) {
    assert.equal(M.gradeAnswer(q,answer).correct,false);
  }
});

test("graders reject malformed numeric values and preserve ordinary wrong answers", () => {
  const q=question("nevoi-si-dorinte", "nevoi-flexibil");
  for(const answer of [NaN,Infinity,true,[],[80],{},"","80<script>","8e1","0x50"]) {
    assert.equal(M.gradeAnswer(q,answer).correct,false);
  }
  assert.equal(M.gradeAnswer(q," 80 ").correct,true);
  assert.equal(M.gradeAnswer(question("pretul-complet","oferta-compara"),"online").correct,false);
  assert.equal(M.gradeAnswer(null,"anything").correct,false);
});

test("progress keeps legitimate drafts but cannot be completed by a tampered flag", () => {
  const mission=M.getMission("nevoi-si-dorinte");
  const wrong={answers:{"nevoi-obligatii":["transport"],"nevoi-flexibil":"79","nevoi-sacrificiu":"venit",fake:"payload"},completed:true};
  const raw={"nevoi-si-dorinte":wrong,"invented-mission":{completed:true}};
  const clean=M.normalizeProgress(raw);
  assert.deepEqual(Object.keys(clean),[mission.id]);
  assert.deepEqual(clean[mission.id].answers,{"nevoi-obligatii":["transport"],"nevoi-flexibil":79,"nevoi-sacrificiu":"venit"});
  assert.equal(clean[mission.id].completed,false);
  assert.equal(raw[mission.id].answers["nevoi-flexibil"],"79");
  assert.equal(raw[mission.id].completed,true);
});

test("completion requires every canonical answer and an explicit boolean confirmation", () => {
  for(const mission of M.MISSIONS) {
    const answers=Object.fromEntries(mission.questions.map((q)=>[q.id,Array.isArray(q.correct)?[...q.correct]:q.correct]));
    assert.equal(M.normalizeProgress({[mission.id]:{answers,completed:true}})[mission.id].completed,true);
    assert.equal(M.normalizeProgress({[mission.id]:{answers,completed:false}})[mission.id].completed,false);
    assert.equal(M.normalizeProgress({[mission.id]:{answers,completed:"true"}})[mission.id].completed,false);
    delete answers[mission.questions[0].id];
    assert.equal(M.normalizeProgress({[mission.id]:{answers,completed:true}})[mission.id].completed,false);
  }
});

test("normalization drops forged values and does not borrow inherited progress", () => {
  const bad={"abonamente":{answers:{"abonamente-an":NaN,"abonamente-oprire":"<script>","abonamente-proba":["pret","data","anulare","invented"]},completed:true}};
  assert.deepEqual(M.normalizeProgress(bad),{abonamente:{answers:{},completed:false}});
  const inherited=Object.create({abonamente:{answers:{},completed:true}});
  assert.deepEqual(M.normalizeProgress(inherited),{});
  for(const raw of [null,false,"payload",[]])assert.deepEqual(M.normalizeProgress(raw),{});
});

test("the browser UMD and deeply frozen catalog preserve canonical grading", () => {
  const context=vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../assets/missions-model.js"),"utf8"),context);
  assert.equal(context.PVMissions.MISSIONS.length,6);
  assert.ok(Object.isFrozen(M.MISSIONS));
  assert.ok(Object.isFrozen(M.getMission("abonamente").questions[2].correct));
  assert.throws(()=>Object.defineProperty(M.getMission("pretul-in-ore").questions[0],"correct",{value:100}));
});
