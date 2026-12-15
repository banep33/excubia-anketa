/* Excubia anketa – navigacija korak po korak, čuvanje nacrta i slanje odgovora. */
(function () {
  'use strict';

  var CONFIG = window.EXCUBIA_CONFIG || {};
  var SURVEY = window.EXCUBIA_SURVEY;
  var DRAFT_KEY = 'excubia-anketa:draft:v1';
  var DONE_KEY = 'excubia-anketa:submitted:v1';

  var storage = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privatni režim */ } },
    remove: function (k) { try { localStorage.removeItem(k); } catch (e) { /* privatni režim */ } }
  };

  /* ---------- Koraci ankete ---------- */
  var steps = [{ type: 'intro' }];
  var questions = [];
  SURVEY.segments.forEach(function (seg, si) {
    seg.index = si;
    seg.firstStep = steps.length;
    if (seg.intro) steps.push({ type: 'product', seg: seg });
    seg.questions.forEach(function (q, qi) {
      questions.push(q);
      steps.push({ type: 'question', seg: seg, q: q, qi: qi });
    });
    steps.push({ type: si === SURVEY.segments.length - 1 ? 'submit' : 'milestone', seg: seg });
  });
  steps.push({ type: 'thanks' });
  var TOTAL = questions.length;

  /* ---------- Stanje ---------- */
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) {
      return (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16);
    });
  }

  function freshState() {
    return { sid: uuid(), startedAt: null, answers: {}, step: 0, maxStep: 0 };
  }

  function loadState() {
    var s = storage.get(DRAFT_KEY);
    if (!s || typeof s.sid !== 'string' || !s.answers || typeof s.answers !== 'object') return freshState();
    // Zadrži samo važeće odgovore (u slučaju izmene pitanja).
    var answers = {};
    questions.forEach(function (q) {
      if (q.options.indexOf(s.answers[q.id]) !== -1) answers[q.id] = s.answers[q.id];
    });
    var last = steps.length - 2;
    var maxStep = Math.min(Math.max(0, s.maxStep | 0), last);
    return {
      sid: s.sid,
      startedAt: s.startedAt || null,
      answers: answers,
      step: Math.min(Math.max(0, s.step | 0), maxStep),
      maxStep: maxStep
    };
  }

  var state = loadState();
  var ui = { error: false, sending: false, submitError: '', confirmClear: false };
  var alreadySubmitted = !!storage.get(DONE_KEY);
  var confirmTimer = null;

  function save() { storage.set(DRAFT_KEY, state); }

  function answeredCount() {
    return questions.reduce(function (n, q) { return n + (state.answers[q.id] ? 1 : 0); }, 0);
  }

  /* ---------- Pomoćne funkcije za prikaz ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var ICONS = {
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    error: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
    list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
    clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';
  }

  var MARK = '<svg class="mark" viewBox="0 0 128 128" aria-hidden="true">' +
    '<circle cx="64" cy="64" r="62" fill="#e0f2f1"/>' +
    '<path d="M22 64 C38 36, 90 36, 106 64 C90 92, 38 92, 22 64 Z" fill="none" stroke="#00796b" stroke-width="8" stroke-linejoin="round"/>' +
    '<circle cx="64" cy="64" r="14" fill="#00796b"/></svg>';

  function productBody(seg) {
    return seg.intro.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
  }

  function progressHTML() {
    var n = answeredCount();
    var pct = Math.round((n / TOTAL) * 100);
    return '<div class="progress" role="progressbar" aria-label="Napredak ankete" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<span class="progress-label">' + n + ' od ' + TOTAL + ' · ' + pct + '%</span></div>';
  }

  function updateProgress() {
    var el = document.querySelector('.progress');
    if (el) el.outerHTML = progressHTML();
  }

  function navHTML(step) {
    var html = '<div class="nav">';
    if (state.step > 0) html += '<button type="button" class="btn" data-action="back">Nazad</button>';
    if (step.type === 'intro') {
      html += '<button type="button" class="btn btn--primary" data-action="next">' + (answeredCount() ? 'Nastavi' : 'Započni') + '</button>';
    } else if (step.type === 'submit') {
      html += '<button type="button" class="btn btn--primary" data-action="next"' + (ui.sending ? ' disabled' : '') + '>' +
        (ui.sending ? 'Slanje…' : 'Pošalji odgovore') + '</button>';
    } else {
      html += '<button type="button" class="btn" data-action="next">' + (step.type === 'milestone' ? 'Nastavi' : 'Dalje') + '</button>';
    }
    html += progressHTML();
    if (answeredCount() > 0 && !ui.sending) {
      html += '<button type="button" class="link-btn' + (ui.confirmClear ? ' is-confirm' : '') + '" data-action="clear">' +
        (ui.confirmClear ? 'Potvrdite brisanje' : 'Obriši upitnik') + '</button>';
    }
    return html + '</div>';
  }

  function segmentHeaderHTML(step) {
    var seg = step.seg;
    var items = SURVEY.segments.map(function (s) {
      var cls = s.index === seg.index ? 'is-current' : (s.index < seg.index ? 'is-done' : '');
      var reachable = s.index !== seg.index && s.firstStep <= state.maxStep;
      return '<li class="' + cls + '"><button type="button" data-goto="' + s.firstStep + '"' + (reachable ? '' : ' disabled') +
        (s.index === seg.index ? ' aria-current="step"' : '') + ' title="Segment ' + s.id + ' – ' + esc(s.title) + '">' +
        '<span class="dot">' + (s.index < seg.index ? '✓' : s.id) + '</span><span class="lbl">' + esc(s.title) + '</span></button></li>';
    }).join('');

    var sub;
    if (step.type === 'question') sub = 'Pitanje ' + (step.qi + 1) + ' od ' + seg.questions.length;
    else if (step.type === 'product') sub = 'Uvod';
    else sub = 'Celina završena';

    return '<section class="card card--header">' +
      '<ol class="stepper" aria-label="Segmenti ankete">' + items + '</ol>' +
      '<p class="eyebrow">Segment ' + seg.id + ' · ' + sub + '</p>' +
      '<h2 class="section-title">' + esc(seg.title) + '</h2></section>';
  }

  /* ---------- Ekrani ---------- */
  function introHTML() {
    return '<section class="card card--header">' +
      '<h1 class="form-title" tabindex="-1" data-focus><strong>Excubia</strong> – Anketa</h1>' +
      '<p>Poštovani,</p>' +
      '<p>ova anketa je deo istraživanja tržišta u okviru predmeta Agilno IT poslovanje. Želimo da bolje razumemo kako porodice, staratelji i negovatelji brinu o starijim osobama i osobama kojima je potrebna svakodnevna podrška, sa kojim izazovima se susreću i šta misle o jednom mogućem tehnološkom rešenju.</p>' +
      '<p>Ne postoje tačni ni pogrešni odgovori – najviše nam pomaže vaše iskreno mišljenje.</p>' +
      '<ul class="facts">' +
      '<li>' + icon('list') + '<span>20 pitanja u 4 kratke celine, jedno po ekranu</span></li>' +
      '<li>' + icon('clock') + '<span>Oko 4 minuta</span></li>' +
      '<li>' + icon('lock') + '<span>Anonimno – ne tražimo ime, telefon ni druge lične podatke</span></li>' +
      '</ul><hr class="divider"><p class="required-note">* Označava obavezno pitanje</p></section>' +
      navHTML(steps[0]);
  }

  function questionHTML(step) {
    var q = step.q;
    var selected = state.answers[q.id];
    var html = segmentHeaderHTML(step);
    if (step.seg.id === 'C' || step.seg.id === 'D') {
      var cSeg = SURVEY.segments[2];
      html += '<details class="reminder"><summary>Podsetnik: ' + esc(cSeg.intro.title) + '</summary>' +
        '<div class="card">' + productBody(cSeg) + '</div></details>';
    }
    html += '<section class="card question' + (ui.error ? ' has-error' : '') + '">' +
      '<h3 class="question-text" id="qt-' + q.id + '" tabindex="-1" data-focus>' + esc(q.text) +
      '<span class="req" aria-hidden="true">*</span><span class="visually-hidden"> (obavezno)</span></h3>' +
      '<div class="options" role="radiogroup" aria-labelledby="qt-' + q.id + '" aria-required="true"' +
      (ui.error ? ' aria-invalid="true" aria-describedby="err-' + q.id + '"' : '') + '>';
    q.options.forEach(function (opt, i) {
      var isSel = selected === opt;
      html += '<label class="option' + (isSel ? ' is-selected' : '') + '">' +
        '<input type="radio" name="' + q.id + '" value="' + i + '"' + (isSel ? ' checked' : '') + '>' +
        '<span class="radio" aria-hidden="true"></span><span class="option-label">' + esc(opt) + '</span></label>';
    });
    html += '</div>';
    if (ui.error) html += '<div class="error-msg" id="err-' + q.id + '" role="alert">' + icon('error') + 'Ovo je obavezno pitanje</div>';
    return html + '</section>' + navHTML(step);
  }

  function productHTML(step) {
    var seg = step.seg;
    return segmentHeaderHTML(step) +
      '<section class="card product">' +
      '<div class="product-head">' + MARK + '<h3 tabindex="-1" data-focus>' + esc(seg.intro.title) + '</h3></div>' +
      productBody(seg) +
      '<p class="milestone-sub">U nastavku vas molimo za mišljenje o ovakvom rešenju.</p></section>' +
      navHTML(step);
  }

  function milestoneHTML(step) {
    var extra = '';
    if (step.type === 'submit') {
      extra = '<p class="milestone-sub">Kliknite na „Pošalji odgovore” kako bismo sačuvali vaše odgovore.</p>';
      if (ui.submitError) extra += '<p class="submit-error" role="alert">' + esc(ui.submitError) + '</p>';
    }
    return segmentHeaderHTML(step) +
      '<section class="card milestone"><div class="check">' + icon('check') + '</div>' +
      '<p class="milestone-text" tabindex="-1" data-focus>' + esc(step.seg.milestone) + '</p>' + extra + '</section>' +
      navHTML(step);
  }

  function thanksHTML(title, text) {
    return '<section class="card card--header thanks">' + MARK +
      '<h1 tabindex="-1" data-focus>' + esc(title) + '</h1><p>' + esc(text) + '</p>' +
      '<div class="wordmark">Excubia</div></section>';
  }

  var THANKS_TEXT = 'Vaši odgovori nam pomažu da bolje razumemo potrebe porodica i negovatelja i razvijemo Excubia sistem koji može doprineti sigurnijoj i jednostavnijoj svakodnevnoj brizi o osobama kojima je potrebna podrška.';

  /* ---------- Render ---------- */
  var view = document.getElementById('view');

  function render(moveFocus) {
    var step = steps[state.step];
    var html;
    if (alreadySubmitted && step.type !== 'thanks') {
      html = thanksHTML('Već ste popunili ovu anketu', 'Vaši odgovori su sačuvani. Hvala vam na izdvojenom vremenu!');
    } else if (step.type === 'intro') html = introHTML();
    else if (step.type === 'question') html = questionHTML(step);
    else if (step.type === 'product') html = productHTML(step);
    else if (step.type === 'thanks') html = thanksHTML('Hvala vam na izdvojenom vremenu!', THANKS_TEXT);
    else html = milestoneHTML(step);

    view.innerHTML = html;
    if (moveFocus) {
      view.classList.remove('view-enter');
      void view.offsetWidth;
      view.classList.add('view-enter');
      if (window.scrollY > view.offsetTop) window.scrollTo(0, Math.max(0, view.offsetTop - 12));
      var target = view.querySelector('[data-focus]');
      if (target) target.focus({ preventScroll: true });
    }
  }

  /* ---------- Navigacija ---------- */
  function go(i) {
    state.step = i;
    state.maxStep = Math.max(state.maxStep, i);
    ui.error = false;
    ui.submitError = '';
    ui.confirmClear = false;
    save();
    render(true);
  }

  function next() {
    var step = steps[state.step];
    if (ui.sending) return;
    if (step.type === 'question' && !state.answers[step.q.id]) {
      ui.error = true;
      render(false);
      var first = view.querySelector('.options input');
      if (first) first.focus();
      return;
    }
    if (step.type === 'intro' && !state.startedAt) state.startedAt = new Date().toISOString();
    if (step.type === 'submit') { submit(); return; }
    go(state.step + 1);
  }

  function back() {
    if (state.step > 0 && !ui.sending) go(state.step - 1);
  }

  function clearForm() {
    if (!ui.confirmClear) {
      ui.confirmClear = true;
      render(false);
      clearTimeout(confirmTimer);
      confirmTimer = setTimeout(function () { ui.confirmClear = false; render(false); }, 4000);
      return;
    }
    clearTimeout(confirmTimer);
    state = freshState();
    go(0);
  }

  /* ---------- Slanje ---------- */
  function submit() {
    var missing = -1;
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].type === 'question' && !state.answers[steps[i].q.id]) { missing = i; break; }
    }
    if (missing !== -1) { go(missing); return; }

    if (!CONFIG.ENDPOINT_URL) {
      ui.submitError = 'Anketa još nije povezana sa serverom za čuvanje odgovora. Molimo pokušajte kasnije.';
      render(false);
      return;
    }

    var answers = {};
    questions.forEach(function (q) { answers[q.id] = state.answers[q.id]; });
    var started = Date.parse(state.startedAt);
    var payload = {
      submissionId: state.sid,
      durationSec: isNaN(started) ? 0 : Math.round((Date.now() - started) / 1000),
      answers: answers
    };

    ui.sending = true;
    ui.submitError = '';
    render(false);

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);

    // text/plain izbegava CORS preflight, koji Google Apps Script ne podržava.
    fetch(CONFIG.ENDPOINT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        clearTimeout(timer);
        if (!data || !data.ok) throw new Error((data && data.error) || 'server_error');
        storage.set(DONE_KEY, { sid: state.sid, at: new Date().toISOString() });
        storage.remove(DRAFT_KEY);
        ui.sending = false;
        state.step = steps.length - 1;
        render(true);
      })
      .catch(function () {
        clearTimeout(timer);
        ui.sending = false;
        ui.submitError = 'Slanje nije uspelo. Proverite internet vezu i pokušajte ponovo – vaši odgovori su sačuvani na ovom uređaju.';
        render(false);
      });
  }

  /* ---------- Događaji ---------- */
  view.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    var action = btn.getAttribute('data-action');
    if (action === 'next') next();
    else if (action === 'back') back();
    else if (action === 'clear') clearForm();
    else if (btn.hasAttribute('data-goto')) go(parseInt(btn.getAttribute('data-goto'), 10));
  });

  view.addEventListener('change', function (e) {
    var input = e.target;
    if (input.type !== 'radio') return;
    var step = steps[state.step];
    if (step.type !== 'question') return;
    state.answers[step.q.id] = step.q.options[parseInt(input.value, 10)];
    save();
    view.querySelectorAll('.option').forEach(function (label) {
      label.classList.toggle('is-selected', label.contains(input));
    });
    if (ui.error) {
      ui.error = false;
      var card = view.querySelector('.question');
      card.classList.remove('has-error');
      var err = card.querySelector('.error-msg');
      if (err) err.remove();
      card.querySelector('.options').removeAttribute('aria-invalid');
    }
    updateProgress();
    // Dugme „Obriši upitnik” se pojavljuje posle prvog odgovora.
    if (!view.querySelector('[data-action="clear"]')) {
      view.querySelector('.nav').insertAdjacentHTML('beforeend',
        '<button type="button" class="link-btn" data-action="clear">Obriši upitnik</button>');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t.tagName === 'BUTTON' || t.tagName === 'SUMMARY' || t.tagName === 'A') return;
    var step = steps[state.step];
    if (step.type === 'thanks' || alreadySubmitted) return;
    e.preventDefault();
    next();
  });

  render(false);
})();
