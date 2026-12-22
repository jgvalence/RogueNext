"""Lit les séries de sim-traces.ts et imprime la courbe et les morts, avec dénominateurs.
Usage : PYTHONUTF8=1 python docs/courbe-2026-12-22/analyse.py [motif ...]   (défaut : courbe)"""
import glob, json, os, sys
from collections import Counter, defaultdict
here = os.path.dirname(os.path.abspath(__file__))
pats = sys.argv[1:] or ["courbe"]
rows = []
for f in sorted(glob.glob(here + "/series/*.json")):
    b = os.path.basename(f)
    if not any(p in b for p in pats): continue
    j = json.load(open(f, encoding="utf-8"))
    for t in j["traces"]:
        t["n"], t["hero"], t["f"] = j["config"]["difficulty"], j["config"]["character"], b
        rows.append(t)
heroes = ["scribe", "bibliothecaire", "griot", "fou"]
def tab(h, rs):
    print("| " + " | ".join(h) + " |\n|" + "---|" * len(h))
    for r in rs: print("| " + " | ".join(str(x) for x in r) + " |")
    print()
avg = lambda x: sum(x) / len(x) if x else float("nan")
def end(t):
    if t["won"]: return "win"
    c = t["combats"][-1]
    if c["kind"] == "boss": return "finale" if c["floor"] == 3 else "boss"
    return c["kind"]
levels = sorted({t["n"] for t in rows})
print("## Courbe\n")
out = []
for n in levels:
    rates = []
    for h in heroes:
        r = [t for t in rows if t["n"] == n and t["hero"] == h]
        if not r: continue
        w = sum(t["won"] for t in r); rates.append(w / len(r)); e = Counter(map(end, r))
        fl = Counter(t["combats"][-1]["floor"] for t in r if not t["won"])
        fin = w + e["finale"]
        out.append([f"D{n}", h, f"{w}/{len(r)}", "/".join(str(fl[i]) for i in (1, 2, 3)), e["ordinary"], e["elite"], e["preboss"], e["boss"], f"{w}/{fin}", f"{avg([sum(c['turns'] for c in t['combats']) for t in r]):.0f}"])
    out.append([f"**D{n}**", "**moyenne**", f"**{100*avg(rates):.0f} %**", "", "", "", "", "", "", ""])
tab(["Niveau", "Héros", "Victoires", "Morts ét. 1/2/3", "ordinaires", "élite", "pré-boss", "boss ét. 1-2", "finales gagnées", "tours"], out)
print("## Combats ordinaires par étage et taille\n")
out = []
for n in levels:
    for fl in (1, 2, 3):
        for s in (1, 2, 3, 4):
            c = [c for t in rows if t["n"] == n for c in t["combats"] if c["kind"] == "ordinary" and c["floor"] == fl and c["size"] == s]
            if not c: continue
            d = sum(not x["won"] for x in c)
            out.append([f"D{n}", fl, s, len(c), d, f"{100*d/len(c):.1f} %", f"{100*avg([(x['startHp']-x['endHp'])/x['maxHp'] for x in c]):.0f} %", f"{avg([x['opening']['announcedTotal'] for x in c]):.0f}", f"{avg([x['hpLossPerTurn'][0] if x['hpLossPerTurn'] else 0 for x in c]):.1f}", f"{avg([x['turns'] for x in c]):.1f}", f"{avg([x['enemyTotalMaxHp'] for x in c]):.0f}"])
tab(["Niv.", "Étage", "Taille", "Combats", "Morts", "%", "perte PV", "annonce T1", "perte T1", "tours", "PV ennemis"], out)
print("## Biome des morts ordinaires, D4-D5 (morts/combats ordinaires)\n")
for lo in ([5], [4]):
    b = defaultdict(lambda: [0, 0, 0.0])
    for t in rows:
        if t["n"] in lo:
            for c in t["combats"]:
                if c["kind"] in ("ordinary",):
                    x = b[(c["floor"], c["biome"])]; x[1] += 1; x[0] += not c["won"]; x[2] += (c["startHp"] - c["endHp"]) / c["maxHp"]
    tab([f"D{lo[0]} étage", "biome", "morts", "combats", "%", "perte PV"], [[k[0], k[1], v[0], v[1], f"{100*v[0]/v[1]:.1f}", f"{100*v[2]/v[1]:.0f} %"] for k, v in sorted(b.items(), key=lambda z: -z[1][0] / z[1][1]) if v[0]])
print("## Ennemis des combats ordinaires perdus en D5 : présence dans morts / combats\n")
p, d = Counter(), Counter(); loss = defaultdict(list)
for t in rows:
    if t["n"] == 5:
        for c in t["combats"]:
            if c["kind"] == "ordinary":
                for e in set(c["enemyIds"]):
                    p[e] += 1; d[e] += not c["won"]; loss[e].append((c["startHp"] - c["endHp"]) / c["maxHp"])
tab(["ennemi", "morts", "combats", "%", "perte PV"], [[e, d[e], p[e], f"{100*d[e]/p[e]:.1f}", f"{100*avg(loss[e]):.0f} %"] for e in sorted(p, key=lambda e: -d[e] / p[e])[:22] if p[e] >= 8])
print("## PV à l'entrée du combat mortel et dynamique, D4-D5\n")
for n in [x for x in levels if x >= 4]:
    c = [t["combats"][-1] for t in rows if t["n"] == n and end(t) == "ordinary"]
    if c:
        r = [x["startHp"] / x["maxHp"] for x in c]
        print(f"D{n}: {len(c)} morts ordinaires; PV d'entrée {100*avg(r):.0f} % ; ≥80 % : {sum(x>=.8 for x in r)} ; <50 % : {sum(x<.5 for x in r)} ; tours {avg([x['turns'] for x in c]):.1f} ; morts au tour ≤2 : {sum(x['turns']<=2 for x in c)}")
