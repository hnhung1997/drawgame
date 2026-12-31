import { test, expect } from "vitest";
import { defaults, teamError } from "../shared/game";
import { Match, score } from "../server/src/teams";
function create(n = 3, k = 2) {
  const ids = Array.from({ length: n * k }, (_, i) => String(i));
  return new Match(
    ids,
    { ...defaults, teams: k, competition: n % 2 ? "consensus" : "relay" },
    Object.fromEntries(ids.map((id, i) => [id, Math.floor(i / n)])),
  );
}
test("chia đều, kiểm tra chẵn lẻ và luân phiên người vẽ", () => {
  expect(
    teamError(9, { ...defaults, competition: "consensus", teams: 3 }),
  ).toBe("");
  expect(teamError(6, { ...defaults, competition: "relay" })).toBeTruthy();
  expect(teamError(7, { ...defaults, competition: "consensus" })).toBeTruthy();
  const m = create(3, 3),
    first = new Set();
  for (let i = 0; i < 3; i++) {
    first.add(m.teams[0].actor);
    m.tick(Date.now() + 70000);
    m.tick(Date.now() + 150000);
    expect(m.revealed).toBe(true);
    if (i < 2) m.start();
  }
  expect(first.size).toBe(3);
  expect(m.finished).toBe(true);
});
test("đáp án và thảo luận riêng, không gợi ý, không cho người vẽ bầu, gia hạn hòa", () => {
  const m = create(),
    t = m.teams[0],
    [a, b, c] = t.order;
  const move = (id: string, d: object) =>
    m.move(id, id, { token: t.token, ...d });
  expect(m.view(a).word).toBe(m.word);
  expect(m.view(b).word).toBe("");
  const old = t.token;
  move(a, { kind: "submit", lines: [] });
  expect(() => move(b, { token: old, kind: "submit", text: "sai" })).toThrow();
  move(b, { kind: "submit", text: "Một" });
  expect(m.view(c).answers).toEqual({});
  move(c, { kind: "submit", text: "Hai" });
  expect(m.view(a).answers[b]).toBe("Một");
  expect(() => move(a, { kind: "vote", target: b })).toThrow();
  expect(() => move(a, { kind: "talk", text: "lộ" })).toThrow();
  move(b, { kind: "talk", text: "Xin chào" });
  expect(m.view("3").chat).toEqual([]);
  expect(m.view("3").answers).toEqual({});
  move(c, { kind: "vote", target: c });
  move(b, { kind: "vote", target: b });
  const end = t.end;
  m.tick(end);
  expect(t.end).toBe(end + 10000);
  m.tick(end + 10000);
  expect(t.result.answer).toBe("");
});
test("chỉ nhận dữ liệu lượt trước và chỉ công bố khi mọi đội chốt", () => {
  const m = create(4);
  for (const t of m.teams) {
    const [a, b, c, d] = t.order;
    const submit = (id: string, text = "") =>
      m.move(id, id, { token: t.token, kind: "submit", text, lines: [] });
    expect(m.view(a).word).toBe(m.word);
    expect(m.view(c).word).toBe("");
    submit(a);
    submit(b, "đố bạn");
    expect(m.view(c).word).toBe("đố bạn");
    expect(m.view(d).word).toBe("");
    submit(c);
    expect(m.view(d).results).toBeUndefined();
    submit(d, m.word);
  }
  expect(m.revealed).toBe(true);
  expect(m.teams[0].score).toBe(120);
});
test("điểm theo từ khóa, đồng nghĩa, đúng một phần và sai", () => {
  expect(score("Voi đánh răng", "Con voi đang đánh răng!")).toBe(100);
  expect(score("Lợn tắm mưa", "Heo tắm mưa")).toBe(80);
  expect(score("Mèo câu cá", "Mèo ăn cá")).toBe(50);
  expect(score("Voi đánh răng", "")).toBe(0);
});
