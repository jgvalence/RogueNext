"""Compare des variantes jouées sur les mêmes départs (marches D3-D4-D5 et contrôle Armure).
Usage : PYTHONUTF8=1 python marches.py DOSSIER   (DOSSIER = sorties JSON des séries m34-*, m45-*, arm*)"""
import glob, json, math, os, sys
from collections import Counter
D = sys.argv[1]; H = ("scribe", "bibliothecaire", "griot", "fou")
def load(name):
    p = os.path.join(D, name + ".json")
    return json.load(open(p, encoding="utf-8"))["traces"] if os.path.exists(p) else []
avg = lambda x: sum(x) / len(x) if x else float("nan")
def signe(a, b):
    up = sum(y["won"] and not x["won"] for x, y in zip(a, b)); dn = sum(x["won"] and not y["won"] for x, y in zip(a, b)); n = up + dn
    p = min(1, 2 * sum(math.comb(n, i) for i in range(min(up, dn) + 1)) / 2 ** n) if n else 1
    return up, dn, p
def row(*c): print("| " + " | ".join(map(str, c)) + " |")
def usure(ts, floors=(1, 2, 3)):
    return avg([c["startHp"] - c["endHp"] for t in ts for c in t["combats"] if c["kind"] == "ordinary" and c["floor"] in floors])
def finale(ts):
    f = [t["combats"][-1] for t in ts if t["combats"][-1]["kind"] == "boss" and t["combats"][-1]["floor"] == 3]
    return f"{sum(c['won'] for c in f)}/{len(f)}"
for m, titre in (("m34", "D3 -> D4"), ("m45", "D4 -> D5")):
    print(f"\n## {titre}, compte figé\n"); row("Variante", "Victoires", *H, "gains/pertes vs bas", "p", "finales", "PV perdus/combat ord."); row(*["---"] * 10)
    base = [t for h in H for t in load(f"{m}-bas-{h}")]
    for v in ("bas", "hp", "degats", "groupes", "finale", "eco", "sauf-eco", "tout", "haut"):
        per = [load(f"{m}-{v}-{h}") for h in H]; ts = [t for x in per for t in x]
        if len(ts) != len(base) or not ts: row(v, "incomplet"); continue
        up, dn, p = signe(base, ts)
        row(v, f"{sum(t['won'] for t in ts)}/{len(ts)}", *(sum(t["won"] for t in x) for x in per), f"+{up} -{dn}", f"{p:.3f}", finale(ts), f"{usure(ts):.1f}")
B = ("draw", "archive", "armor")
for lv in (3, 5):
    print(f"\n## Armure, Bibliothécaire D{lv}\n"); row("Voie", "Victoires", "lots A/B", "vs Armure", "p", "finales", "PV perdus ét. 1/2/3", "tours/victoire", "tours/combat ord."); row(*["---"] * 9)
    ref = [t for p in ("armA", "armB") for t in load(f"arm{lv}-armor-{p}")]
    for b in B:
        for x in ("", "-sans"):
            lots = [load(f"arm{lv}-{b}{x}-{p}") for p in ("armA", "armB")]; ts = lots[0] + lots[1]
            if len(ts) != len(ref) or not ts: row(b + x, "incomplet"); continue
            up, dn, p = signe(ref, ts)
            row(b + x, f"{sum(t['won'] for t in ts)}/{len(ts)}", "/".join(str(sum(t["won"] for t in l)) for l in lots), f"+{up} -{dn}", f"{p:.3f}", finale(ts), "/".join(f"{usure(ts, (f,)):.1f}" for f in (1, 2, 3)), f"{avg([sum(c['turns'] for c in t['combats']) for t in ts if t['won']]):.0f}", f"{avg([c['turns'] for t in ts for c in t['combats'] if c['kind'] == 'ordinary']):.2f}")
    print("\nReliques les plus présentes en fin de partie, Armure sans cartes offensives :")
    ts = [t for p in ("armA", "armB") for t in load(f"arm{lv}-armor-sans-{p}")]
    print(", ".join(f"{k} {n}" for k, n in Counter(r for t in ts for r in t["finalRelicIds"]).most_common(20)))
print("\n## Dégâts inévitables au tour 1, D5 (recherche activée, états entièrement explorés)\n"); row("Héros", "combats explorés / total", "perte annoncée", "minimum trouvé", "perte réelle T1", "combats inévitables"); row(*["---"] * 6)
for h in H:
    a = [c for t in load(f"inev-{h}") for c in t["combats"] if c["kind"] == "ordinary"]; x = [c for c in a if c["opening"].get("searchComplete")]
    if x: row(h, f"{len(x)}/{len(a)}", f"{avg([c['opening']['announcedHpLoss'] for c in x]):.1f}", f"{avg([c['opening']['minUnavoidable'] for c in x]):.1f}", f"{avg([(c['hpLossPerTurn'] or [0])[0] for c in x]):.1f}", sum(c["opening"]["minUnavoidable"] > 0 for c in x))
