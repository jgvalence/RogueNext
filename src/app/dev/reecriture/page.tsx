import { notFound } from "next/navigation";
import { RewritePrototype } from "./RewritePrototype";

export const dynamic = "force-dynamic";
export const metadata = { title: "Partie d’essai locale" };

/** Local only: the page does not exist unless the server is told so. */
export default function RewritePrototypePage() {
  if (process.env.REWRITE_PROTOTYPE !== "1") notFound();
  return <RewritePrototype />;
}
