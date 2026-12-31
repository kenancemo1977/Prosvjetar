# Prosvjetar

Aplikacija za prosvjetne radnike.

- [Otvori Prosvjetar 0.31](https://kenancemo1977.github.io/Prosvjetar/). Za iPhone i iPad u Safariju odaberite Dijeli → Dodaj na početni ekran.
- [Preuzmi Android 0.3](android/Prosvjetar_0.3.apk?raw=true). Ovo izdanje još ima zabranu snimanja ekrana i staru provjeru ažuriranja. Za nove funkcije do objave potpisanog APK-a možete koristiti web verziju.

Web i Android čuvaju podatke odvojeno. Za prijenos koristite sigurnosnu kopiju. Prije nadogradnje napravite sigurnosnu kopiju.

## Izdanje 0.31

Dodavanje škole podržava ručni unos uz prijedloge ili izbor po regiji i vrsti škole. Podjela se zasniva na nazivima u postojećem spisku koji ne obuhvata sve škole. Ako škole nema ili je pogrešno razvrstana, koristite ručni unos.

GitHub Pages koristi granu main i korijensku mapu. Početna adresa vodi na docs/. Web i Android imaju zasebne brojeve dostupne verzije u docs/version.json.

Za testove pokrenite `python3 -m http.server 8123 --bind 127.0.0.1` u korijenu projekta, zatim `python3 tests/schools.py` u drugom terminalu uz Python Playwright i WebKit.

[Izrada Android paketa](android/build/README.md)
