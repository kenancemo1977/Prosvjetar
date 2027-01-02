"""Repackage the known Prosvjetar 0.34 wrapper with public web assets.
Requires the original APK; signing is deliberately separate and local.
"""
import argparse
from pathlib import Path
import struct
import zipfile

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("base", type=Path)
    ap.add_argument("docs", type=Path)
    ap.add_argument("output", type=Path)
    args = ap.parse_args()
    with zipfile.ZipFile(args.base) as src, zipfile.ZipFile(args.output, "w") as dst:
        manifest = src.read("AndroidManifest.xml")
        assert len(manifest) == 4396 and struct.unpack_from("<I", manifest, 2444)[0] == 36, "Unexpected base Android manifest"
        old, new = "0.34".encode("utf-16le"), "0.36".encode("utf-16le")
        assert manifest.count(old) == 1 and manifest.find(old) == 718
        manifest = bytearray(manifest.replace(old, new))
        struct.pack_into("<I", manifest, 2444, 38)
        assets = {"assets/" + p.relative_to(args.docs).as_posix(): p
                  for p in args.docs.rglob("*") if p.is_file() and not p.name.startswith(".")}
        for e in src.infolist():
            if e.filename.startswith("META-INF/"):
                continue
            if e.filename == "AndroidManifest.xml":
                dst.writestr(e, manifest)
            elif e.filename in assets:
                dst.writestr(e, assets.pop(e.filename).read_bytes())
            else:
                dst.writestr(e, src.read(e))
        for name, p in sorted(assets.items()):
            dst.writestr(name, p.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
if __name__ == "__main__":
    main()
