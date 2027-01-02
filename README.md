# Prosvjetar

Aplikacija za prosvjetne radnike.

- [Otvori Prosvjetar 0.36](https://kenancemo1977.github.io/Prosvjetar/). Za iPhone i iPad u Safariju odaberite Dijeli → Dodaj na početni ekran.
- [Preuzmi Prosvjetar za Android](https://github.com/kenancemo1977/Prosvjetar/raw/main/android/Prosvjetar.apk) · verzija 0.36

Web i Android čuvaju podatke odvojeno. Za prijenos koristite sigurnosnu kopiju. Prije nadogradnje napravite sigurnosnu kopiju.

## Izdanje 0.36

Isti moduli dostupni su na Androidu i web/iOS (PWA). Zadržan je postojeći Android paket i certifikat. Aplikacija zadržava svijetli izgled i pri sistemskom tamnom načinu; provjera nadogradnje odvojena je za web i Android.

## Izdanje 0.35 (web)

Dodani su moduli Saradnja sa roditeljima, Školske kamere i Izvještaji. [Upute za nove module i AI](MODULES.md). U tom izdanju Android je još bio na 0.34.

## Izdanje 0.33

Dodavanje škole podržava ručni unos uz prijedloge ili izbor po regiji i vrsti škole. Podjela se zasniva na nazivima u postojećem spisku koji ne obuhvata sve škole. Ako škole nema ili je pogrešno razvrstana, koristite ručni unos.

GitHub Pages koristi granu main i korijensku mapu. Početna adresa vodi na docs/. Web i Android imaju zasebne brojeve dostupne verzije u docs/version.json.

Za testove pokrenite `python3 -m http.server 8123 --bind 127.0.0.1` u korijenu projekta, zatim `python3 tests/schools.py` u drugom terminalu uz Python Playwright i WebKit.

[Izrada Android paketa](android/build/README.md)
