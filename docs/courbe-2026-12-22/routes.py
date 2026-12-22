"""Compare la route au hasard et la route prudente sur les mêmes départs."""
import glob, json, os, math
here = os.path.dirname(os.path.abspath(__file__)); W = {}
for f in glob.glob(here + "/series/*.json"):
    b = os.path.basename(f)[:-5]; j = json.load(open(f, encoding="utf-8"))
    p = b.endswith("-prudent"); b = b.removesuffix("-prudent"); parts = b.split("-")
    if parts[4] not in ("courbe1", "courbe2", "courbe3"): continue
    for t in j["traces"]:
        W.setdefault((parts[0], parts[4], parts[1], t["runIndex"]), {})[p] = t
for lvl in ("d3", "d4", "d5"):
    for lot in ("courbe1", "courbe2", "courbe3", None):
        x = [(k, v) for k, v in W.items() if k[0] == lvl and (lot in (None, k[1])) and len(v) == 2]
        if not x: continue
        a = sum(v[False]["won"] for _, v in x); c = sum(v[True]["won"] for _, v in x)
        up = sum(v[True]["won"] and not v[False]["won"] for _, v in x); dn = sum(v[False]["won"] and not v[True]["won"] for _, v in x)
        n = up + dn; pv = min(1, 2 * sum(math.comb(n, i) for i in range(min(up, dn) + 1)) / 2 ** n) if n else 1
        h = " ".join(f"{z}:{sum(v[False]['won'] for k, v in x if k[2]==z)}->{sum(v[True]['won'] for k, v in x if k[2]==z)}" for z in ("scribe", "bibliothecaire", "griot", "fou"))
        print(lvl, lot or "TOTAL", f"hasard {a}/{len(x)} prudent {c}/{len(x)} (+{up} -{dn}, p={pv:.3f})", h)
