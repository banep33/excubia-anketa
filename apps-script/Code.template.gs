/**
 * Excubia anketa – Google Apps Script backend (Google Sheets kao baza).
 *
 * Ovaj fajl se generiše komandom `npm run build:gs` iz apps-script/Code.template.gs
 * i assets/questions.js. Sadržaj fajla Code.gs nalepite u Apps Script editor
 * (Google Sheet → Extensions → Apps Script).
 *
 * - doPost: prima jedno kompletno popunjavanje, proverava sve odgovore i upisuje
 *   jedan red sa datumom i vremenom. Isti ID popunjavanja se nikada ne upisuje dva puta.
 * - doPost {action: 'export', key}: vraća sve odgovore za admin stranicu (samo uz tajni ključ).
 * - setup(): pokrenuti jednom ručno – pravi list "Odgovori" i tajni ADMIN_KEY.
 */

var SHEET_NAME = 'Odgovori';
var QUESTIONS = /*QUESTIONS*/;

function setup() {
  var sheet = getSheet_();
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('ADMIN_KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('ADMIN_KEY', key);
  }
  Logger.log('Tabela: ' + sheet.getParent().getUrl());
  Logger.log('ADMIN_KEY (za admin.html): ' + key);
}

function doGet() {
  return json_({ ok: true, service: 'excubia-anketa' });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'invalid_json' });
  }
  if (body && body.action === 'export') return exportResults_(body.key);
  return saveResponse_(body || {});
}

function saveResponse_(body) {
  var id = String(body.submissionId || '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return json_({ ok: false, error: 'invalid_id' });
  }

  var answers = body.answers || {};
  var row = [];
  for (var i = 0; i < QUESTIONS.length; i++) {
    var q = QUESTIONS[i];
    if (q.options.indexOf(answers[q.id]) === -1) {
      return json_({ ok: false, error: 'invalid_answer', question: q.id });
    }
    row.push(answers[q.id]);
  }
  var duration = Math.max(0, Math.min(86400, Math.round(Number(body.durationSec) || 0)));

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = getSheet_();
    var last = sheet.getLastRow();
    if (last > 1) {
      var found = sheet.getRange(2, 2, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
      if (found) return json_({ ok: true, duplicate: true });
    }
    sheet.appendRow([new Date(), id, duration].concat(row));
    SpreadsheetApp.flush();
    return json_({ ok: true, duplicate: false });
  } finally {
    lock.releaseLock();
  }
}

function exportResults_(key) {
  var expected = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!expected || String(key || '') !== expected) {
    return json_({ ok: false, error: 'unauthorized' });
  }
  var values = getSheet_().getDataRange().getDisplayValues();
  return json_({ ok: true, header: values[0], rows: values.slice(1) });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    var header = ['Vreme slanja', 'ID popunjavanja', 'Trajanje (s)'].concat(
      QUESTIONS.map(function (q) { return q.id + ' – ' + q.text; })
    );
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, header.length).setFontWeight('bold').setWrap(true);
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(2, 4, sheet.getMaxRows() - 1, QUESTIONS.length).setNumberFormat('@');
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
