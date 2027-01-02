"""Transfer a signed APK by copying matching ZIP entry data from the old APK.
No signing secrets are required or included. Verify SHA-256 before/after.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import struct
import zipfile

def sha(b): return hashlib.sha256(b).hexdigest()
def data_range(blob, info):
    start = info.header_offset + 30 + sum(struct.unpack_from("<HH", blob, info.header_offset + 26))
    return start, start + info.compress_size

def create(base, target, output):
    old, new = base.read_bytes(), target.read_bytes()
    ranges = []
    with zipfile.ZipFile(io.BytesIO(old)) as a, zipfile.ZipFile(io.BytesIO(new)) as b:
        for info in b.infolist():
            if info.filename not in a.namelist() or not info.compress_size: continue
            start, end = data_range(new, info)
            offset, stop = data_range(old, a.getinfo(info.filename))
            if new[start:end] == old[offset:stop]:
                ranges.append((start, end, offset))
    ops, literal, pos = [], bytearray(), 0
    for start, end, offset in sorted(ranges):
        if pos < start:
            ops.append(["literal", len(literal), start - pos])
            literal.extend(new[pos:start])
        ops.append(["copy", offset, end-start])
        pos = end
    if pos < len(new):
        ops.append(["literal", len(literal), len(new)-pos])
        literal.extend(new[pos:])
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", json.dumps({"base":sha(old),"target":sha(new),"ops":ops}))
        z.writestr("literal.bin", literal)

def apply(base, patch, output):
    old = base.read_bytes()
    with zipfile.ZipFile(patch) as z:
        manifest = json.loads(z.read("manifest.json"))
        literal = z.read("literal.bin")
    if sha(old) != manifest["base"]: raise ValueError("Base APK SHA-256 mismatch")
    result = bytearray()
    for kind, offset, size in manifest["ops"]:
        source = {"copy":old, "literal":literal}[kind]
        if min(offset, size) < 0 or offset + size > len(source): raise ValueError("Bad delta range")
        result.extend(source[offset:offset+size])
    if sha(result) != manifest["target"]: raise ValueError("Target APK SHA-256 mismatch")
    output.write_bytes(result)

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode", choices=("create","apply"))
    p.add_argument("base", type=Path)
    p.add_argument("second", type=Path)
    p.add_argument("output", type=Path)
    args = p.parse_args()
    (create if args.mode == "create" else apply)(args.base, args.second, args.output)
