import { z } from "zod";
export const modes =
  "Cổ điển|Tốc độ bàn thờ|Vẽ trong bóng tối|Tay run|Một nét ăn cả|Trí nhớ cá vàng|Vẽ tiếp đi|Đảo ngược|Hỗn loạn toàn tập".split(
    "|",
  );
export const effects =
  "Bình thường|Sâu đo|Tắc kè hoa|Kính lúp|Say xỉn|Hết mực|Thế giới song song|Trời thương|Người tử tế|Tay run|Mất trí nhớ|Một màu thôi|Bút khổng lồ|Không được hối hận|Bút tàng hình|Đảo ngược cuộc đời|Con cưng vũ trụ".split(
    "|",
  );
export const base = [0, 0, 14, 9, 0, 10, 0, 15, 0];
export const book = (i: number, r: number, n: number) => (i - r + n) % n;
const int = (a: number, b: number) => z.number().int().min(a).max(b);
export const profile = z.object({
  name: z.string().trim().min(1).max(24),
  face: int(0, 15),
  hat: int(0, 8),
  bg: int(0, 7),
  mood: int(0, 2),
});
export type Profile = z.infer<typeof profile>;
export const config = z.object({
  competition: z.enum(["classic", "relay", "consensus"]).default("classic"),
  teams: int(2, 8).default(2),
  matches: int(1, 10).default(3),
  teamDraw: int(15, 300).default(60),
  teamGuess: int(10, 120).default(30),
  discussion: int(10, 120).default(30),
  mode: int(0, 8),
  cap: int(3, 12),
  write: int(15, 120),
  draw: int(15, 300),
  guess: int(10, 120),
  rounds: z.union([z.literal(0), int(3, 12)]),
  level: int(1, 4),
  freq: int(0, 100),
  theme: int(0, 14),
  pool: z.array(int(1, 16)).max(16),
  kind: int(0, 3),
  chat: z.boolean(),
  vote: z.boolean(),
  hint: z.boolean(),
  replay: z.boolean(),
  locked: z.boolean(),
  watch: z.boolean(),
});
export const defaults: z.infer<typeof config> = {
  competition: "classic",
  teams: 2,
  matches: 3,
  teamDraw: 60,
  teamGuess: 30,
  discussion: 30,
  mode: 0,
  cap: 12,
  write: 30,
  draw: 90,
  guess: 30,
  rounds: 0,
  level: 2,
  freq: 0,
  theme: 0,
  pool: effects.slice(1).map((_, i) => i + 1),
  kind: 0,
  chat: true,
  vote: true,
  hint: true,
  replay: true,
  locked: false,
  watch: false,
};
export const stroke = z.object({
  tool: int(0, 7),
  color: z.string().regex(/^#[a-f0-9]{6}$/i),
  size: int(1, 80),
  alpha: int(1, 100),
  mirror: z.boolean(),
  t: int(0, 86400000),
  pts: z
    .array(z.tuple([int(0, 800), int(0, 600)]))
    .min(1)
    .max(2000),
});
export type Stroke = z.infer<typeof stroke>;
export type Page = {
  id: string;
  text: string;
  lines: Stroke[];
  fx: number[];
  time: number;
  laugh: number;
  late: boolean;
};
export const prizes =
  "Họa sĩ quốc dân|Picasso hệ lỗi|Thánh suy diễn|Người phá hủy cốt truyện|Huyền thoại nguệch ngoạc|Nhà tiên tri|Vượt lên số phận|Cây hài của phòng|Rùa nghệ thuật|Con cưng của vũ trụ|Nghiệp quật không trượt".split(
    "|",
  );
export const good = (x: number) => [7, 8, 16].includes(x);
export function eligible(p: Page, k: number) {
  return [0, 1, 6].includes(k)
    ? !!p.lines.length && (k !== 6 || p.fx.some((x) => !good(x)))
    : [2, 5].includes(k)
      ? !!p.text
      : true;
}
export type Player = Profile & {
  id: string;
  online: boolean;
  ready: boolean;
  watch: boolean;
  done: boolean;
};
export type View = {
  seats?: Record<string, number>;
  match?: TeamView;
  code: string;
  me: string;
  host: string;
  people: Player[];
  cfg: typeof defaults;
  chat: string[];
  phase: string;
  round: number;
  total: number;
  now: number;
  end: number;
  start: number;
  fx: number[];
  draft: Page;
  prev?: Page;
  books: Page[][];
  index: number;
  speed: number;
  auto: boolean;
  awards: string[][];
  voted: number[];
  counts: number[];
  turn: string;
};
export const reactions = Array.from("😂😭💀🤡❤🤯🔥💩🫡🏆");
export const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export function ink(s: Stroke) {
  const a = s.pts,
    b = a.at(-1)!,
    [x, y] = a[0],
    w = Math.abs(x - b[0]),
    h = Math.abs(y - b[1]);
  return Math.max(
    s.size,
    s.tool === 4
      ? 800
      : s.tool === 6
        ? 2 * (w + h)
        : s.tool === 7
          ? (Math.PI * (w + h)) / 2
          : s.tool === 5
            ? Math.hypot(w, h)
            : a
                .slice(1)
                .reduce(
                  (n, [x, y], i) => n + Math.hypot(x - a[i][0], y - a[i][1]),
                  0,
                ),
  );
}
export const descriptions = [
  "Vẽ tự do",
  "Bút của bạn vừa tiến hóa thành một con sâu!",
  "Bạn không chọn màu, màu chọn bạn!",
  "Tầm nhìn hạn chế, trí tưởng tượng vô hạn!",
  "Trái Đất đang quay hay bàn tay bạn đang run?",
  "Nhà tài trợ đã cắt ngân sách mỹ thuật!",
  "Một tay vẽ, hai thế giới cùng chịu trận!",
  "Nhân phẩm hôm nay hơi cao đó nha! +15 giây",
  "Chúc mừng! Hôm nay bạn được làm người bình thường.",
  "Tay rung nhẹ theo độ khó",
  "Nhớ câu trong 5 giây",
  "Chỉ một màu mực",
  "Bút dày ít nhất 32",
  "Không thể hoàn tác hay tẩy",
  "Nét biến mất sau 2 giây",
  "Bút đi ngược chiều ngang",
  "Chọn quà trước khi vẽ!",
];
export const compatible = (mode: number, x: number, others: number[] = []) =>
  ![base[mode], ...others].includes(x) &&
  !(
    {
      2: [3, 10],
      3: [1],
      4: [5, 13, 14],
      5: [14],
      6: [10, 14],
      7: [6],
    } as Record<number, number[]>
  )[mode]?.includes(x) &&
  ![
    [1, 9],
    [2, 11],
    [3, 14],
    [6, 15],
    [7, 16],
    [10, 14],
    [5, 13],
    [8, 16],
  ].some((pair) => pair.includes(x) && others.some((o) => pair.includes(o))) &&
  (!others.length ||
    (![8, 16].includes(x) && !others.some((o) => o === 8 || o === 16)));
export const teamNames = [
  "Đỏ",
  "Xanh",
  "Vàng",
  "Tím",
  "Cam",
  "Hồng",
  "Mint",
  "Nâu",
];
export const teamColors = [
  "#ff9d96",
  "#89cff0",
  "#ffde59",
  "#b8a1ff",
  "#ffb26d",
  "#ffbad6",
  "#86e3ce",
  "#dcb493",
];
export function teamError(n: number, c: typeof defaults) {
  const odd = c.competition === "consensus",
    size = n / c.teams;
  if (
    !Number.isInteger(size) ||
    size < 3 ||
    size > 12 ||
    size % 2 !== Number(odd)
  )
    return (
      "Cần " +
      c.teams +
      " đội bằng nhau, mỗi đội " +
      (odd ? "3, 5, 7, 9 hoặc 11" : "4, 6, 8, 10 hoặc 12") +
      " người."
    );
  return "";
}
export type TeamStep = "draw" | "guess" | "vote" | "locked";
export type TeamResult = {
  answer: string;
  points: number;
  history: { id: string; text: string; lines: Stroke[] }[];
  answers: Record<string, string>;
  votes: Record<string, string>;
};
export type TeamView = {
  round: number;
  token: string;
  team: number;
  order: string[];
  step: TeamStep;
  index: number;
  end: number;
  word: string;
  lines: Stroke[];
  mine: string;
  answers: Record<string, string>;
  votes: Record<string, string>;
  chat: string[];
  extra: boolean;
  blocked: boolean;
  boards: { score: number; locked: boolean }[];
  results?: TeamResult[];
  finished: boolean;
};
