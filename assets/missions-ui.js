(function () {
  'use strict';

  const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const copy = value => JSON.parse(JSON.stringify(value));
  const chapterIcons = [
    '<path d="M8 14h31v25H8zM8 14l23-6v6M31 24h11v9H31z"/><circle cx="35" cy="28.5" r="1"/>',
    '<path d="M9 11h30v9a5 5 0 0 0 0 10v8H9v-8a5 5 0 0 0 0-10zM27 12v25" stroke-dasharray="4 3"/><path d="M16 17h5M16 23h5M16 29h5"/>',
    '<path d="M8 24a16 16 0 0 1 32 0H8zm16-16v31c0 5 7 5 7 0M24 8c-6 4-8 10-8 16M24 8c6 4 8 10 8 16"/>'
  ];
  const chapterIcon = index => '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + chapterIcons[index % chapterIcons.length] + '</svg>';

  function render(mainElement, options) {
    if (!mainElement || typeof mainElement.querySelector !== 'function') throw new TypeError('PVMissionUI needs a DOM element.');
    const model = window.PVMissions;
    const settings = options || {};
    if (!model || !Array.isArray(model.MISSIONS) || !Array.isArray(model.CHAPTERS)) {
      mainElement.innerHTML = '<section class="section-shell mission-shell"><h1>Misiunile se pregătesc.</h1><p class="muted">Reîncarcă pagina pentru a încerca din nou.</p></section>';
      return;
    }

    let progress = model.normalizeProgress(settings.progress || {});
    let questionIndex = 0;
    let feedback = null;
    let completedView = false;
    let mission = settings.missionId ? model.getMission(settings.missionId) : null;
    const navigate = destination => {
      if (typeof settings.onNavigate === 'function') settings.onNavigate(destination);
    };
    const grade = (question, answer) => {
      try {
        const result = model.gradeAnswer(question, answer);
        return { correct: result.correct === true, explanation: result.explanation || question.explanation || '' };
      } catch (_) {
        return { correct: false, explanation: question.explanation || '' };
      }
    };
    const entryFor = item => progress[item.id] || { answers: {}, completed: false };
    const correctCount = item => item.questions.filter(question => grade(question, entryFor(item).answers[question.id]).correct).length;
    const isComplete = item => entryFor(item).completed === true && correctCount(item) === item.questions.length;
    const doneCount = () => model.MISSIONS.filter(isComplete).length;
    const save = next => {
      progress = model.normalizeProgress(next);
      if (typeof settings.onSave === 'function') settings.onSave(copy(progress));
    };
    const saveAnswer = (question, answer) => {
      const previous = entryFor(mission);
      const answers = Object.assign({}, previous.answers, { [question.id]: answer });
      const stillComplete = previous.completed === true && mission.questions.every(item => grade(item, answers[item.id]).correct);
      save(Object.assign({}, progress, { [mission.id]: { answers, completed: stillComplete } }));
    };
    const focus = selector => {
      const target = mainElement.querySelector(selector);
      if (!target) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    };
    const bindNavigation = () => {
      mainElement.querySelectorAll('[data-mission-nav]').forEach(button => {
        button.addEventListener('click', () => navigate(button.getAttribute('data-mission-nav')));
      });
      mainElement.querySelectorAll('[data-mission-print]').forEach(button => {
        button.addEventListener('click', () => window.print());
      });
    };

    function passport() {
      return '<section class="journey-passport" aria-labelledby="journey-passport-title">' +
        '<div class="journey-passport-head"><div><p class="eyebrow">PÂNĂ VINERI · PAȘAPORT DE PRACTICĂ</p><h2 id="journey-passport-title">Ce ai parcurs până acum</h2></div>' +
        '<span class="journey-passport-total">' + doneCount() + '<small> / ' + model.MISSIONS.length + ' misiuni</small></span></div>' +
        '<p class="journey-passport-note">Progresul de pe acest dispozitiv. Fiecare misiune se încheie după verificarea celor trei răspunsuri.</p>' +
        '<ol class="journey-passport-list">' + model.MISSIONS.map((item, index) => {
          const count = correctCount(item);
          const complete = isComplete(item);
          const started = Object.keys(entryFor(item).answers || {}).length > 0;
          return '<li><span class="journey-passport-index">' + String(index + 1).padStart(2, '0') + '</span><span class="journey-passport-name">' + escape(item.title) + '</span>' +
            '<span class="journey-passport-status' + (complete ? ' journey-is-complete' : '') + '">' +
            (complete ? 'Încheiată · ' + count + '/' + item.questions.length : started ? 'În lucru · ' + count + '/' + item.questions.length : 'De explorat') + '</span></li>';
        }).join('') + '</ol><div class="journey-passport-foot"><p class="muted">Păstrează ideile utile pentru următoarea alegere. Poți relua oricând o misiune și explicațiile ei.</p>' +
        '<button class="button secondary small" type="button" data-mission-print>Tipărește pașaportul</button></div></section>';
    }

    function renderMap() {
      const done = doneCount();
      mainElement.innerHTML = '<section class="section-shell journey-shell">' +
        '<div class="journey-hero"><div class="journey-intro"><p class="eyebrow">3 CAPITOLE · 6 MISIUNI PRACTICE</p><h1>Un pas mic.<br>O alegere mai clară.</h1>' +
        '<p class="muted">De la primul buget la o cheltuială neașteptată. Alegi o misiune, încerci, primești o explicație și continui în ritmul tău.</p>' +
        '<p class="journey-open-note">Toate misiunile sunt deschise. Poți începe de oriunde.</p></div>' +
        '<aside class="journey-progress-card" aria-label="Progresul tău"><span class="journey-progress-tab" aria-hidden="true">PÂNĂ VINERI</span><p class="eyebrow">PARCURSUL TĂU</p><p class="journey-progress-number">' + done + '<span> / ' + model.MISSIONS.length + '</span></p>' +
        '<p class="journey-progress-caption">misiuni încheiate</p><progress max="' + model.MISSIONS.length + '" value="' + done + '" aria-label="Misiuni încheiate">' + done + ' din ' + model.MISSIONS.length + '</progress><p class="journey-progress-local">Salvat local, pe acest dispozitiv.</p></aside></div>' +
        '<div class="journey-map">' + model.CHAPTERS.map((chapter, chapterIndex) => {
          const chapterMissions = chapter.missions.map(id => model.getMission(id)).filter(Boolean);
          return '<section class="journey-chapter journey-chapter-' + (chapterIndex + 1) + '" aria-labelledby="journey-chapter-' + escape(chapter.id) + '">' +
            '<div class="journey-chapter-heading"><div class="journey-chapter-symbol">' + chapterIcon(chapterIndex) + '</div><p class="eyebrow">CAPITOLUL ' + String(chapterIndex + 1).padStart(2, '0') + '</p><h2 id="journey-chapter-' + escape(chapter.id) + '">' + escape(chapter.title) + '</h2><p>' + escape(chapter.summary) + '</p></div>' +
            '<ol class="journey-stops">' + chapterMissions.map(item => {
              const index = model.MISSIONS.findIndex(candidate => candidate.id === item.id);
              const complete = isComplete(item);
              const count = correctCount(item);
              const started = Object.keys(entryFor(item).answers || {}).length > 0;
              const stateLabel = complete ? 'Revizitează' : started ? 'Continuă' : 'Începe';
              return '<li class="journey-stop' + (complete ? ' journey-stop-complete' : '') + '"><span class="journey-node" aria-hidden="true">' + (complete ? '✓' : index + 1) + '</span>' +
                '<button class="journey-mission" type="button" data-mission-nav="#misiuni/' + escape(item.id) + '" aria-label="' + escape(stateLabel + ': ' + item.title) + '"><span class="journey-mission-time">' + escape(item.duration || '3 min') + ' · ' + item.questions.length + ' exerciții</span><span class="journey-mission-title">' + escape(item.title) + '</span><span class="journey-mission-summary">' + escape(item.summary) + '</span><span class="journey-mission-bottom"><span>' + stateLabel + '</span><span class="journey-mission-count">' + (complete ? 'Încheiată' : started ? count + '/' + item.questions.length + ' corecte' : '') + '</span></span></button></li>';
            }).join('') + '</ol></section>';
        }).join('') + '</div>' + passport() + '</section>';
      bindNavigation();
    }

    function controls(question, saved) {
      if (question.type === 'number') {
        const value = typeof saved === 'number' && Number.isFinite(saved) ? String(saved).replace('.', ',') : '';
        return '<label class="mission-number-label" for="mission-answer">Răspunsul tău</label><div class="mission-number-field"><input id="mission-answer" name="mission-answer" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="' + escape(value) + '" required aria-describedby="mission-number-help"><span>' + escape(question.unit || '') + '</span></div><p class="mission-input-help" id="mission-number-help">Scrie doar numărul; poți folosi virgulă sau punct pentru zecimale.</p>';
      }
      const multiple = question.type === 'multiple';
      const chosen = multiple && Array.isArray(saved) ? saved : [saved];
      return (multiple ? '<p class="mission-input-help">Poți bifa mai multe variante.</p>' : '') +
        '<div class="mission-options">' + (question.options || []).map((option, index) => '<label class="mission-option"><input type="' + (multiple ? 'checkbox' : 'radio') + '" name="mission-answer" value="' + escape(option.id) + '"' + (chosen.includes(option.id) ? ' checked' : '') + (!multiple && index === 0 ? ' required' : '') + '><span><b class="mission-option-letter" aria-hidden="true">' + String.fromCharCode(65 + index) + '</b>' + escape(option.label) + '</span></label>').join('') + '</div>';
    }

    function readAnswer(form, question) {
      if (question.type === 'number') {
        const raw = form.elements.namedItem('mission-answer').value.trim();
        if (!/^-?\d+(?:[.,]\d+)?$/.test(raw)) return { valid: false, message: 'Scrie un număr, de exemplu 25 sau 12,5.' };
        const value = Number(raw.replace(',', '.'));
        return Number.isFinite(value) ? { valid: true, answer: value } : { valid: false, message: 'Verifică numărul introdus.' };
      }
      const checked = Array.from(form.querySelectorAll('input[name="mission-answer"]:checked')).map(input => input.value);
      if (!checked.length) return { valid: false, answer: question.type === 'multiple' ? [] : undefined, message: question.type === 'multiple' ? 'Alege cel puțin o variantă.' : 'Alege o variantă înainte de verificare.' };
      return { valid: true, answer: question.type === 'multiple' ? checked : checked[0] };
    }

    function renderQuestion(focusTarget) {
      completedView = false;
      const question = mission.questions[questionIndex];
      const chapter = model.CHAPTERS.find(item => item.id === mission.chapter);
      const saved = entryFor(mission).answers[question.id];
      mainElement.innerHTML = '<section class="section-shell mission-shell"><div class="mission-navigation"><button class="text-button" type="button" data-mission-nav="#misiuni">Toate misiunile</button><span>' + escape(chapter ? chapter.title : 'Misiune practică') + '</span></div>' +
        '<header class="mission-heading"><p class="eyebrow">MISIUNE PRACTICĂ · ' + escape(mission.duration || '3 min') + '</p><h1>' + escape(mission.title) + '</h1><p class="muted">' + escape(mission.summary) + '</p></header>' +
        '<div class="mission-layout"><aside class="mission-case"><p class="eyebrow">SITUAȚIA TA FICTIVĂ</p><p class="mission-case-text">' + escape(mission.intro) + '</p><div class="mission-case-rule"></div><p class="mission-case-note">Poți încerca din nou. Explicația fiecărui răspuns face parte din exercițiu.</p><div class="mission-case-stamp" aria-hidden="true">PÂNĂ<br><strong>VINERI</strong></div></aside>' +
        '<div class="mission-work"><ol class="mission-steps" aria-label="Etapele misiunii">' + mission.questions.map((item, index) => '<li class="' + (index === questionIndex ? 'mission-step-current' : index < questionIndex ? 'mission-step-done' : '') + '"' + (index === questionIndex ? ' aria-current="step"' : '') + '><span>' + (index < questionIndex ? '✓' : index + 1) + '</span><small>' + (index === questionIndex ? 'Acum' : index < questionIndex ? 'Verificat' : 'Urmează') + '</small></li>').join('') + '</ol>' +
        '<form class="mission-form" novalidate><fieldset class="mission-question"><legend id="mission-question-title" tabindex="-1"><span>EXERCIȚIUL ' + (questionIndex + 1) + ' DIN ' + mission.questions.length + '</span>' + escape(question.prompt) + '</legend>' + controls(question, saved) + '</fieldset>' +
        (feedback ? '<section class="mission-feedback' + (feedback.correct ? ' mission-feedback-correct' : ' mission-feedback-retry') + '" role="' + (feedback.correct ? 'status' : 'alert') + '" tabindex="-1"><h2>' + (feedback.correct ? 'Răspuns corect.' : feedback.invalid ? 'Mai lipsește un răspuns.' : 'Mai încearcă o dată.') + '</h2><p>' + escape(feedback.explanation) + '</p>' + (!feedback.correct && !feedback.invalid && question.hint ? '<p class="mission-hint"><strong>Indiciu:</strong> ' + escape(question.hint) + '</p>' : '') + '</section>' : '') +
        '<div class="mission-form-actions">' + (feedback && feedback.correct ? '<button class="button orange" type="button" data-mission-next>' + (questionIndex === mission.questions.length - 1 ? 'Încheie misiunea' : 'Continuă la exercițiul ' + (questionIndex + 2)) + '</button><button class="text-button" type="button" data-mission-edit>Schimbă răspunsul</button>' : '<button class="button orange" type="submit">' + (feedback ? 'Verifică din nou' : 'Verifică răspunsul') + '</button>') +
        (questionIndex > 0 ? '<button class="text-button mission-back" type="button" data-mission-back>Exercițiul precedent</button>' : '') + '</div><p class="mission-save-note">Răspunsurile se păstrează doar pe acest dispozitiv.</p></form></div></div></section>';
      bindNavigation();
      const form = mainElement.querySelector('.mission-form');
      form.addEventListener('change', () => {
        const value = readAnswer(form, question);
        saveAnswer(question, value.answer);
        if (feedback) {
          feedback = null;
          const previousFeedback = form.querySelector('.mission-feedback');
          if (previousFeedback) previousFeedback.remove();
          const submit = form.querySelector('button[type="submit"]');
          if (submit) submit.textContent = 'Verifică răspunsul';
        }
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        const value = readAnswer(form, question);
        if (!value.valid) {
          feedback = { correct: false, invalid: true, explanation: value.message };
        } else {
          saveAnswer(question, value.answer);
          feedback = grade(question, value.answer);
        }
        renderQuestion('.mission-feedback');
      });
      const next = mainElement.querySelector('[data-mission-next]');
      if (next) next.addEventListener('click', () => {
        if (!feedback || !feedback.correct || !grade(question, entryFor(mission).answers[question.id]).correct) return;
        if (questionIndex < mission.questions.length - 1) {
          questionIndex += 1;
          feedback = null;
          renderQuestion('#mission-question-title');
        } else if (correctCount(mission) === mission.questions.length) {
          save(Object.assign({}, progress, { [mission.id]: { answers: entryFor(mission).answers, completed: true } }));
          completedView = true;
          renderComplete();
          focus('.mission-completion-title');
        }
      });
      const edit = mainElement.querySelector('[data-mission-edit]');
      if (edit) edit.addEventListener('click', () => { feedback = null; renderQuestion('#mission-question-title'); });
      const back = mainElement.querySelector('[data-mission-back]');
      if (back) back.addEventListener('click', () => { questionIndex -= 1; feedback = null; renderQuestion('#mission-question-title'); });
      if (feedback && feedback.correct) form.querySelectorAll('input').forEach(input => { input.disabled = true; });
      if (focusTarget) focus(focusTarget);
    }

    function renderComplete() {
      const index = model.MISSIONS.findIndex(item => item.id === mission.id);
      const next = model.MISSIONS[index + 1];
      mainElement.innerHTML = '<section class="section-shell mission-shell mission-finished"><div class="mission-navigation"><button class="text-button" type="button" data-mission-nav="#misiuni">Toate misiunile</button></div><div class="mission-completion"><span class="mission-completion-check" aria-hidden="true">✓</span><p class="eyebrow">' + mission.questions.length + ' DIN ' + mission.questions.length + ' RĂSPUNSURI VERIFICATE</p><h1 class="mission-completion-title" tabindex="-1">Misiune încheiată.</h1><h2>' + escape(mission.title) + '</h2><p class="muted">' + escape(mission.summary) + ' Poți reveni oricând la explicații.</p><div class="mission-completion-actions">' +
        (next ? '<button class="button orange" type="button" data-mission-nav="#misiuni/' + escape(next.id) + '">Următoarea misiune</button>' : '<button class="button orange" type="button" data-mission-nav="#misiuni">Înapoi la hartă</button>') +
        '<button class="button secondary" type="button" data-mission-review>Reia exercițiile</button></div></div><section class="mission-recap"><h2>De păstrat pentru următoarea alegere</h2>' +
        mission.questions.map((question, questionNumber) => '<details><summary><span>' + (questionNumber + 1) + '</span>' + escape(question.prompt) + '</summary><p>' + escape(grade(question, entryFor(mission).answers[question.id]).explanation) + '</p></details>').join('') + '</section>' + passport() + '</section>';
      bindNavigation();
      mainElement.querySelector('[data-mission-review]').addEventListener('click', () => { questionIndex = 0; feedback = null; renderQuestion('#mission-question-title'); });
    }

    if (!settings.missionId) {
      renderMap();
    } else if (!mission) {
      mainElement.innerHTML = '<section class="section-shell mission-shell"><p class="eyebrow">MISIUNI PRACTICE</p><h1>Misiunea nu a fost găsită.</h1><p class="muted">Alege una dintre cele șase misiuni de pe hartă.</p><button class="button" type="button" data-mission-nav="#misiuni">Înapoi la hartă</button></section>';
      bindNavigation();
    } else if (isComplete(mission)) {
      completedView = true;
      renderComplete();
    } else {
      const firstUnfinished = mission.questions.findIndex(question => !grade(question, entryFor(mission).answers[question.id]).correct);
      questionIndex = firstUnfinished === -1 ? mission.questions.length - 1 : firstUnfinished;
      renderQuestion();
    }

    return {
      getProgress: () => copy(progress),
      getView: () => ({ missionId: mission ? mission.id : null, questionIndex, completed: completedView })
    };
  }

  window.PVMissionUI = { render };
}());
