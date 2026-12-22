#!/usr/bin/env bash
# Séries de la passe de nuit (BAL-05, REJ-03, REL-01). Lancées l'une après l'autre (CPU partagé).
# Usage : bash docs/passe-nuit-2026-12-22/outils/lancer-series.sh
cd "$(dirname "$0")/../../.."
D=docs/passe-nuit-2026-12-22
SIM=$D/outils/sim-traces.ts
run() { # nom diff héros méta build [options...]
  local name=$1 diff=$2 hero=$3 meta=$4 build=$5; shift 5
  echo "=== $(date +%H:%M:%S) $name" >> $D/stats-sim-journal.txt
  npx tsx --no-cache $SIM 60 $diff null $hero $meta nuit2212 --build $build --json $D/stats-sim-$name.json "$@" > $D/stats-sim-$name.txt 2>&1
  echo "    fin $(date +%H:%M:%S) code $?" >> $D/stats-sim-journal.txt
}
run d2-scribe-ink        2 scribe         strong ink
run d2-bibliothecaire-draw 2 bibliothecaire strong draw
run d2-griot-rhythm      2 griot          strong rhythm
run d2-fou-debt          2 fou            strong debt
run d5-scribe-ink        5 scribe         strong ink
run d5-bibliothecaire-armor 5 bibliothecaire strong armor
run d5-bibliothecaire-draw 5 bibliothecaire strong draw
run d5-griot-rhythm      5 griot          strong rhythm
run d5-fou-debt          5 fou            strong debt
run d5-scribe-ink-sansmeta-collection 5 scribe none ink --full-collection
run d5-fou-debt-sansmeta-collection   5 fou    none debt --full-collection
echo "TERMINÉ $(date +%H:%M:%S)" >> $D/stats-sim-journal.txt
