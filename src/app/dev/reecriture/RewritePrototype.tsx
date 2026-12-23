"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { nanoid } from "nanoid";
import RunPage from "@/app/game/[runId]/page";
import { RogueButton } from "@/components/ui/rogue";
import {
  allCardDefinitions,
  allyDefinitions,
  buildCardDefsMap,
  enemyDefinitions,
  relicDefinitions,
} from "@/game/data";
import { getCharacterById } from "@/game/data/characters";
import { histoireDefinitions } from "@/game/data/histoires";
import { computeMetaBonuses } from "@/game/engine/meta";
import { createRNG } from "@/game/engine/rng";
import { createNewRun, drawRandomBiomeChoices } from "@/game/engine/run";
import type { RunState } from "@/game/schemas/run-state";
import { gameKeys } from "@/lib/query/game-keys";

const STORAGE_KEY = "rewrite-prototype-run";
const BIOMES = [
  "LIBRARY",
  "VIKING",
  "GREEK",
  "EGYPTIAN",
  "LOVECRAFTIAN",
  "AZTEC",
  "CELTIC",
  "RUSSIAN",
  "AFRICAN",
];

function createPrototypeRun(): RunState {
  const seed = `rewrite-${nanoid()}`;
  const cards = buildCardDefsMap();
  const stories = histoireDefinitions.map((story) => story.id);
  const three = Object.fromEntries(BIOMES.map((biome) => [biome, 3]));
  return createNewRun(
    nanoid(),
    seed,
    getCharacterById("scribe").starterDeckIds.flatMap(
      (id) => cards.get(id) ?? []
    ),
    createRNG(seed),
    computeMetaBonuses(stories),
    stories,
    {
      enteredBiomes: three,
      biomeRunsCompleted: three,
      eliteKillsByBiome: three,
      bossKillsByBiome: three,
      byCharacter: {},
    },
    allCardDefinitions,
    [],
    [0, 1, 2],
    2,
    drawRandomBiomeChoices(createRNG(`${seed}-opening-biome`)),
    {},
    {},
    relicDefinitions.map((relic) => relic.id),
    {},
    ["scribe"],
    { scribe: 2 }
  );
}

function readSavedRun(): RunState | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    // Runs saved before 2026-12-24 used another name for the counters.
    const { rewritePrototype, ...run } = JSON.parse(saved) as RunState & {
      rewritePrototype?: RunState["rewriting"];
    };
    return { ...run, rewriting: run.rewriting ?? rewritePrototype };
  } catch {
    return null;
  }
}

/**
 * Read back the arguments of a server action. Next.js writes a repeated object
 * once, then points to it with "$0:path:to:it": without following these links,
 * the cards of a resumed fight would be lost.
 */
function readActionState(body: unknown): RunState | null {
  if (typeof body !== "string") return null;
  const root = JSON.parse(body) as unknown;
  const resolve = (value: unknown): unknown => {
    if (typeof value === "string") {
      if (value === "$undefined") return undefined;
      if (value.startsWith("$$")) return value.slice(1);
      if (!/^\$0(:|$)/.test(value)) return value;
      const path = value.split(":").slice(1);
      return resolve(
        path.reduce<unknown>(
          (node, key) => (node as Record<string, unknown>)[key],
          root
        )
      );
    }
    if (Array.isArray(value)) return value.map(resolve);
    if (value && typeof value === "object")
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, resolve(item)])
      );
    return value;
  };
  const args = resolve(root) as Array<{ state?: RunState }>;
  return args[0]?.state ?? null;
}

/**
 * The real game screen, with its saves kept in this browser: nothing is sent
 * to the server, so neither an account nor the database is involved.
 */
function keepSavesInBrowser(): () => void {
  const realFetch = window.fetch;
  const store = (state: RunState | null) => {
    if (state) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };
  window.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.endsWith("/api/run/save")) {
      store((JSON.parse(String(init?.body)) as { state: RunState }).state);
      return Response.json({ saved: true });
    }
    if (new Headers(init?.headers).has("Next-Action")) {
      const state = readActionState(init?.body);
      store(state);
      return new Response(
        `0:{"a":"$@1","f":"","b":""}\n1:{"success":true,"data":{"saved":true,"ended":true}}\n`,
        { headers: { "Content-Type": "text/x-component" } }
      );
    }
    return realFetch(input, init);
  };
  return () => {
    window.fetch = realFetch;
  };
}

export function RewritePrototype() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState<RunState | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setSaved(readSavedRun());
    return keepSavesInBrowser();
  }, []);

  const play = (run: RunState) => {
    const keep = { updatedAt: Date.now() };
    queryClient.setQueryData(
      gameKeys.cardDefinitions,
      allCardDefinitions,
      keep
    );
    queryClient.setQueryData(gameKeys.enemyDefinitions, enemyDefinitions, keep);
    queryClient.setQueryData(gameKeys.allyDefinitions, allyDefinitions, keep);
    const runKey = ["game", "run", undefined];
    queryClient.setQueryDefaults(runKey, { staleTime: Infinity });
    queryClient.setQueryData(
      runKey,
      { run: { state: run }, isFirstRun: false },
      keep
    );
    setPlaying(true);
  };

  if (playing) return <RunPage />;

  const stats = saved?.rewriting;
  const canResume = saved?.status === "IN_PROGRESS" && stats;
  return (
    <main className="relative min-h-dvh bg-slate-950 text-amber-50">
      <div className="relative z-10 mx-auto w-full max-w-xl space-y-5 px-4 py-10">
        <h1 className="font-serif text-3xl font-bold">Partie d’essai locale</h1>
        <p className="text-base text-slate-200">
          C’est le jeu normal, avec un compte avancé et toutes les reliques. En
          combat, le bouton « Réécrire » ouvre une page où l’attaque de chaque
          ennemi est écrite en toutes lettres. Une fois par combat, votre Encre
          peut y changer un mot.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
          <li>Le nombre (3 Encre) : l’attaque perd la moitié de sa force.</li>
          <li>
            Le verbe (3 Encre) : l’ennemi trébuche. Il frappe quand même, mais
            Faible, et reçoit 50 % de dégâts en plus ce tour et le suivant.
          </li>
          <li>La cible (4 Encre) : l’ennemi frappe un autre ennemi.</li>
        </ul>
        <p className="text-sm text-slate-400">
          Rien n’est envoyé en ligne : la partie reste dans ce navigateur et ne
          compte pas pour votre compte.
        </p>
        <div className="flex flex-wrap gap-3">
          {canResume && (
            <RogueButton
              type="primary"
              size="large"
              onClick={() => play(saved)}
            >
              Reprendre
            </RogueButton>
          )}
          <RogueButton
            type={canResume ? "default" : "primary"}
            size="large"
            onClick={() => play(createPrototypeRun())}
          >
            Nouvelle expédition
          </RogueButton>
        </div>
        {stats && stats.fights > 0 && (
          <p className="text-sm text-amber-200">
            Dernière partie : réécriture utilisée dans {stats.fightsWithRewrite}{" "}
            combat(s) sur {stats.fights}. Nombre {stats.words.NUMBER ?? 0},
            verbe {stats.words.VERB ?? 0}, cible {stats.words.TARGET ?? 0}.
          </p>
        )}
      </div>
    </main>
  );
}
