import Link from "next/link";
import { requireAdmin } from "@/lib/auth/helpers";
import { getRankingPlayersAction } from "@/server/actions/progression";
import { RankingPlayersTable } from "./RankingPlayersTable";

export const dynamic = "force-dynamic";

export default async function AdminRankingPage() {
  await requireAdmin();
  const result = await getRankingPlayersAction();

  return (
    <div className="min-h-screen bg-gray-950 p-8 text-gray-100">
      <h1 className="mb-2 text-2xl font-bold">Joueurs du classement</h1>
      <p className="mb-2 max-w-3xl text-sm text-gray-400">
        Retirer un joueur le cache du classement et sort ses parties des
        statistiques. Rien n&apos;est effacé : il garde son compte, et vous
        pouvez le remettre quand vous voulez.
      </p>
      <p className="mb-6 max-w-3xl text-sm text-gray-400">
        « Victoires écartées » : celles que le serveur a jugées impossibles
        (trop rapides, étages sautés, difficulté jamais débloquée, nombres
        inventés). Le classement ne les compte pas.{" "}
        <Link href="/admin/stats" className="text-amber-400 underline">
          Voir les statistiques
        </Link>
      </p>
      {result.success ? (
        <RankingPlayersTable players={result.data.players} />
      ) : (
        <p role="alert">{result.error.message}</p>
      )}
    </div>
  );
}
