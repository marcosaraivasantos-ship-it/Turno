import { createStore } from "../../supabase/functions/turno-server/store.mjs";
import pg from "pg";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const url = process.env.TURNO_DATABASE_URL;
const local =
  url && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
if (url && !local && /[?&]ssl/i.test(url))
  throw Error("Remove os parâmetros SSL do URL para permitir a validação TLS.");
const pool = url
  ? new pg.Pool({
      connectionString: url,
      max: 3,
      connectionTimeoutMillis: 8000,
      ssl: local ? false : { rejectUnauthorized: true },
    })
  : null;
pool?.on("error", () => console.error("Ligação à base de dados interrompida."));
const api = process.env.TURNO_API;
if (!api && (process.env.TURNO_GATEWAY_JWT || process.env.TURNO_SERVER_TOKEN))
  throw Error("Falta TURNO_API.");
export const connected = !!pool || !!api;
if (api && pool) throw Error("Seleciona apenas um modo de ligação.");

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!pool) throw Error("Define TURNO_DATABASE_URL no servidor.");
  const sql = await readFile(
    new URL(
      "../../supabase/migrations/20261226000100_turno.sql",
      import.meta.url,
    ),
    "utf8",
  );
  try {
    await pool.query(sql);
  } finally {
    await pool.end();
  }
}

async function transaction(fn) {
  const db = await pool.connect();
  try {
    await db.query("begin");
    const result = await fn(db);
    await db.query("commit");
    return result;
  } catch (e) {
    await db.query("rollback");
    throw e;
  } finally {
    db.release();
  }
}

const direct = createStore(transaction);
async function remote(input) {
  if (
    api !== "https://jlgwimxyhttpidxpdkha.supabase.co" ||
    !process.env.TURNO_SERVER_TOKEN ||
    !process.env.TURNO_GATEWAY_JWT
  )
    throw Error("Configuração da Turno incompleta");
  const r = await fetch(api + "/functions/v1/turno-server", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(9000),
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + process.env.TURNO_GATEWAY_JWT,
      "x-turno-server": process.env.TURNO_SERVER_TOKEN,
    },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw Error("Falha na ligação à Turno (" + r.status + ")");
  return await r.json();
}
export async function initialize(shift) {
  if (!api) return direct.initialize(shift);
  await remote({ init: shift });
}
export async function exchange(role, b, apply) {
  if (!api) return direct.exchange(role, b, apply);
  const snapshot = await remote({ role });
  if (!b) return snapshot;
  const effect = apply(snapshot.state, role, b);
  const data = { type: b.type, id: b.id };
  if (b.type === "chat") data.text = b.text.trim();
  if (b.type === "offer") Object.assign(data, snapshot.state.offers[0]);
  const result = await remote({ role, b: data });
  return { state: result.state, effect: result.applied ? effect : undefined };
}
