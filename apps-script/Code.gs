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
var QUESTIONS = [
  {
    "id": "A1",
    "text": "Da li trenutno brinete o starijoj osobi ili osobi kojoj je potrebna svakodnevna podrška?",
    "options": [
      "Da",
      "Ne, ali bih mogao/la biti potencijalni korisnik ovakvog rešenja."
    ]
  },
  {
    "id": "A2",
    "text": "U kom svojstvu brinete o toj osobi?",
    "options": [
      "Član porodice",
      "Staratelj",
      "Profesionalni negovatelj",
      "Drugo",
      "Ne brinem trenutno, ali bih mogao/la biti potencijalni korisnik ovakvog rešenja."
    ]
  },
  {
    "id": "A3",
    "text": "Koliko često osoba o kojoj brinete ostaje sama kod kuće?",
    "options": [
      "Nikada",
      "Retko",
      "Nekoliko puta nedeljno",
      "Svakodnevno, kraći period",
      "Svakodnevno, duži period"
    ]
  },
  {
    "id": "A4",
    "text": "Koliko često ste zabrinuti za njenu bezbednost dok niste fizički prisutni?",
    "options": [
      "Nikada",
      "Retko",
      "Ponekad",
      "Često",
      "Veoma često"
    ]
  },
  {
    "id": "A5",
    "text": "Kako trenutno proveravate da li je osoba kojoj je potrebna podrška dobro dok je sama?",
    "options": [
      "Telefonskim pozivima",
      "Putem drugih članova porodice ili negovatelja",
      "Kamerama za video-nadzor",
      "Alarmnim uređajima ili SOS tasterima",
      "Nemam poseban način provere",
      "Drugo"
    ]
  },
  {
    "id": "B1",
    "text": "Koja situacija vam predstavlja najveću brigu dok je osoba sama?",
    "options": [
      "Pad ili gubitak ravnoteže",
      "Nemogućnost da samostalno ustane ili se kreće",
      "Potreba za pomoći koju ne može jasno da izrazi",
      "Neuobičajeno dugo mirovanje",
      "Drugo"
    ]
  },
  {
    "id": "B2",
    "text": "Da li ste nekada bili u situaciji da niste na vreme saznali da je osobi potrebna pomoć?",
    "options": [
      "Da, više puta",
      "Da, jednom",
      "Ne",
      "Nisam siguran/na"
    ]
  },
  {
    "id": "B3",
    "text": "Koliko vam je teško da procenite da li je osobi potrebna pomoć kada niste u istoj prostoriji?",
    "options": [
      "Uopšte nije teško",
      "Malo teško",
      "Umereno teško",
      "Veoma teško",
      "Izuzetno teško"
    ]
  },
  {
    "id": "B4",
    "text": "Koliko vam vremena svakodnevno oduzima proveravanje stanja osobe o kojoj brinete?",
    "options": [
      "Manje od 15 minuta",
      "15–30 minuta",
      "30–60 minuta",
      "Više od sat vremena",
      "Ne obavljam redovne provere"
    ]
  },
  {
    "id": "B5",
    "text": "Šta bi vam najviše olakšalo svakodnevnu brigu o toj osobi?",
    "options": [
      "Automatska obaveštenja o neuobičajenim događajima",
      "Informacije o pokretima i aktivnostima",
      "Mogućnost prepoznavanja poziva za pomoć",
      "Pregled istorije događaja",
      "Nešto drugo"
    ]
  },
  {
    "id": "C1",
    "text": "Koliko vam se čini korisnim ovakav sistem za praćenje osobe kojoj je potrebna podrška?",
    "options": [
      "Uopšte nije koristan",
      "Malo koristan",
      "Umereno koristan",
      "Veoma koristan",
      "Izuzetno koristan"
    ]
  },
  {
    "id": "C2",
    "text": "Koja funkcionalnost Excubie bi vam bila najkorisnija?",
    "options": [
      "Prepoznavanje pada i neuobičajenog mirovanja",
      "Praćenje položaja tela i pokreta",
      "Prepoznavanje dogovorenih gestova za traženje pomoći",
      "Prepoznavanje dozivanja i zvučnih signala",
      "Obaveštavanje porodice putem mobilne aplikacije"
    ]
  },
  {
    "id": "C3",
    "text": "Da li biste prihvatili kameru sa AI analizom u prostoriji u kojoj boravi osoba kojoj je potrebna podrška?",
    "options": [
      "Da",
      "Da, uz određene uslove",
      "Nisam siguran/na",
      "Ne"
    ]
  },
  {
    "id": "C4",
    "text": "Šta bi vam najviše ulivalo poverenje u ovakav sistem?",
    "options": [
      "Jasna saglasnost osobe koja se prati",
      "Mogućnost isključivanja zvuka i pauziranja nadzora",
      "Kontrola nad tim ko može pristupiti podacima",
      "Bezbedno čuvanje i obrada podataka",
      "Jasna pravila privatnosti i transparentan rad sistema"
    ]
  },
  {
    "id": "C5",
    "text": "Koliko vam je važna mogućnost da osoba sama kontroliše kada je nadzor aktivan?",
    "options": [
      "Uopšte nije važna",
      "Malo važna",
      "Umereno važna",
      "Veoma važna",
      "Izuzetno važna"
    ]
  },
  {
    "id": "D1",
    "text": "Da li biste razmotrili korišćenje Excubie za osobu o kojoj brinete?",
    "options": [
      "Da, definitivno",
      "Verovatno da",
      "Nisam siguran/na",
      "Verovatno ne",
      "Definitivno ne"
    ]
  },
  {
    "id": "D2",
    "text": "Koji model korišćenja vam više odgovara?",
    "options": [
      "Kupovina kamere i mesečna pretplata za AI funkcionalnosti",
      "Mesečni paket koji uključuje uređaj i softver",
      "Jednokratna kupovina kompletnog sistema",
      "Nisam siguran/na"
    ]
  },
  {
    "id": "D3",
    "text": "Koliko biste mesečno bili spremni da izdvojite za softverske funkcionalnosti Excubie?",
    "options": [
      "Do 500 RSD",
      "500–1.000 RSD",
      "1.000–1.500 RSD",
      "1.500–2.500 RSD",
      "Više od 2.500 RSD",
      "Ne bih plaćao/la mesečnu pretplatu"
    ]
  },
  {
    "id": "D4",
    "text": "Koliko bi vam značio besplatan probni period pre donošenja odluke o kupovini?",
    "options": [
      "Uopšte mi ne bi značio",
      "Malo bi mi značio",
      "Značio bi mi",
      "Veoma bi mi značio"
    ]
  },
  {
    "id": "D5",
    "text": "Da li biste preporučili ovakvo rešenje drugim porodicama koje imaju slične potrebe?",
    "options": [
      "Da",
      "Možda",
      "Ne"
    ]
  }
];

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
