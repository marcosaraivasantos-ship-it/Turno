import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { matches, near } from "../rules.ts";
test("Proximidade com margem de precisão", () => {
  const p = { latitude: 41, longitude: -8 };
  assert(near(p, p, 10));
  assert(!near(p, p, null));
  assert(!near(p, p, 70));
  assert(!near({ ...p, latitude: 42 }, p, 10));
});
test("Cidade e tarifa mínima inclusiva", () => {
  const o = { city: "Porto", rate: 12 };
  assert(matches(o, " porto ", 12));
  assert(matches(o, "", 10));
  assert(!matches(o, "Lisboa", 10));
  assert(!matches(o, "Porto", 13));
});
test(
  "Duas sessões, permissões e registo único por QR",
  { timeout: 10000 },
  async (t) => {
    const PORT = "18973";
    const start = () =>
      spawn(process.execPath, ["--experimental-strip-types", "server.mjs"], {
        env: {
          ...process.env,
          TURNO_DATABASE_URL: process.env.TURNO_TEST_URL,
          PORT,
        },
      });
    let child = start();
    t.after(() => child.kill());
    const { empresa: e, trabalhador: w } = JSON.parse(
      (await once(child.stdout, "data"))[0].toString(),
    );
    let id = 0;
    async function api(key, type, fields = {}, expected = 200) {
      const r = await fetch("http://127.0.0.1:" + PORT + "/", {
        headers: { authorization: "Bearer " + key },
        method: type ? "POST" : "GET",
        body: type
          ? JSON.stringify({ type, id: String(++id), ...fields })
          : undefined,
      });
      assert.equal(r.status, expected);
      return r.json();
    }
    await api("invalido", null, {}, 401);
    const { qr } = await api(e);
    assert(qr);
    assert(!(await api(w)).qr);
    await api(e, "entry", { qr }, 400);
    await api(w, "exit", { qr }, 400);
    await api(w, "entry", { qr: "inválido" }, 400);
    assert((await api(w, "entry", { qr })).entry);
    await api(w, "exit", { qr }, 400);
    await api(w, "near", { latitude: 1 });
    const update = await api(e);
    assert(update.locationAt);
    assert(!JSON.stringify(update).includes('"latitude":1,'));
    assert.notEqual(update.qr, qr);
    assert((await api(w, "exit", { qr: update.qr })).exit);
    assert(!(await api(e)).qr);
    await api(w, "chat", { text: "Olá", id: "msg" });
    await api(w, "chat", { text: "Olá", id: "msg" });
    assert.equal((await api(e)).messages.length, 1);
    await api(e, "chat", { text: "Olá também" });
    assert.equal((await api(w)).messages[1].role, "empresa");
    const offer = { title: "Catering", city: "Porto", rate: 14 };
    await api(w, "offer", offer, 400);
    await api(e, "offer", offer);
    assert.equal((await api(w)).offers[0].rate, 14);
    if (process.env.TURNO_TEST_URL) {
      const before = await api(w);
      child.kill();
      await once(child, "exit");
      child = start();
      const keys = JSON.parse((await once(child.stdout, "data"))[0].toString());
      await api(w, null, {}, 401);
      assert.deepEqual(await api(keys.trabalhador), before);
    }
  },
);
