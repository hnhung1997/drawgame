import { Match, shuffle } from "./teams";
import { suggest } from "../../shared/content";
import { compatible, ink } from "../../shared/game";
import type { Socket, Server } from "socket.io";
import { randomUUID, randomInt } from "node:crypto";
import { z } from "zod";
import {
  profile,
  config,
  defaults,
  type Page,
  type Player,
  type View,
  book,
  stroke,
  base,
  pick,
  good,
  eligible,
  prizes,
} from "../../shared/game";
function check(c: unknown, msg = "Thao tác không hợp lệ"): asserts c {
  if (!c) throw Error(msg);
}
function blank(id: string): Page {
  return { id, text: "", lines: [], fx: [], time: 0, laugh: 0, late: false };
}
type Member = Player & { key: string; s?: Socket; draft: Page; end: number };
export class Room {
  people: Member[] = [];
  seats: Record<string, number> = {};
  match?: Match;
  host = "";
  cfg = defaults;
  chat: string[] = [];
  phase = "LOBBY";
  round = 0;
  total = 0;
  start = 0;
  turn = "";
  books: Page[][] = [];
  index = 0;
  speed = 1;
  auto = false;
  awards: string[][] = [];
  counts = Array(10).fill(0);
  votes = new Map<string, Map<number, string>>();
  last = Date.now();
  constructor(public code: string) {}
  get active() {
    return this.people.filter((x) => !x.watch);
  }
  get lobby() {
    return this.phase === "LOBBY";
  }
  get playing() {
    return ["WRITING", "DRAWING", "GUESSING"].includes(this.phase);
  }
  get flat() {
    return this.books.flat();
  }
  sync(recipients?: string[]) {
    for (const m of this.people) {
      if (!m.s || (recipients && !recipients.includes(m.id))) continue;
      const i = this.active.indexOf(m),
        b = this.books[book(i, this.round, this.active.length)] || [];
      const visible =
        this.phase === "REVEALING"
          ? this.index + 1
          : ["VOTING", "AWARDS", "FINISHED"].includes(this.phase)
            ? Infinity
            : 0;
      const v: View = {
        code: this.code,
        seats: this.seats,
        match: this.match?.view(m.id),
        me: m.id,
        host: this.host,
        people: this.people.map(({ key, s, draft, end, ...p }) => p),
        cfg: this.cfg,
        chat: this.chat,
        phase: this.phase,
        round: this.round,
        total: this.total,
        now: Date.now(),
        end:
          m.done || m.watch
            ? Math.max(...this.active.map((p) => p.end))
            : m.end,
        start: this.start,
        turn: this.turn,
        fx: m.draft.fx,
        draft: m.draft,
        prev:
          this.playing &&
          !m.watch &&
          !m.done &&
          !(m.draft.fx.includes(10) && Date.now() - this.start >= 5000)
            ? this.cfg.mode === 6
              ? { ...blank(""), lines: b.flatMap((x) => x.lines) }
              : b[this.round - 1] && {
                  ...b[this.round - 1],
                  id: "",
                  fx: [],
                  time: 0,
                  laugh: 0,
                  late: false,
                }
            : undefined,
        books: visible
          ? this.books.map((b, j) =>
              b.slice(0, Math.max(0, visible - j * this.total)),
            )
          : [],
        index: this.index,
        speed: this.speed,
        auto: this.auto,
        awards: this.awards,
        voted: [...(this.votes.get(m.id)?.keys() || [])],
        counts: this.counts,
      };
      // Only send album pages once per socket. Reconnecting clients get a fresh snapshot.
      if (visible) {
        const sent = m.s.data.pages || 0;
        const all = v.books.flat();
        m.s.emit("album", {
          from: Math.min(sent, all.length),
          length: all.length,
          pages: all.slice(sent),
          laugh: all.map((x) => x.laugh),
        });
        m.s.data.pages = all.length;
        v.books = [];
      } else m.s.data.pages = 0;
      m.s.emit("view", v);
    }
  }
  drop(m: Member, leave = false) {
    m.online = false;
    m.s = undefined;
    m.ready = false;
    if (leave) {
      delete this.seats[m.id];
      m.key = "";
      if (this.playing && !m.done && !m.watch) this.finish(m, Date.now());
    }
    if ((this.lobby && leave) || (m.watch && leave))
      this.people = this.people.filter((x) => x !== m);
    const transfer = () => {
      if (this.host === m.id && !m.online) {
        this.host = this.active.find((x) => x.online)?.id || "";
        this.sync();
      }
    };
    if (leave) transfer();
    else {
      setTimeout(transfer, 8000).unref();
      setTimeout(() => {
        if (!m.online && this.lobby && this.people.includes(m))
          this.drop(m, true);
      }, 60000).unref();
    }
    this.sync();
  }
  begin() {
    check(
      this.people.filter((p) => p.online).length >= 3,
      "Cần 3 người đang kết nối",
    );
    this.people = this.people.filter((p) => p.online);
    for (let i = this.people.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [this.people[i], this.people[j]] = [this.people[j], this.people[i]];
    }
    this.total = this.cfg.rounds
      ? Math.min(this.cfg.rounds, this.people.length)
      : this.people.length;
    this.books = this.people.map(() => []);
    this.people.forEach((p) => {
      p.watch = false;
      p.done = false;
      p.draft = blank(p.id);
    });
    this.round = 0;
    this.index = 0;
    this.auto = false;
    this.counts.fill(0);
    this.votes.clear();
    this.awards = [];
    this.phase = "STARTING";
    this.start = Date.now();
  }
  next() {
    const { mode, freq } = this.cfg;
    this.start = Date.now();
    this.turn = randomUUID();
    const draw = mode === 6 || this.round % 2 === 1;
    this.phase = draw ? "DRAWING" : this.round ? "GUESSING" : "WRITING";
    const spin = draw && (mode === 8 || randomInt(100) < freq);
    let common: number[] = [];
    for (const m of this.active) {
      const last = m.draft.fx;
      m.done = false;
      m.draft = blank(m.id);
      if (draw) {
        m.draft.fx = base[mode] ? [base[mode]] : [];
        if (spin) {
          const fx =
            this.cfg.kind === 1 && common.length ? common : this.roll(m, last);
          common = fx;
          m.draft.fx.push(...fx);
        }
      }
    }
    if (
      spin &&
      this.active.some((m) => m.draft.fx.some((x) => x !== base[mode]))
    ) {
      this.phase = "SPINNING";
      this.active.forEach((m) => (m.end = this.start + 7000));
    } else this.clock();
  }
  roll(m: Member, last: number[]): number[] {
    const { pool, mode, kind } = this.cfg;
    const previous =
      this.flat.filter((p) => p.id === m.id && p.fx.length).at(-1)?.fx || last;
    const result: number[] = [];
    for (let j = 0; j < (mode === 8 && this.round > 1 ? 2 : 1); j++) {
      const valid = pool.filter(
        (x) =>
          compatible(mode, x, result) &&
          (kind === 2 ? !good(x) : kind === 3 ? good(x) : true),
      );
      const fresh = valid.filter((x) => !previous.includes(x));
      if (valid.length) result.push(pick(fresh.length ? fresh : valid));
    }
    return result;
  }
  clock() {
    const c = this.cfg,
      i = this.phase === "WRITING" ? 0 : this.phase === "DRAWING" ? 1 : 2;
    this.start = Date.now();
    for (const p of this.active)
      p.end =
        !p.key && !p.online
          ? this.start
          : this.start +
            1000 *
              ((c.mode === 1 ? [15, 15, 10] : [c.write, c.draw, c.guess])[i] +
                (p.draft.fx.includes(7) ? 15 : 0));
  }
  closeRound() {
    this.active.forEach((m, i) =>
      this.books[book(i, this.round, this.active.length)].push(m.draft),
    );
    this.phase = "ROUND_TRANSITION";
    this.start = Date.now();
  }
  finish(m: Member, now: number) {
    m.done = true;
    m.draft.time = Math.min(now, m.end) - this.start;
    m.draft.late = m.end - now < 3000;
    if (!m.draft.text && !m.draft.lines.length)
      m.draft.text =
        this.phase === "DRAWING" ? "Tranh trắng" : "Bút Ngố ngủ quên";
    if (this.active.every((p) => p.done)) this.closeRound();
  }
  game(m: Member, a: string, d: any, host: boolean) {
    const now = Date.now();
    if (a === "start") {
      check(
        host &&
          (this.lobby || this.phase === "AWARDS" || this.phase === "FINISHED"),
      );
      this.begin();
    } else if (a === "reset") {
      check(host);
      this.phase = "LOBBY";
      this.people = this.people.filter((p) => p.online);
      this.books = [];
      this.people.forEach((p) => {
        p.watch = false;
        p.ready = p.done = false;
        p.draft = blank(p.id);
      });
    } else if (a === "submit" || a === "draft") {
      check(
        this.playing &&
          !m.done &&
          !m.watch &&
          d?.turn === this.turn &&
          now < m.end,
        "Lượt đã đóng",
      );
      if (this.phase === "DRAWING") {
        const lines = z
          .array(stroke)
          .max(this.cfg.mode === 4 ? 1 : 300)
          .parse(d.lines);
        check(JSON.stringify(lines).length <= 175000);
        if (this.cfg.mode === 6 && this.round > 0)
          check(lines.every((s) => s.tool !== 3 && s.tool !== 4));
        if (this.cfg.mode === 4)
          check(
            lines.every((s) => s.tool <= 2) &&
              (!m.draft.lines.length ||
                JSON.stringify(m.draft.lines) === JSON.stringify(lines)),
          );
        if (m.draft.fx.includes(13))
          check(
            lines.every((s) => s.tool !== 3) &&
              JSON.stringify(lines.slice(0, m.draft.lines.length)) ===
                JSON.stringify(m.draft.lines),
          );
        if (m.draft.fx.includes(11))
          check(new Set(lines.map((s) => s.color)).size <= 1);
        if (m.draft.fx.includes(12)) check(lines.every((s) => s.size >= 32));
        if (m.draft.fx.includes(6)) check(lines.every((s) => s.mirror));
        if (m.draft.fx.includes(5))
          check(
            lines.reduce((n, s) => n + ink(s), 0) <=
              9000 -
                (this.cfg.mode === 8
                  ? Math.min(4, 1 + this.round)
                  : this.cfg.level) *
                  1200,
          );
        m.draft.lines = lines;
      } else m.draft.text = z.string().max(150).parse(d.text);
      if (a === "submit") this.finish(m, now);
    } else if (a === "gift") {
      check(
        this.phase === "SPINNING" &&
          m.draft.fx.at(-1) === 16 &&
          [7, 8, 0].includes(d),
      );
      m.draft.fx.push(d);
      if (!d) m.draft.text = suggest(this.cfg.theme);
    } else if (a === "react") {
      check(!this.lobby && Number.isInteger(d) && d >= 0 && d < 10);
      this.counts[d]++;
      if (this.phase === "REVEALING" && d === 0) this.flat[this.index].laugh++;
      this.people.forEach((p) => p.s?.emit("pop", d));
    } else if (["back", "auto", "speed", "again"].includes(a)) {
      check(host && this.phase === "REVEALING");
      if (a === "back") this.index = Math.max(0, this.index - 1);
      if (a === "auto") this.auto = !this.auto;
      if (a === "speed")
        this.speed = z
          .union([z.literal(1), z.literal(2), z.literal(4)])
          .parse(d);
      this.start = now;
    } else if (a === "next") {
      check(host && this.phase === "REVEALING");
      this.advance();
    } else if (a === "vote") {
      check(this.phase === "VOTING" && !m.watch);
      const { k, i } = z
        .object({
          k: z.number().int().min(0).max(6),
          i: z
            .number()
            .int()
            .min(-1)
            .max(this.flat.length - 1),
        })
        .parse(d);
      const votes = this.votes.get(m.id) || new Map<number, string>();
      check(!votes.has(k), "Bạn đã bỏ phiếu");
      if (i >= 0) {
        const p = this.flat[i];
        check(
          p.id !== m.id &&
            eligible(p, k) &&
            (![2, 5].includes(k) || i % this.total > 0),
        );
      }
      votes.set(
        k,
        i < 0
          ? ""
          : String(
              k === 4
                ? this.flat.findIndex((p) => p.id === this.flat[i].id)
                : i,
            ),
      );
      this.votes.set(m.id, votes);
    } else if (a === "close") {
      check(host && this.phase === "VOTING");
      this.award();
    } else if (a === "finish") {
      check(host && this.phase === "AWARDS");
      this.phase = "FINISHED";
    } else check(false);
  }
  award() {
    this.phase = "AWARDS";
    const pages = this.flat;
    this.awards = prizes.map((_, k) => {
      const scores = new Map<string, number>();
      if (k < 7) {
        for (const v of this.votes.values()) {
          const target = v.get(k);
          if (target) scores.set(target, (scores.get(target) || 0) + 1);
        }
      } else {
        pages.forEach((p, i) => {
          const count =
            k === 7
              ? p.laugh
              : k === 8
                ? Number(
                    p.late &&
                      p.text !== "Bút Ngố ngủ quên" &&
                      p.text !== "Tranh trắng",
                  )
                : p.fx.filter(
                    (x) =>
                      x &&
                      x !== base[this.cfg.mode] &&
                      good(x) === (k === 9) &&
                      !(p.fx.includes(16) && x !== 16),
                  ).length;
          const key = String(pages.findIndex((x) => x.id === p.id));
          scores.set(key, (scores.get(key) || 0) + count);
        });
      }
      const top = Math.max(0, ...scores.values());
      return [...scores.keys()].filter((x) => top > 0 && scores.get(x) === top);
    });
  }
  revealDuration() {
    const lines = this.flat[this.index]?.lines;
    return this.cfg.replay && lines?.length
      ? Math.max(5000, 2000 + (lines.at(-1)!.t - lines[0].t) / this.speed)
      : 5000;
  }
  advance() {
    this.start = Date.now();
    if (this.index + 1 < this.flat.length) this.index++;
    else if (this.cfg.vote) this.phase = "VOTING";
    else this.award();
  }
  tick(now: number) {
    if (this.match) {
      if (this.match.tick(now)) this.sync();
      return;
    }
    if (
      ["STARTING", "ROUND_TRANSITION"].includes(this.phase) &&
      now - this.start >= 500
    ) {
      if (this.phase === "ROUND_TRANSITION" && this.round + 1 === this.total) {
        this.phase = "REVEALING";
        this.start = now;
      } else {
        if (this.phase === "ROUND_TRANSITION") this.round++;
        this.next();
      }
    } else if (this.phase === "SPINNING" && now - this.start >= 7000) {
      this.phase = "DRAWING";
      this.clock();
    } else if (this.playing) {
      const expired = this.active.filter((p) => !p.done && now >= p.end);
      if (!expired.length) return;
      expired.forEach((p) => this.finish(p, now));
    } else if (
      this.phase === "REVEALING" &&
      this.auto &&
      now - this.start > this.revealDuration()
    ) {
      this.advance();
    } else return;
    this.sync();
  }
  act(m: Member, a: string, d: any) {
    const host = m.id === this.host;
    if (a === "leave") {
      m.s?.emit("exit");
      return this.drop(m, true);
    }
    if (a === "seat" || a === "shuffle") {
      check(this.lobby && this.cfg.competition !== "classic");
      if (a === "shuffle") {
        check(host);
        this.seats = {};
        shuffle(this.people).forEach(
          (p, i) => (this.seats[p.id] = i % this.cfg.teams),
        );
      } else if (d === -1) delete this.seats[m.id];
      else
        this.seats[m.id] = z
          .number()
          .int()
          .min(0)
          .max(this.cfg.teams - 1)
          .parse(d);
    } else if (a === "start" && this.cfg.competition !== "classic") {
      check(host && (this.lobby || this.match?.finished));
      check(
        this.people.every((p) => p.online),
        "Hãy đợi kết nối lại hoặc mời người mất mạng ra",
      );
      this.match = new Match(
        this.people.map((p) => p.id),
        this.cfg,
        this.seats,
      );
      this.phase = "TEAM";
      this.books = [];
      this.chat = [];
      this.turn = randomUUID();
    } else if (a === "teamNext") {
      check(host && this.match?.revealed && !this.match.finished);
      this.match.start();
    } else if (a === "team") {
      check(this.match);
      this.match.move(m.id, m.name, d);
      if (d.kind === "save") {
        const team = this.match.teams.find((t) => t.ids.includes(m.id))!;
        if (team.odd && team.step === "draw")
          this.sync(team.ids.filter((id) => id !== m.id));
        return;
      }
    } else if (a === "chat") {
      check(this.cfg.chat && this.lobby);
      this.chat = [
        ...this.chat,
        m.name + " · " + z.string().trim().min(1).max(200).parse(d),
      ].slice(-50);
    } else if (a === "ready") {
      check(this.lobby);
      m.ready = !m.ready;
    } else if (a === "config") {
      check(host && this.lobby);
      const c = config.parse(d);
      check(
        c.competition !== "classic" || c.cap >= this.people.length,
        "Phòng đã vượt sức chứa",
      );
      if (c.teams !== this.cfg.teams || c.competition !== this.cfg.competition)
        this.seats = {};
      this.cfg = c;
    } else if (a === "kick" || a === "host") {
      const t = this.people.find((x) => x.id === d);
      check(host && t && t !== m);
      if (a === "kick") {
        t.s?.emit("exit");
        this.drop(t, true);
      } else {
        check(t.online && !t.watch);
        this.host = t.id;
      }
    } else {
      if (this.match) {
        check(a === "reset" && host);
        this.match = undefined;
        this.seats = {};
      }
      this.game(m, a, d, host);
    }
    if (a === "draft") return;
    this.sync();
  }
}
export class RoomStore extends Map<string, Room> {
  create() {
    let code;
    do {
      code = Array.from(
        { length: 6 },
        () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[randomInt(32)],
      ).join("");
    } while (this.has(code));
    const room = new Room(code);
    this.set(code, room);
    return room;
  }
}
export function connect(io: Server) {
  const rooms = new RoomStore();
  const tick = setInterval(() => {
    const now = Date.now();
    for (const [code, r] of rooms) {
      if (now - r.last > 3600000 || !r.people.length) {
        r.people.forEach((p) => p.s?.emit("exit"));
        rooms.delete(code);
      } else r.tick(now);
    }
  }, 200);
  tick.unref();
  io.httpServer.once("close", () => clearInterval(tick));
  io.on("connection", (s) => {
    let r: Room | undefined,
      m: Member | undefined,
      until = 0,
      hits = 0,
      chat = 0;
    s.on("action", (a, d, ack) => {
      if (typeof ack !== "function") return;
      try {
        const now = Date.now();
        if (now > until) {
          hits = 0;
          until = now + 1000;
        }
        check(++hits <= 24, "Chậm lại một chút!");
        if (
          a === "chat" ||
          a === "react" ||
          (a === "team" && d?.kind === "talk")
        ) {
          check(now >= chat, "Nghỉ một nhịp nhé");
          chat = now + 450;
        }
        if (m?.s !== s || !r || rooms.get(r.code) !== r) {
          if (a === "resume") {
            r = rooms.get(z.string().min(40).parse(d).slice(0, 6));
            m = r?.people.find((x) => x.key === d);
            if (!m || !r) {
              s.emit("exit");
              throw Error("Phiên đã hết hạn");
            }
            m.s?.emit("exit");
          } else {
            check(a === "create" || a === "join");
            const p = profile.parse(a === "create" ? d : d?.p);
            r = a === "create" ? rooms.create() : rooms.get(d.code);
            check(r, "Sai mã phòng");
            check(
              !r.cfg.locked && (r.lobby || (!r.match && r.cfg.watch)),
              "Phòng đã khóa hoặc đang chơi",
            );
            check(
              r.people.length <
                (r.cfg.competition === "classic"
                  ? r.cfg.cap
                  : r.cfg.teams * (r.cfg.competition === "relay" ? 12 : 11)),
              "Phòng đầy",
            );
            check(
              !r.people.some(
                (x) => x.name.toLowerCase() === p.name.toLowerCase(),
              ),
              "Tên đã có người dùng",
            );
            const id = randomUUID();
            m = {
              ...p,
              id,
              key: r.code + randomUUID(),
              online: true,
              ready: false,
              watch: !r.lobby,
              done: false,
              draft: blank(id),
              end: 0,
            };
            r.people.push(m);
          }
          m.online = true;
          m.s = s;
          s.data.pages = 0;
          if (!r.host && !m.watch) r.host = m.id;
          s.emit("key", m.key);
          r.sync();
        } else r.act(m, a, d);
        r.last = now;
        ack();
      } catch (e) {
        ack(
          e instanceof z.ZodError
            ? "Dữ liệu không hợp lệ"
            : (e as Error).message,
        );
      }
    });
    s.on("disconnect", () => {
      if (m?.s === s) r?.drop(m);
    });
  });
  return rooms;
}
