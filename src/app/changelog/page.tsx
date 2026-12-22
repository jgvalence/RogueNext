import type { Metadata } from "next";
import { ReleaseNotesClient } from "./_components/ReleaseNotesClient";

export const metadata: Metadata = {
  title: "Nouveautés",
};

export default function ChangelogPage() {
  return (
    <main className="menu-page relative text-amber-50">
      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <ReleaseNotesClient />
      </div>
    </main>
  );
}
