## Android 0.33

Pokrenuti iz korijena repozitorija uz baksmali i smali 2.5.2, Python 3 i patch.

```sh
mkdir -p build
baksmali d android/original/Prosvjetar_0.3.apk -o build/src
patch -d build/src -p1 < android/build/webview.patch
smali a --api 26 build/src -o build/classes.dex
python3 android/build/package.py
```

Za nadogradnju potpisati originalnim ključem pomoću Android apksigner alata. Provjeriti certifikat u odnosu na 0.3, instalaciju preko stare verzije, snimanje ekrana i mrežnu provjeru. Tek tada objaviti APK u mapi android i promijeniti androidVersion na 35 i apk na Prosvjetar_0.33.apk u docs/version.json.
