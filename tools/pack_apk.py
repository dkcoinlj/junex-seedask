# -*- coding: utf-8 -*-
"""把 dex 目录里的 classes.dex 塞进 aapt2 产出的 base.apk，生成 unsigned.apk"""
import zipfile, pathlib

src = pathlib.Path(r"E:\AI\junex-seedask\android")
base = src / "base.apk"
dex = src / "dex" / "classes.dex"
out = src / "unsigned.apk"

assert base.exists(), "base.apk 不存在，先跑 aapt2 link"
assert dex.exists(), "classes.dex 不存在，先跑 d8"

with zipfile.ZipFile(base) as zin, zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        if item.filename == "classes.dex":
            continue
        zout.writestr(item, zin.read(item.filename))
    zout.write(dex, "classes.dex")

print("unsigned.apk ok:", out.stat().st_size)
