#!/usr/bin/env python3
"""
Remove metadata from PNG files without touching the pixels: drops text / EXIF / XMP / provenance / timestamp
chunks (tEXt, iTXt, zTXt, eXIf, caBX, iDOT, tIME, …) and keeps only what is needed to decode and colour-manage
the image (IHDR, PLTE, tRNS, IDAT, IEND, iCCP, sRGB, gAMA, cHRM, cICP, sBIT, pHYs, bKGD).
usage: python3 tools/strip_metadata.py file.png [more.png ...]
"""
import struct
import sys
import zlib

KEEP = {b'IHDR', b'PLTE', b'tRNS', b'IDAT', b'IEND', b'iCCP', b'sRGB', b'gAMA', b'cHRM', b'cICP', b'sBIT', b'pHYs', b'bKGD'}


def strip(path):
    b = open(path, 'rb').read()
    assert b[:8] == b'\x89PNG\r\n\x1a\n', path
    out, i, dropped = [b[:8]], 8, []
    while i < len(b):
        n = struct.unpack('>I', b[i:i + 4])[0]
        t = b[i + 4:i + 8]
        chunk = b[i:i + 12 + n]
        assert zlib.crc32(t + b[i + 8:i + 8 + n]) & 0xffffffff == struct.unpack('>I', b[i + 8 + n:i + 12 + n])[0]
        if t in KEEP:
            out.append(chunk)
        else:
            dropped.append(t.decode('latin1'))
        i += 12 + n
    if dropped:
        open(path, 'wb').write(b''.join(out))
    return dropped


if __name__ == '__main__':
    for p in sys.argv[1:]:
        d = strip(p)
        if d:
            print(p, 'dropped', sorted(set(d)))
