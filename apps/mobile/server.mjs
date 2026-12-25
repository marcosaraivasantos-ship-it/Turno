import { connected, initialize, exchange } from "./database.mjs";
import http from "node:http";
import { randomBytes } from "node:crypto";
import { matches } from "./rules.ts";
const token = () => randomBytes(18).toString("hex");
const secrets = { empresa: token(), trabalhador: token() };
const now = Date.now();
const state = {
  shift: {
    title: "Catering · Bancada nascente",
    place: "Estádio do Dragão, Porto",
    point: { latitude: 41.1617, longitude: -8.5834 },
    start: now - 60000,
    end: now + 4 * 3600000,
  },
  messages: [],
  offers: [],
};
let qr,
  expires = 0,
  subscription;
const done = new Set();
if (connected) await initialize(state.shift);
function snapshot(role, state) {
  if (role === "empresa" && !state.exit) {
    if (Date.now() >= expires) {
      qr = "turno:" + token();
      expires = Date.now() + 60000;
    }
    return { ...state, qr };
  }
  return state;
}
function action(state, role, b) {
  const time = Date.now();
  if (typeof b?.id !== "string" || !b.id || b.id.length > 100) throw Error();

  const clean = (x) => (typeof x === "string" ? x.trim() : "");
  if (b.type === "chat") {
    const text = clean(b.text);
    if (!text || text.length > 500) throw Error();
    state.messages.push({ role, text, time });
  } else if (role === "empresa" && b.type === "offer") {
    const title = clean(b.title),
      city = clean(b.city),
      rate = b.rate;
    if (
      !title ||
      !city ||
      title.length > 80 ||
      city.length > 50 ||
      !Number.isFinite(rate) ||
      rate <= 0 ||
      rate > 9999
    )
      throw Error();
    const offer = { id: b.id, title, city, rate };
    state.offers.unshift(offer);
    if (
      subscription &&
      matches(offer, subscription.city, subscription.minimum)
    ) {
      return () =>
        fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: subscription.push,
            title: "Novo trabalho na Turno",
            body: title + " · " + city + " · " + rate + " €/h",
            channelId: "ofertas",
          }),
        })
          .then((r) => r.json())
          .then((r) => {
            if (r.data?.status !== "ok")
              console.warn("Entrega push não confirmada");
          })
          .catch(() => console.warn("Falha no envio push"));
    }
  } else if (role === "trabalhador" && b.type === "alerts") {
    if (!b.push)
      return () => {
        subscription = undefined;
      };
    else {
      if (
        !/^Expo(nent)?PushToken\[[\w-]+\]$/.test(b.push) ||
        !Number.isFinite(b.minimum) ||
        b.minimum < 0 ||
        typeof b.city !== "string"
      )
        throw Error();
      return () => {
        subscription = { push: b.push, city: b.city, minimum: b.minimum };
      };
    }
  } else if (
    role === "trabalhador" &&
    !state.exit &&
    time <= state.shift.end + 3600000
  ) {
    if (b.type === "near" && !state.locationAt) state.locationAt = time;
    else if (
      b.type === (state.entry ? "exit" : "entry") &&
      qr &&
      b.qr === qr &&
      time < expires
    ) {
      state[b.type] = time;
      return () => {
        expires = 0;
        qr = undefined;
      };
    } else throw Error();
  } else throw Error();
}
http
  .createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    const role = Object.keys(secrets).find(
      (k) => req.headers.authorization === "Bearer " + secrets[k],
    );
    if (!role) {
      res.writeHead(401).end("{}");
      return;
    }
    try {
      if (req.url !== "/") throw Error();
      let b;
      if (req.method === "POST") {
        let raw = "";
        req.setEncoding("utf8");
        for await (const part of req) {
          raw += part;
          if (raw.length > 4096) throw Error();
        }
        b = JSON.parse(raw);
        if (!b || typeof b.id !== "string" || !b.id || b.id.length > 100)
          throw Error();
      } else if (req.method !== "GET") throw Error();
      let current = state;
      if (connected) {
        const result = await exchange(role, b, action);
        current = result.state;
        result.effect?.();
      } else if (b) {
        const key = role + ":" + b.id;
        if (!done.has(key)) {
          const effect = action(state, role, b);
          done.add(key);
          effect?.();
        }
      }
      res.end(JSON.stringify({ role, ...snapshot(role, current) }));
    } catch {
      res.writeHead(400).end("{}");
    }
  })
  .listen(Number(process.env.PORT || 8787), "127.0.0.1", () =>
    console.log(JSON.stringify(secrets)),
  );
