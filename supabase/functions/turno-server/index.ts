import postgres from "npm:postgres@3.4.7";
import { createStore } from "./store.mjs";
// Deployment substitutes a SHA-256 digest. The server token stays outside the function.
const expected = "SERVER_DIGEST";
const db = postgres(Deno.env.get("SUPABASE_DB_URL")!, {
  prepare: false,
  max: 1,
  idle_timeout: 15,
  connect_timeout: 6,
});
const store = createStore((fn: Function) =>
  db.begin(async (tx) =>
    fn({
      async query(sql: string, params: unknown[] = []) {
        const rows = await tx.unsafe(sql, params as never[]);
        return { rows, rowCount: rows.count };
      },
    }),
  ),
);
Deno.serve(async (req) => {
  const token = req.headers.get("x-turno-server") || "";
  if (req.method !== "POST" || token.length !== 64)
    return new Response(null, { status: 403 });
  const hash = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)),
  );
  if (
    Array.from(hash, (v) => v.toString(16).padStart(2, "0")).join("") !==
    expected
  )
    return new Response(null, { status: 403 });
  try {
    const { init, role, b } = await req.json();
    if (init) {
      await store.initialize(init);
      return Response.json({ ok: true });
    }
    if (!["empresa", "trabalhador"].includes(role)) throw Error();
    const { state, effect } = await store.exchange(
      role,
      b,
      (state: any, actor: string, body: any) => {
        const time = Date.now();
        if (!body.id || typeof body.id !== "string" || body.id.length > 100)
          throw Error();
        if (body.type === "chat")
          state.messages.push({ role: actor, text: body.text, time });
        else if (actor === "empresa" && body.type === "offer")
          state.offers.unshift(body);
        else if (actor === "trabalhador" && body.type === "alerts") return true;
        else if (
          actor === "trabalhador" &&
          !state.exit &&
          time <= state.shift.end + 3600000
        ) {
          if (body.type === "near" && !state.locationAt)
            state.locationAt = time;
          else if (body.type === (state.entry ? "exit" : "entry"))
            state[body.type] = time;
          else throw Error();
        } else throw Error();
        return true;
      },
    );
    return Response.json(
      { state, applied: !!effect },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return new Response(null, { status: 400 });
  }
});
