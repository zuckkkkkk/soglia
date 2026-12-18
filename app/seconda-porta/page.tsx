import type { Metadata } from "next";
import { Suspense } from "react";
import SecondaPorta from "./SecondaPorta";

export const metadata: Metadata = { title: "La seconda porta — Soglia" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SecondaPorta />
    </Suspense>
  );
}
