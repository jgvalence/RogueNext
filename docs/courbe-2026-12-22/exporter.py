"""Résume les traces en une ligne par partie. Usage : python exporter.py > parties.csv"""
import csv, glob, json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
w = csv.writer(sys.stdout, lineterminator="\n")
w.writerow("niveau heros voie compte lot route depart gagne etage_mort type_mort taille_groupe pv_entree_pct tours".split())
for f in sorted(glob.glob(here + "/series/*.json")):
    b = os.path.basename(f)[:-5]; route = "prudente" if b.endswith("-prudent") else "hasard"
    n, hero, build, acc, lot = b.removesuffix("-prudent").split("-")
    for t in json.load(open(f, encoding="utf-8"))["traces"]:
        c = t["combats"][-1]; lost = not t["won"]
        w.writerow([n, hero, build, acc, lot, route, t["runIndex"], int(t["won"]), c["floor"] if lost else "", c["kind"] if lost else "", c["size"] if lost else "", round(100 * c["startHp"] / c["maxHp"]) if lost else "", sum(x["turns"] for x in t["combats"])])
