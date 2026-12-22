#!/usr/bin/env bash
# Usage : serie.sh NIVEAU HEROS BUILD COMPTE(a|b) PREFIXE PARTIES [suffixe] [options]
cd "$(dirname "$0")/../.."
D=docs/courbe-2026-12-22
n=$1; h=$2; b=$3; c=$4; p=$5; r=$6; s=${7:-}; shift 7 2>/dev/null
o=$D/series/d$n-$h-$b-$c-$p$s
TRACE_BUDGET=${TRACE_BUDGET:-0} npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/sim-traces.ts $r $n null $h none $p --climb $D/compte-$c.json --build $b --json $o.json "$@" > $o.txt 2>&1 || echo "ECHEC $o"
