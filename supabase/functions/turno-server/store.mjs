export function createStore(transaction) {
  async function initialize(shift) {
    return transaction(async (db) => {
      await db.query(
        `insert into turno.shifts(code,title,place,latitude,longitude,starts_at,ends_at)
 values('demo-v1',$1,$2,$3,$4,$5,$6) on conflict(code) do nothing`,
        [
          shift.title,
          shift.place,
          shift.point.latitude,
          shift.point.longitude,
          new Date(shift.start),
          new Date(shift.end),
        ],
      );
      await db.query(`insert into turno.applications(shift_id,worker,status)
 select id,'demo-worker','confirmed' from turno.shifts where code='demo-v1'
 on conflict(shift_id,worker) do nothing`);
      await db.query(`insert into turno.attendance(application_id)
 select a.id from turno.applications a join turno.shifts s on s.id=a.shift_id where s.code='demo-v1' and a.worker='demo-worker'
 on conflict do nothing`);
    });
  }

  async function exchange(role, b, apply) {
    return transaction(async (db) => {
      const {
        rows: [r],
      } =
        await db.query(`select s.*,a.id as aid,a.status,t.entry_at,t.exit_at,t.proximity_at
 from turno.shifts s join turno.applications a on a.shift_id=s.id join turno.attendance t on t.application_id=a.id
 where s.code='demo-v1' and a.worker='demo-worker' for update of t,a`);
      if (!r || r.status !== "confirmed")
        throw Error("Candidatura indisponível");
      const state = {
        shift: {
          title: r.title,
          place: r.place,
          point: { latitude: r.latitude, longitude: r.longitude },
          start: +r.starts_at,
          end: +r.ends_at,
        },
        entry: r.entry_at?.getTime(),
        exit: r.exit_at?.getTime(),
        locationAt: r.proximity_at?.getTime(),
        messages: (
          await db.query(
            "select sender as role,body as text,sent_at as time from turno.messages where application_id=$1 order by id",
            [r.aid],
          )
        ).rows.map((m) => ({ ...m, time: +m.time })),
        offers: (
          await db.query(
            "select id,title,city,rate::float8 from turno.offers order by created_at desc",
          )
        ).rows,
      };
      if (!b) return { state };
      const inserted = await db.query(
        "insert into turno.requests values($1,$2) on conflict do nothing",
        [r.aid, role + ":" + b.id],
      );
      if (!inserted.rowCount) return { state };
      const effect = apply(state, role, b);
      if (b.type === "chat") {
        const m = state.messages.at(-1);
        await db.query(
          "insert into turno.messages(application_id,sender,body,sent_at) values($1,$2,$3,$4)",
          [r.aid, role, m.text, new Date(m.time)],
        );
      } else if (b.type === "offer") {
        const o = state.offers[0];
        await db.query(
          "insert into turno.offers(id,title,city,rate) values($1,$2,$3,$4)",
          [o.id, o.title, o.city, o.rate],
        );
      } else if (b.type !== "alerts") {
        await db.query(
          "update turno.attendance set entry_at=$2,exit_at=$3,proximity_at=$4 where application_id=$1",
          [
            r.aid,
            ...[state.entry, state.exit, state.locationAt].map((v) =>
              v ? new Date(v) : null,
            ),
          ],
        );
      }
      return { state, effect };
    });
  }

  return { initialize, exchange };
}
