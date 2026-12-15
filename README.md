# Excubia – interaktivna anketa

Anonimna web anketa (20 pitanja, 4 segmenta) za istraživanje tržišta poslovne ideje **Excubia** – predmet Agilno IT poslovanje.

## Tehnologije

| Deo | Rešenje | Zašto |
|---|---|---|
| Anketa (frontend) | Čist HTML + CSS + JavaScript, bez build koraka | Radi svuda, nema zavisnosti, lako se hostuje |
| Hosting | GitHub Pages | Besplatan javni HTTPS link |
| Čuvanje odgovora | Google Apps Script web app → Google Sheet | Centralno, besplatno, pouzdano; izvoz u CSV/XLSX ugrađen |
| QR kod | `qrcode` (npm), PNG 2048 px + SVG | Kvalitet za štampu |

## Struktura

```
index.html              anketa
qr.html                 stranica za preuzimanje QR koda (PNG/SVG, štampa)
admin.html              skriveni pregled rezultata (traži tajni ključ)
assets/
  config.js             ENDPOINT_URL (Apps Script) i PUBLIC_URL (javni link)
  questions.js          svih 20 pitanja i motivacione poruke
  app.js                navigacija, napredak, čuvanje nacrta, slanje
  admin.js              statistika + izvoz CSV / Excel
  styles.css            vizuelni identitet (po uzoru na Google Forms referencu)
apps-script/
  Code.gs               backend – nalepiti u Apps Script editor (generisan)
  Code.template.gs      šablon backend-a
  appsscript.json       manifest (vremenska zona Europe/Belgrade)
qr/                     generisani QR kodovi
tools/                  skripte: build:gs, qr
```

## Kako se čuvaju odgovori

- Svako popunjavanje dobija nasumični ID (UUID) kada ispitanik otvori anketu. Ime, e-mail, telefon i IP adresa se ne prikupljaju.
- Dok ispitanik popunjava, nacrt se čuva **samo u njegovom pregledaču**. Zato povratak na prethodna pitanja i osvežavanje stranice ne brišu odgovore.
- Klikom na „Pošalji odgovore" ceo zapis odlazi na Apps Script. Server proverava da li je svaki odgovor jedna od dozvoljenih opcija i upisuje **jedan red** u list `Odgovori`. Red sadrži datum i vreme slanja, ID, trajanje popunjavanja i 20 odgovora.
- **Zaštita od duplog slanja:** server, uz zaključavanje (`LockService`), proverava da li ID već postoji i isti ID nikada ne upisuje dva puta. Pregledač pamti da je anketa poslata i pri sledećem otvaranju prikazuje „Već ste popunili ovu anketu".

## Pristup rezultatima (administrator)

1. **Google Sheet:** vidi ga samo vlasnik naloga. Izvoz ide preko *File → Download → .xlsx / .csv*.
2. **`admin.html`:** stranica koja nije povezana sa ankete. Otvara se na `…/excubia-anketa/admin.html` i traži tajni `ADMIN_KEY`. Prikazuje statistiku po pitanjima, a nudi i dugmad **Preuzmi za Excel** (CSV sa `;`, odgovara srpskom Excel-u) i **Preuzmi CSV** (sa `,`).

## Objavljivanje – koraci

### 1. Backend (Google Sheets + Apps Script) – oko 5 minuta

1. Na <https://sheets.new> napravite novu tabelu, na primer „Excubia – odgovori".
2. U tabeli otvorite **Extensions → Apps Script**.
3. Obrišite postojeći kod i nalepite ceo sadržaj fajla `apps-script/Code.gs`, pa sačuvajte (Ctrl+S).
4. U padajućem meniju izaberite funkciju **`setup`** i kliknite **Run**. Odobrite tražene dozvole (*Advanced → Go to … (unsafe)* je uobičajeno za sopstvene skripte).
   Zatim u **Execution log** prepišite vrednost `ADMIN_KEY`.
5. Kliknite **Deploy → New deployment**, izaberite tip **Web app** i podesite:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
6. Kliknite **Deploy** i kopirajte **Web app URL** (završava se sa `/exec`).
7. Taj URL upišite u `assets/config.js` kao `ENDPOINT_URL`.

> Kada kasnije menjate `Code.gs`: **Deploy → Manage deployments → ✏️ → Version: New version**. Tako URL ostaje isti.

### 2. Frontend (GitHub Pages)

```bash
git init && git add . && git commit -m "Excubia anketa"
gh repo create excubia-anketa --public --source . --push
gh api repos/<korisnik>/excubia-anketa/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```

Anketa je dostupna na `https://<korisnik>.github.io/excubia-anketa/` (prvi put posle 1–2 minuta).

### 3. QR kod

Javni URL je u `assets/config.js` (`PUBLIC_URL`). Ako se URL promeni:

```bash
npm install
npm run qr
```

Zatim commit-ujte i push-ujte folder `qr/`. Stranica za preuzimanje QR koda je `…/excubia-anketa/qr.html`.

### 4. Provera posle objavljivanja

- Skenirajte QR kod telefonom i popunite anketu do kraja.
- U Google Sheet-u treba da se pojavi novi red.
- Na `admin.html` treba da se vidi isti odgovor.
- Pre pravog prikupljanja podataka obrišite probne redove iz Sheet-a (red 1 sa zaglavljem ostaje).

## Lokalni pregled

```bash
npm run serve      # http://localhost:8080
```

Bez podešenog `ENDPOINT_URL`, anketa radi, ali slanje prikazuje poruku da server nije povezan.

## Izmena pitanja

Pitanja se menjaju u `assets/questions.js`. Posle toga pokrenite `npm run build:gs`, ponovo nalepite `apps-script/Code.gs` i napravite novu verziju deploy-a, jer server proverava dozvoljene odgovore.
