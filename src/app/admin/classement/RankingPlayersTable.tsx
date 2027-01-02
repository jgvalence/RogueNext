"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RogueButton, RogueTable } from "@/components/ui/rogue";
import {
  setRankingExclusionAction,
  type RankingPlayer,
} from "@/server/actions/progression";

export function RankingPlayersTable({ players }: { players: RankingPlayer[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function toggle({ userId, isExcluded }: RankingPlayer) {
    setPendingId(userId);
    const result = await setRankingExclusionAction({
      userId,
      isExcluded: !isExcluded,
    });
    setPendingId(null);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    toast.success(isExcluded ? "Joueur remis au classement" : "Joueur retiré");
    router.refresh();
  }

  return (
    <RogueTable<RankingPlayer>
      rowKey="userId"
      size="small"
      dataSource={players}
      pagination={{ pageSize: 50 }}
      scroll={{ x: 700 }}
      columns={[
        {
          title: "Joueur",
          render: (_value: unknown, player) =>
            `${player.name ?? "Sans pseudo"} #${player.playerTag}`,
        },
        { title: "Parties", dataIndex: "totalRuns" },
        { title: "Victoires", dataIndex: "wonRuns" },
        { title: "Victoires écartées", dataIndex: "unverifiedWins" },
        {
          title: "État",
          render: (_value: unknown, player) =>
            player.isExcluded ? "Retiré" : "Classé",
        },
        {
          title: "Action",
          render: (_value: unknown, player) => (
            <RogueButton
              loading={pendingId === player.userId}
              disabled={pendingId !== null}
              onClick={() => void toggle(player)}
            >
              {player.isExcluded ? "Remettre" : "Retirer"}
            </RogueButton>
          ),
        },
      ]}
    />
  );
}
