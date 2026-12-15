/* Struktura ankete Excubia – 4 segmenta × 5 pitanja = 20 pitanja.
   Tekst pitanja i odgovora je preuzet doslovno iz zadatka. */
window.EXCUBIA_SURVEY = {
  segments: [
    {
      id: 'A',
      title: 'Vaša svakodnevica',
      milestone: 'Odlično! Završili ste prvu celinu. Prešli ste 25% ankete.',
      questions: [
        {
          id: 'A1',
          text: 'Da li trenutno brinete o starijoj osobi ili osobi kojoj je potrebna svakodnevna podrška?',
          options: [
            'Da',
            'Ne, ali bih mogao/la biti potencijalni korisnik ovakvog rešenja.'
          ]
        },
        {
          id: 'A2',
          text: 'U kom svojstvu brinete o toj osobi?',
          options: [
            'Član porodice',
            'Staratelj',
            'Profesionalni negovatelj',
            'Drugo',
            'Ne brinem trenutno, ali bih mogao/la biti potencijalni korisnik ovakvog rešenja.'
          ]
        },
        {
          id: 'A3',
          text: 'Koliko često osoba o kojoj brinete ostaje sama kod kuće?',
          options: [
            'Nikada',
            'Retko',
            'Nekoliko puta nedeljno',
            'Svakodnevno, kraći period',
            'Svakodnevno, duži period'
          ]
        },
        {
          id: 'A4',
          text: 'Koliko često ste zabrinuti za njenu bezbednost dok niste fizički prisutni?',
          options: ['Nikada', 'Retko', 'Ponekad', 'Često', 'Veoma često']
        },
        {
          id: 'A5',
          text: 'Kako trenutno proveravate da li je osoba kojoj je potrebna podrška dobro dok je sama?',
          options: [
            'Telefonskim pozivima',
            'Putem drugih članova porodice ili negovatelja',
            'Kamerama za video-nadzor',
            'Alarmnim uređajima ili SOS tasterima',
            'Nemam poseban način provere',
            'Drugo'
          ]
        }
      ]
    },
    {
      id: 'B',
      title: 'Izazovi i brige',
      milestone: 'Već ste na pola! Hvala što izdvajate vreme.',
      questions: [
        {
          id: 'B1',
          text: 'Koja situacija vam predstavlja najveću brigu dok je osoba sama?',
          options: [
            'Pad ili gubitak ravnoteže',
            'Nemogućnost da samostalno ustane ili se kreće',
            'Potreba za pomoći koju ne može jasno da izrazi',
            'Neuobičajeno dugo mirovanje',
            'Drugo'
          ]
        },
        {
          id: 'B2',
          text: 'Da li ste nekada bili u situaciji da niste na vreme saznali da je osobi potrebna pomoć?',
          options: ['Da, više puta', 'Da, jednom', 'Ne', 'Nisam siguran/na']
        },
        {
          id: 'B3',
          text: 'Koliko vam je teško da procenite da li je osobi potrebna pomoć kada niste u istoj prostoriji?',
          options: [
            'Uopšte nije teško',
            'Malo teško',
            'Umereno teško',
            'Veoma teško',
            'Izuzetno teško'
          ]
        },
        {
          id: 'B4',
          text: 'Koliko vam vremena svakodnevno oduzima proveravanje stanja osobe o kojoj brinete?',
          options: [
            'Manje od 15 minuta',
            '15–30 minuta',
            '30–60 minuta',
            'Više od sat vremena',
            'Ne obavljam redovne provere'
          ]
        },
        {
          id: 'B5',
          text: 'Šta bi vam najviše olakšalo svakodnevnu brigu o toj osobi?',
          options: [
            'Automatska obaveštenja o neuobičajenim događajima',
            'Informacije o pokretima i aktivnostima',
            'Mogućnost prepoznavanja poziva za pomoć',
            'Pregled istorije događaja',
            'Nešto drugo'
          ]
        }
      ]
    },
    {
      id: 'C',
      title: 'Predstavljanje Excubie',
      milestone: 'Još malo! Prešli ste 75% ankete.',
      intro: {
        title: 'Šta je Excubia?',
        paragraphs: [
          'Excubia je pametni sistem za kućni nadzor koji pomoću kamere i veštačke inteligencije prepoznaje pokrete, položaj tela, dogovorene gestove i, uz saglasnost, zvučne signale. Kada prepozna unapred definisanu situaciju, šalje obaveštenje članovima porodice putem mobilne aplikacije.',
          'Sistem omogućava podešavanje upozorenja, kontrolu pristupa podacima i privremeno pauziranje nadzora.'
        ]
      },
      questions: [
        {
          id: 'C1',
          text: 'Koliko vam se čini korisnim ovakav sistem za praćenje osobe kojoj je potrebna podrška?',
          options: [
            'Uopšte nije koristan',
            'Malo koristan',
            'Umereno koristan',
            'Veoma koristan',
            'Izuzetno koristan'
          ]
        },
        {
          id: 'C2',
          text: 'Koja funkcionalnost Excubie bi vam bila najkorisnija?',
          options: [
            'Prepoznavanje pada i neuobičajenog mirovanja',
            'Praćenje položaja tela i pokreta',
            'Prepoznavanje dogovorenih gestova za traženje pomoći',
            'Prepoznavanje dozivanja i zvučnih signala',
            'Obaveštavanje porodice putem mobilne aplikacije'
          ]
        },
        {
          id: 'C3',
          text: 'Da li biste prihvatili kameru sa AI analizom u prostoriji u kojoj boravi osoba kojoj je potrebna podrška?',
          options: ['Da', 'Da, uz određene uslove', 'Nisam siguran/na', 'Ne']
        },
        {
          id: 'C4',
          text: 'Šta bi vam najviše ulivalo poverenje u ovakav sistem?',
          options: [
            'Jasna saglasnost osobe koja se prati',
            'Mogućnost isključivanja zvuka i pauziranja nadzora',
            'Kontrola nad tim ko može pristupiti podacima',
            'Bezbedno čuvanje i obrada podataka',
            'Jasna pravila privatnosti i transparentan rad sistema'
          ]
        },
        {
          id: 'C5',
          text: 'Koliko vam je važna mogućnost da osoba sama kontroliše kada je nadzor aktivan?',
          options: [
            'Uopšte nije važna',
            'Malo važna',
            'Umereno važna',
            'Veoma važna',
            'Izuzetno važna'
          ]
        }
      ]
    },
    {
      id: 'D',
      title: 'Vrednost i cena',
      milestone: 'Uspešno ste završili anketu. Hvala što pomažete u razvoju Excubie!',
      questions: [
        {
          id: 'D1',
          text: 'Da li biste razmotrili korišćenje Excubie za osobu o kojoj brinete?',
          options: [
            'Da, definitivno',
            'Verovatno da',
            'Nisam siguran/na',
            'Verovatno ne',
            'Definitivno ne'
          ]
        },
        {
          id: 'D2',
          text: 'Koji model korišćenja vam više odgovara?',
          options: [
            'Kupovina kamere i mesečna pretplata za AI funkcionalnosti',
            'Mesečni paket koji uključuje uređaj i softver',
            'Jednokratna kupovina kompletnog sistema',
            'Nisam siguran/na'
          ]
        },
        {
          id: 'D3',
          text: 'Koliko biste mesečno bili spremni da izdvojite za softverske funkcionalnosti Excubie?',
          options: [
            'Do 500 RSD',
            '500–1.000 RSD',
            '1.000–1.500 RSD',
            '1.500–2.500 RSD',
            'Više od 2.500 RSD',
            'Ne bih plaćao/la mesečnu pretplatu'
          ]
        },
        {
          id: 'D4',
          text: 'Koliko bi vam značio besplatan probni period pre donošenja odluke o kupovini?',
          options: [
            'Uopšte mi ne bi značio',
            'Malo bi mi značio',
            'Značio bi mi',
            'Veoma bi mi značio'
          ]
        },
        {
          id: 'D5',
          text: 'Da li biste preporučili ovakvo rešenje drugim porodicama koje imaju slične potrebe?',
          options: ['Da', 'Možda', 'Ne']
        }
      ]
    }
  ]
};
