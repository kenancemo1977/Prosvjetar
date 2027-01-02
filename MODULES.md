# Prosvjetar 0.35 – novi moduli (web)
  
Dodatak postojećem web izdanju. Android APK nije obnovljen i ostaje 0.34. Podaci se čuvaju u postojećoj bazi po školi, predmetu i godini, uključujući sigurnosne kopije i priloge. Prije nadogradnje izvezite sigurnosnu kopiju. 

## Saradnja sa roditeljima
Roditeljski, Informativni, Konsultacije: odvojeni kalendari, vrijeme, trajanje, status, dnevni red, zaključci, uvoz i kreiranje fajlova, arhiva i izvoz poziva u .ics. U Teamsu zakažite sastanak, kopirajte njegovu HTTPS poveznicu i sačuvajte je uz zapis. Teams autentikacija, pozivi i kalendar ostaju u Teamsu; nema automatske Microsoft Graph sinhronizacije.

## Školske kamere
Online kamere: veza do službene stranice odabrane škole i pretraga javnih prijenosa školskih događaja, te evidencija javnih službenih poveznica koje korisnik potvrdi. Ne pretražuju se nadzorne kamere i ne provjerava se dostupnost privatnih streamova. Interne kamere: prikaz stanja i uputa za buduću integraciju s portalom ovlaštenog administratora. Bez pristupnih podataka, snimanja i pristupa mrežnim kamerama. 

## Izvještaji
Predlošci prvog i drugog polugodišta slijede strukturu dostavljenog obrasca (24 uređive rubrike). Dodatni predlošci za pedagoga, upravu, ministarstvo i odjeljensko vijeće, uvoz, arhiva, pretraga javnih službenih obrazaca i izvoz stvarnog A4 PDF-a. Datumi su početne vrijednosti; nastavnik ih prilagođava kantonu i kalendaru.

Pretraga prikuplja zapise iz svih modula odabrane škole i godine (po želji odabrani predmet ili sve škole), relevantne zajedničke zapise, dnevnik, raspored, fond časova, normu, pomjerene časove, odsustva, udžbenike i reference. Ne uključuje koš, nedatirane zapise o aktivnostima, imenik ni ključeve. Raspored/fond bez datuma označava se kao plan. Sadržaj povjerljivih evidencija se ne izlaže u upitu; nastavnik ima mogućnost odabira zbirnih podataka. Uvoz izvora iz priloga ograničen je na podržane tekstualne formate, 8 MB i 15.000 znakova po prilogu; skenirani dokument bez tekstualnog sloja treba prethodno OCR. Korisnik vidi upozorenja o nepročitanim prilozima. Lokalni nacrt ne tvrdi da je aktivnost realizirana ako taj podatak nije unesen; nepoznate količine ostaju prazne.

AI: izaberite evidencije, pregledajte i anonimizirajte tačan upit, unesite HTTPS Chat Completions servis (uz CORS podršku u web pregledniku), model i po potrebi ključ. Ključ ostaje samo u memoriji tokom zahtjeva i nije uključen u sigurnosnu kopiju. Potvrdite obradu. AI rezultat se provjerava kao strukturirani JSON prije primjene; nastavnik mora provjeriti svaku činjenicu. Ako servis nije dostupan, lokalni nacrt, ručno uređivanje i PDF rade bez AI. Za redovnu produkcijsku upotrebu preporučuje se školski odobreni server s autentikacijom, pristupnim kontrolama i ključem pohranjenim na serveru.

## Provjere
`node --check docs/modules.js`, `node --check docs/bundle.js`, `node tests/modules-unit.cjs`.
Za preglednik uz instaliran Playwright Chromium i Python: poslužite repozitorij na portu 8123 i pokrenite `python3 tests/modules.py`.
