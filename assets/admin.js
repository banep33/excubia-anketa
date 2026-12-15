/* Excubia – administratorski pregled rezultata i izvoz u CSV/Excel. */
(function () {
  'use strict';

  var CONFIG = window.EXCUBIA_CONFIG || {};
  var SURVEY = window.EXCUBIA_SURVEY;
  var KEY_STORE = 'excubia-anketa:admin-key';
  var form = document.getElementById('keyForm');
  var keyInput = document.getElementById('key');
  var status = document.getElementById('status');
  var results = document.getElementById('results');
  var data = null;

  try { keyInput.value = sessionStorage.getItem(KEY_STORE) || ''; } catch (e) { /* bez sessionStorage */ }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function setStatus(text, isError) {
    status.textContent = text;
    status.className = 'status' + (isError ? ' err' : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!CONFIG.ENDPOINT_URL) { setStatus('ENDPOINT_URL nije podešen u assets/config.js.', true); return; }
    var key = keyInput.value.trim();
    setStatus('Učitavanje…');
    fetch(CONFIG.ENDPOINT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'export', key: key }),
      redirect: 'follow'
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error === 'unauthorized' ? 'Pogrešan ključ.' : 'Greška servera.');
        try { sessionStorage.setItem(KEY_STORE, key); } catch (err) { /* bez sessionStorage */ }
        data = res;
        setStatus('Učitano: ' + new Date().toLocaleString('sr-Latn-RS'));
        renderResults();
      })
      .catch(function (err) { setStatus(err.message || 'Učitavanje nije uspelo.', true); });
  });

  function renderResults() {
    var rows = data.rows;
    var times = rows.map(function (r) { return r[0]; }).filter(Boolean).sort();
    var durations = rows.map(function (r) { return Number(r[2]); }).filter(function (n) { return n > 0; }).sort(function (a, b) { return a - b; });
    var median = durations.length ? durations[Math.floor(durations.length / 2)] : 0;

    var html = '<section class="card"><div class="stats">' +
      stat(rows.length, 'kompletnih odgovora') +
      stat(times[0] ? times[0].slice(0, 10) : '–', 'prvi odgovor') +
      stat(times.length ? times[times.length - 1].slice(0, 10) : '–', 'poslednji odgovor') +
      stat(median ? Math.round(median / 60 * 10) / 10 + ' min' : '–', 'medijana trajanja') +
      '</div><div class="actions">' +
      '<button class="btn btn--primary" type="button" data-export="excel">Preuzmi za Excel (CSV ;)</button>' +
      '<button class="btn" type="button" data-export="csv">Preuzmi CSV (,)</button>' +
      '</div></section>';

    var col = 3;
    SURVEY.segments.forEach(function (seg) {
      html += '<section class="card card--header"><p class="eyebrow">Segment ' + seg.id + '</p><h2 class="section-title">' + esc(seg.title) + '</h2></section>';
      seg.questions.forEach(function (q) {
        var counts = q.options.map(function (opt) {
          return rows.filter(function (r) { return r[col] === opt; }).length;
        });
        var total = counts.reduce(function (a, b) { return a + b; }, 0);
        html += '<section class="card q-block"><h3>' + q.id + '. ' + esc(q.text) + ' <small>(n = ' + total + ')</small></h3>';
        q.options.forEach(function (opt, i) {
          var pct = total ? Math.round(counts[i] / total * 1000) / 10 : 0;
          html += '<div class="bar-row"><span>' + esc(opt) + '</span><div class="bar"><i style="width:' + pct + '%"></i></div>' +
            '<span class="num">' + counts[i] + ' · ' + pct + '%</span></div>';
        });
        html += '</section>';
        col++;
      });
    });
    results.innerHTML = html;
  }

  function stat(value, label) {
    return '<div class="stat"><b>' + esc(value) + '</b><span>' + esc(label) + '</span></div>';
  }

  function toCSV(sep) {
    var all = [data.header].concat(data.rows);
    return all.map(function (row) {
      return row.map(function (cell) {
        var s = String(cell == null ? '' : cell);
        if (/^[=+\-@]/.test(s)) s = "'" + s;
        return /["\n\r,;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(sep);
    }).join('\r\n');
  }

  results.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-export]');
    if (!btn || !data) return;
    var excel = btn.getAttribute('data-export') === 'excel';
    // BOM (﻿) obezbeđuje ispravan prikaz slova č, ć, š, ž, đ u Excel-u.
    var blob = new Blob(['﻿' + toCSV(excel ? ';' : ',')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'excubia-anketa-' + new Date().toISOString().slice(0, 10) + (excel ? '-excel' : '') + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  });
})();
