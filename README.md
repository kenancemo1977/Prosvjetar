# Prosvjetar

Aplikacija za prosvjetne radnike.

- [Otvori Prosvjetar 0.33](https://kenancemo1977.github.io/Prosvjetar/). Za iPhone i iPad u Safariju odaberite Dijeli → Dodaj na početni ekran.
- [Preuzmi Prosvjetar za Android 0.34](android/Prosvjetar_0.3.apk?raw=true). Naziv datoteke ostaje isti zbog postojećeg linka. Instalira se preko Prosv TEST 0.33 i odvojeno od [originalnog Prosvjetara 0.3](android/original/Prosvjetar_0.3.apk?raw=true). Sačuvajte staru aplikaciju dok ne provjerite prijenos podataka.

Web i Android čuvaju podatke odvojeno. Za prijenos koristite sigurnosnu kopiju. Prije nadogradnje napravite sigurnosnu kopiju.

## Izdanje 0.33

Dodavanje škole podržava ručni unos uz prijedloge ili izbor po regiji i vrsti škole. Podjela se zasniva na nazivima u postojećem spisku koji ne obuhvata sve škole. Ako škole nema ili je pogrešno razvrstana, koristite ručni unos.

GitHub Pages koristi granu main i korijensku mapu. Početna adresa vodi na docs/. Web i Android imaju zasebne brojeve dostupne verzije u docs/version.json.

Za testove pokrenite `python3 -m http.server 8123 --bind 127.0.0.1` u korijenu projekta, zatim `python3 tests/schools.py` u drugom terminalu uz Python Playwright i WebKit.

[Izrada Android paketa](android/build/README.md)
