import { test, expect } from "vitest";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { io, type Socket } from "socket.io-client";
import { connect, Room } from "../server/src/rooms";
import { defaults, type View, compatible, book } from "../shared/game";
import type { AddressInfo } from "node:net";
import { once } from "node:events";
test("phòng thực, riêng tư, quyền và chuyển chủ", async () => {
  const h = createServer(),
    server = new Server(h),
    rooms = connect(server);
  h.listen(0);
  await once(h, "listening");
  const clients = Array.from({ length: 4 }, () =>
    io("http://localhost:" + (h.address() as AddressInfo).port),
  );
  try {
    const [a, b, c, d] = clients;
    const profile = { name: "An", hat: 0, bg: 3, mood: 0, face: 1 };
    const action = (s: Socket, a: string, d: unknown = null) =>
      s.timeout(2000).emitWithAck("action", a, d);
    let view: View | undefined;
    b.on("view", (v) => (view = v));
    await action(a, "create", profile);
    const r = [...rooms.values()][0],
      code = r.code;
    expect(await action(b, "join", { p: profile, code: "wrong" })).toBeTruthy();
    expect(await action(b, "join", { p: profile, code })).toBeTruthy();
    await action(a, "config", { ...defaults, cap: 3 });
    await action(b, "join", { p: { ...profile, name: "B" }, code });
    await action(c, "join", { p: { ...profile, name: "C" }, code });
    expect(
      await action(d, "join", { p: { ...profile, name: "D" }, code }),
    ).toBeTruthy();
    expect(await action(c, "start")).toBeTruthy();
    await action(a, "start");
    r.tick(Date.now() + 800);
    const data = { text: "secret", turn: r.turn };
    await action(a, "submit", data);
    expect(await action(a, "submit", data)).toBeTruthy();
    await action(b, "draft", { ...data, text: "nháp" });
    expect(JSON.stringify(view)).not.toContain("secret");
    expect(JSON.stringify(view)).not.toContain(r.people[0].key);
    r.tick(Date.now() + 60000);
    expect(r.flat.some((p) => p.text === "nháp")).toBe(true);
    const old = r.host;
    await action(a, "leave");
    expect(r.host).not.toBe(old);
  } finally {
    clients.forEach((c) => c.close());
    await server.close();
  }
});
test("vòng quay từng ô và tránh lặp", () => {
  const r = new Room("ABCDEF");
  for (let x = 1; x <= 16; x++) {
    r.cfg = { ...defaults, pool: [x] };
    expect(r.roll(r.people[0], [])).toEqual([x]);
  }
  r.cfg = { ...defaults, pool: [1, 2] };
  expect(r.roll(r.people[0], [1])).toEqual([2]);
  expect(compatible(2, 14)).toBe(false);
  expect(compatible(4, 5)).toBe(false);
});
function match() {
  const r = new Room("NOPQRS");
  r.people = ["A", "B", "C"].map((id) => ({
    id,
    name: id,
    bg: 0,
    hat: 0,
    mood: 0,
    face: 0,
    online: true,
    ready: true,
    done: false,
    watch: false,
    end: 0,
    key: id,
    draft: { id, text: "", lines: [], fx: [], late: false, time: 0, laugh: 0 },
  }));
  r.begin();
  return r;
}
test("quay tự động, thời gian riêng và công bố", () => {
  const r = match();
  r.cfg = { ...defaults, freq: 100, pool: [7] };
  r.tick(Date.now() + 600);
  r.tick(Date.now() + 35000);
  r.tick(Date.now() + 36000);
  expect(r.phase).toBe("SPINNING");
  r.people[1].draft.fx = [8];
  r.tick(Date.now() + 8000);
  expect(r.phase).toBe("DRAWING");
  expect(r.people[0].end - r.people[1].end).toBe(15000);
  r.tick(r.start + 91000);
  expect(r.phase).toBe("DRAWING");
  expect(r.people[1].done).toBe(true);
  r.tick(r.start + 106000);
  expect(r.phase).toBe("ROUND_TRANSITION");
});
test("cấm tự bầu, trùng phiếu và cho phép đồng hạng", () => {
  const r = match();
  r.phase = "VOTING";
  const [a, b, c] = r.people;
  r.books = r.people.map((p) => [p.draft]);
  const vote = (m: typeof a, i: number) =>
    r.game(m, "vote", { k: 4, i }, false);
  expect(() => vote(a, 0)).toThrow();
  vote(a, 1);
  expect(() => vote(a, 2)).toThrow();
  vote(b, 0);
  vote(c, -1);
  expect(r.awards).toEqual([]);
  r.award();
  expect(r.awards[4].sort()).toEqual(["0", "1"]);
});
test("12 kết nối thật qua đủ 12 lượt, chat và giới hạn phòng", async () => {
  const h = createServer(),
    server = new Server(h),
    rooms = connect(server);
  h.listen(0);
  await once(h, "listening");
  const clients = Array.from({ length: 13 }, () =>
    io("http://localhost:" + (h.address() as AddressInfo).port, {
      transports: ["websocket"],
    }),
  );
  const act = (i: number, a: string, d: unknown = null) =>
    clients[i].timeout(4000).emitWithAck("action", a, d);
  const user = (i: number) => ({
    name: "Họa sĩ " + i,
    bg: 1,
    face: i,
    mood: 0,
    hat: 0,
  });
  try {
    await act(0, "create", user(0));
    const r = [...rooms.values()][0];
    for (let i = 1; i <= 11; i++)
      expect(await act(i, "join", { code: r.code, p: user(i) })).toBeFalsy();
    expect(await act(12, "join", { code: r.code, p: user(12) })).toBe(
      "Phòng đầy",
    );
    const reply = new Promise<View>((resolve) =>
      clients[11].once("view", resolve),
    );
    await act(0, "chat", "Xin chào");
    expect((await reply).chat[0]).toContain("Xin chào");
    await act(0, "start");
    for (let k = 0; k < 12; k++) {
      r.tick(Date.now() + 700);
      const acks = await Promise.all(
        clients
          .slice(0, 12)
          .map((_, i) =>
            act(i, "submit", { turn: r.turn, text: "Câu " + i, lines: [] }),
          ),
      );
      expect(acks.every((x) => !x)).toBe(true);
    }
    r.tick(Date.now() + 700);
    expect(r.phase).toBe("REVEALING");
    expect(r.books.length).toBe(12);
    for (const b of r.books) expect(new Set(b.map((x) => x.id)).size).toBe(12);
  } finally {
    clients.forEach((c) => c.close());
    await server.close();
  }
}, 15000);
