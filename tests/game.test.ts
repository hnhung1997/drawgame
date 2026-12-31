import { test, expect } from "vitest";
import { book } from "../shared/game";
for (const n of [3, 4, 5, 6, 12])
  test("rotation " + n, () => {
    for (let i = 0; i < n; i++) {
      const a = Array.from({ length: n }, (_, r) => book(i, r, n));
      expect(new Set(a).size).toBe(n);
      expect(new Set(a.map((_, j) => book(j, i, n))).size).toBe(n);
    }
  });
import { Room } from "../server/src/rooms";
import { defaults, compatible, base } from "../shared/game";
import { prompts } from "../shared/content";
test("336 câu", () =>
  expect(new Set(prompts.map((p) => p.text)).size).toBe(336));
for (let mode = 0; mode < 9; mode++)
  test("mode " + mode, () => {
    const r = new Room("ABCDEF");
    r.cfg = { ...defaults, mode };
    r.people = ["An", "Bình", "Chi"].map((id) => ({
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
      key: "",
      draft: {
        id,
        text: "",
        lines: [],
        fx: [],
        late: false,
        time: 0,
        laugh: 0,
      },
    }));
    r.begin();
    for (let round = 0; round < 3; round++) {
      r.tick(Date.now() + 1000);
      if (r.phase === "SPINNING") r.tick(Date.now() + 8000);
      expect(r.phase).toBe(
        mode === 6 || round === 1 ? "DRAWING" : round ? "GUESSING" : "WRITING",
      );
      if (r.phase === "DRAWING" && base[mode])
        expect(r.people[0].draft.fx).toContain(base[mode]);
      r.tick(Date.now() + 400000);
    }
    r.tick(Date.now() + 500000);
    expect(r.phase).toBe("REVEALING");
    for (const b of r.books) expect(new Set(b.map((p) => p.id)).size).toBe(3);
  });
