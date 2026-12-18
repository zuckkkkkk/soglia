import type { Metadata } from "next";
import Player from "@/components/Player";

export const metadata: Metadata = { title: "La prima porta — Soglia" };

export default function Passaggio() {
  return <Player porta="prima" />;
}
