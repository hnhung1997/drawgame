import { randomInt, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  defaults,
  stroke,
  teamError,
  type Stroke,
  type TeamStep,
  type TeamResult,
  type TeamView,
} from "../../shared/game";
type Settings = typeof defaults;
export function shuffle<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const words = [
  "Mèo câu cá",
  "Voi đánh răng",
  "Gà đi xe đạp",
  "Thỏ ăn cà rốt",
  "Chó đá bóng",
  "Gấu trúc nấu cơm",
  "Vịt đội nón lá",
  "Cá heo nhảy qua vòng",
  "Ếch che ô",
  "Khỉ leo cây",
  "Cua chơi đàn",
  "Chim cánh cụt trượt băng",
  "Rùa chạy đua",
  "Chuột ăn phô mai",
  "Hổ uống trà sữa",
  "Bò thổi nến",
  "Cá mập đeo kính",
  "Lợn tắm mưa",
  "Cừu đi ngủ",
  "Ong hái hoa",
  "Rồng phun lửa",
  "Ngựa kéo xe",
  "Sóc cầm ô",
  "Cú mèo đọc sách",
  "Sư tử đội vương miện",
  "Bạch tuộc chơi trống",
  "Cá sấu câu cá",
  "Panda ăn tre",
  "Chó lái ô tô",
  "Thỏ thả diều",
];
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(con|mot|dang|chiec|cai|chu)\b/g, " ")
    .replace(/ +/g, " ")
    .trim();
}
function synonym(s: string) {
  return s.replace(
    /\b(heo|panda|du|oto|choi bong da|dap xe|thoi lua|chay xe dap)\b/g,
    (w) =>
      ({
        heo: "lon",
        panda: "gau truc",
        du: "o",
        oto: "o to",
        "choi bong da": "da bong",
        "dap xe": "di xe dap",
        "thoi lua": "phun lua",
        "chay xe dap": "di xe dap",
      })[w] || w,
  );
}
export function score(word: string, answer: string) {
  const a = normalize(word),
    b = normalize(answer);
  if (a === b) return 100;
  if (synonym(a) === synonym(b)) return 80;
  const keys = new Set(synonym(a).split(" ")),
    guess = new Set(synonym(b).split(" "));
  const hits = [...guess].filter((k) => keys.has(k)).length;
  return hits >= 2 && hits * 2 >= Math.max(keys.size, guess.size) ? 50 : 0;
}
function requireMove(ok: unknown): asserts ok {
  if (!ok) throw Error("Không đúng lượt hoặc đã chốt");
}
function empty(): TeamResult {
  return { answer: "", points: 0, history: [], answers: {}, votes: {} };
}
class Squad {
  score = 0;
  order: string[] = [];
  rotation: string[] = [];
  index = 0;
  step: TeamStep = "draw";
  token = "";
  end = 0;
  extra = false;
  lockedAt = 0;
  result = empty();
  lines: Stroke[] = [];
  drafts: Record<string, string> = {};
  chat: string[] = [];
  submitted = new Set<string>();
  constructor(
    public ids: string[],
    public cfg: Settings,
  ) {}
  get odd() {
    return this.cfg.competition === "consensus";
  }
  get actor() {
    return this.order[this.index];
  }
  get last() {
    return this.index === this.order.length - 1;
  }
  start(now: number) {
    if (!this.rotation.length) this.rotation = shuffle(this.ids);
    const first = this.rotation.pop()!;
    this.order = this.odd
      ? [first, ...shuffle(this.ids.filter((x) => x !== first))]
      : shuffle(this.ids);
    this.index = 0;
    this.extra = false;
    this.lines = [];
    this.result = empty();
    this.chat = [];
    this.drafts = {};
    this.submitted.clear();
    this.enter("draw", now, this.cfg.teamDraw);
  }
  enter(step: TeamStep, now: number, seconds: number) {
    this.step = step;
    this.token = randomUUID();
    this.end = now + seconds * 1000;
  }
  lock(answer: string, now: number) {
    this.result.answer = answer;
    this.lockedAt = now;
    this.enter("locked", now, 0);
  }
  tally(now: number, timeout = false) {
    const { answers, votes } = this.result;
    const counts = new Map<string, number>();
    for (const id of Object.values(votes)) {
      const key = answers[id].trim().toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const high = Math.max(0, ...counts.values());
    if (!timeout && high !== this.ids.length - 1) return;
    const top = [...counts.keys()].filter((x) => counts.get(x) === high);
    if (top.length === 1)
      this.lock(
        Object.values(answers).find((x) => x.trim().toLowerCase() === top[0])!,
        now,
      );
    else if (!this.extra) {
      this.extra = true;
      this.enter("vote", now, 10);
    } else this.lock("", now);
  }
  advance(now: number) {
    const r = this.result;
    if (this.step === "draw") {
      r.history.push({ id: this.actor, lines: this.lines, text: "" });
      this.index++;
      this.enter(
        "guess",
        now,
        !this.odd && this.last ? 20 : this.cfg.teamGuess,
      );
    } else if (this.step === "guess") {
      if (this.odd) {
        for (const id of this.order.slice(1))
          if (this.drafts[id]?.trim()) r.answers[id] = this.drafts[id].trim();
        if (Object.keys(r.answers).length)
          this.enter("vote", now, this.cfg.discussion);
        else this.lock("", now);
      } else {
        const text = this.drafts[this.actor]?.trim() || "";
        r.history.push({ id: this.actor, text, lines: [] });
        if (this.last) this.lock(text, now);
        else {
          this.index++;
          this.lines = [];
          this.enter("draw", now, this.cfg.teamDraw);
        }
      }
    } else if (this.step === "vote") this.tally(now, true);
  }
  move(id: string, name: string, d: any, now: number) {
    requireMove(
      d?.token === this.token && now < this.end && this.step !== "locked",
    );
    if (this.step === "vote") {
      requireMove(id !== this.order[0]);
      if (d.kind === "talk") {
        this.chat = [
          ...this.chat,
          name + " · " + z.string().trim().min(1).max(180).parse(d.text),
        ].slice(-40);
        return;
      }
      requireMove(
        d.kind === "vote" &&
          typeof d.target === "string" &&
          Object.hasOwn(this.result.answers, d.target),
      );
      this.result.votes[id] = d.target;
      this.tally(now);
      return;
    }
    requireMove(d.kind === "save" || d.kind === "submit");
    if (this.step === "draw") {
      requireMove(id === this.actor);
      const a = z.array(stroke).max(300).parse(d.lines);
      requireMove(JSON.stringify(a).length <= 175000);
      this.lines = a;
      if (d.kind === "submit") this.advance(now);
    } else {
      requireMove(
        !this.submitted.has(id) &&
          (this.odd ? id !== this.order[0] : id === this.actor),
      );
      const text = z.string().max(150).parse(d.text);
      this.drafts[id] = text;
      if (d.kind === "submit") {
        requireMove(text.trim());
        this.submitted.add(id);
        if (!this.odd || this.submitted.size === this.ids.length - 1)
          this.advance(now);
      }
    }
  }
}
export class Match {
  teams: Squad[];
  round = 0;
  revealed = false;
  deck = shuffle(words);
  constructor(
    ids: string[],
    public cfg: Settings,
    seats: Record<string, number>,
  ) {
    const error = teamError(ids.length, cfg);
    if (error) throw Error(error);
    const order = shuffle(ids);
    this.teams = Array.from(
      { length: cfg.teams },
      (_, i) => new Squad([], cfg),
    );
    for (const id of order)
      if (seats[id] != null) this.teams[seats[id]].ids.push(id);
    const size = ids.length / cfg.teams;
    if (this.teams.some((t) => t.ids.length > size))
      throw Error("Đội quá đông. Hãy đổi đội hoặc chia lại.");
    for (const id of order)
      if (seats[id] == null)
        this.teams.find((t) => t.ids.length < size)!.ids.push(id);
    this.start();
  }
  get word() {
    return this.deck[this.round - 1];
  }
  get finished() {
    return this.revealed && this.round >= this.cfg.matches;
  }
  start() {
    this.round++;
    this.revealed = false;
    const now = Date.now();
    this.teams.forEach((t) => t.start(now));
  }
  move(id: string, name: string, d: unknown) {
    const t = this.teams.find((t) => t.ids.includes(id));
    requireMove(t && !this.revealed);
    t.move(id, name, d, Date.now());
    this.check();
  }
  tick(now: number) {
    if (this.revealed) return false;
    let changed = false;
    for (const t of this.teams)
      if (t.step !== "locked" && now >= t.end) {
        t.advance(now);
        changed = true;
      }
    this.check();
    return changed;
  }
  check() {
    if (this.revealed || this.teams.some((t) => t.step !== "locked")) return;
    this.revealed = true;
    const fastest = Math.min(
      ...this.teams
        .filter((t) => score(this.word, t.result.answer) >= 80)
        .map((t) => t.lockedAt),
    );
    for (const t of this.teams) {
      const n = score(this.word, t.result.answer);
      t.result.points = n + (n >= 80 && t.lockedAt === fastest ? 20 : 0);
      t.score += t.result.points;
    }
  }
  view(id: string): TeamView {
    const team = this.teams.findIndex((t) => t.ids.includes(id)),
      t = this.teams[team],
      draw = t.step === "draw",
      vote = t.step === "vote";
    return {
      round: this.round,
      token: t.token,
      team,
      order: t.order,
      step: t.step,
      index: t.index,
      end: t.end,
      word: this.revealed
        ? this.word
        : draw && id === t.actor
          ? t.index
            ? t.result.history.at(-1)?.text || "Chưa có câu đoán"
            : this.word
          : "",
      lines: t.odd || id === t.actor ? t.lines : [],
      mine: t.drafts[id] || "",
      answers: vote ? t.result.answers : {},
      votes: vote ? t.result.votes : {},
      chat: vote ? t.chat : [],
      extra: t.extra,
      blocked: t.submitted.has(id),
      boards: this.teams.map((x) => ({
        score: x.score,
        locked: x.step === "locked",
      })),
      results: this.revealed ? this.teams.map((x) => x.result) : undefined,
      finished: this.finished,
    };
  }
}
