// Copia asset statici e cartella public dentro il server standalone,
// così `npm start` (e il Dockerfile) funzionano senza altri passaggi.
import { cpSync, existsSync } from "node:fs";

const out = ".next/standalone";
if (existsSync(out)) {
  cpSync(".next/static", `${out}/.next/static`, { recursive: true });
  if (existsSync("public")) cpSync("public", `${out}/public`, { recursive: true });
}
