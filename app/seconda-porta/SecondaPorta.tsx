"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import Player from "@/components/Player";
import { decodeKey } from "@/lib/key";

export default function SecondaPorta() {
  const params = useSearchParams();
  const k = params.get("k");
  const gift = useMemo(() => decodeKey(k), [k]);
  return <Player porta="seconda" gift={gift} />;
}
