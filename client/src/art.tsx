import type { Profile } from "../../shared/game";
export const colors = [
  "#FFDE59",
  "#FF8FAB",
  "#B8A1FF",
  "#86E3CE",
  "#89CFF0",
  "#FF9F43",
  "#fff9ed",
  "#ffffff",
];
export const names =
  "Mèo béo|Vịt ngơ|Gà cận|Ếch suy tư|Chó nón lá|Cá mập|Heo kính|Capybara|Thỏ cáu|Khủng long|Bánh mì|Trà sữa|Tẩy ngủ|Bạch tuộc|Chuối cười|Bút Ngố".split(
    "|",
  );
export function Face({ p }: { p: Profile }) {
  const i = p.face,
    c = colors[[5, 0, 7, 3, 5, 4, 1, 5, 7, 3, 0, 6, 1, 2, 0, 0][i]];
  const ears = [
    "M17 42L15 11 42 28M58 28L85 11 83 42",
    "",
    "M35 27Q17 4 45 12Q58 -9 63 23",
    "M21 38a16 16 0 1 1 26 -9 M53 29a16 16 0 1 1 26 9",
    "M35 25Q0 8 8 65L25 60M65 25Q100 8 92 65L75 60",
    "M38 31L65 5 64 34",
    "M24 37L10 14 43 24M57 24L90 14 76 37",
    "M21 36a12 12 0 1 1 20 -10M59 26a12 12 0 1 1 20 10",
    "M29 40Q5 -21 40 9L47 31M53 31Q75 -25 79 17L68 40",
    "M24 33L24 9 42 25 57 6 60 26 87 20 78 40",
    "",
    "M59 31L72 4H79L67 32",
    "",
    "M18 62Q-1 98 30 80Q40 100 50 80Q65 100 70 80Q100 98 82 62",
  ];
  return (
    <svg
      className="face"
      aria-label={names[i]}
      viewBox="0 0 100 100"
      stroke="#252525"
      strokeWidth="3"
      strokeLinejoin="round"
      fill={c}
    >
      <circle cx="50" cy="50" r="48" fill={colors[p.bg]} />
      <path d={ears[i]} fill={i === 2 ? "tomato" : c} />
      {i === 14 ? (
        <path d="M12 36Q57 70 72 10L82 12Q100 95 25 83Z" />
      ) : [10, 11, 12, 15].includes(i) ? (
        <rect x="20" y="18" width="60" height="69" rx={i === 10 ? 28 : 10} />
      ) : (
        <ellipse cx="50" cy="55" rx="39" ry="32" />
      )}
      {i === 11 && (
        <path
          strokeDasharray="1 10"
          strokeLinecap="round"
          strokeWidth="7"
          d="M29 77h45"
        />
      )}
      <path
        stroke="#ff7893"
        strokeWidth="7"
        strokeLinecap="round"
        d="M23 60h6m42 0h6"
      />
      <g className="eyes" fill="#252525">
        {[35, 65].map((x) => (
          <ellipse key={x} cx={x} cy="48" rx="3" ry={i === 12 ? 1 : 5} />
        ))}
      </g>
      <path
        fill={i === 1 ? "orange" : "pink"}
        d={
          p.mood === 1
            ? "M42 68Q50 55 58 68"
            : p.mood === 2
              ? "M45 62a5 6 0 1 0 10 0a5 6 0 1 0 -10 0"
              : i === 1 || i === 6
                ? "M36 63Q50 50 64 63Q50 76 36 63Z"
                : "M41 61Q50 76 59 61Z"
        }
      />
      <path
        fill="#ffde59"
        d={
          [
            "",
            "M20 29Q43 -14 70 22L88 29Z",
            "M22 45h23v10H22ZM55 45h23v10H55ZM45 47h10",
            "M50 80L32 70V91L68 70V91Z",
            "M50 63Q37 50 26 70Q50 78 74 70Q63 50 50 63",
            "M28 29L19 6 40 17 50 2 61 17 80 6 72 29Z",
            "M5 34L50 4 95 34Z",
            "M10 45C10 -4 90 -4 90 45H98V67H85V44M10 45H2V67H15V44",
            "M20 30L45 34 35 6Z",
          ][p.hat || ([2, 6].includes(i) ? 2 : i === 4 ? 6 : 0)]
        }
      />
    </svg>
  );
}
export function Pen({ m = "" }: { m?: string }) {
  return (
    <svg
      viewBox="0 0 160 190"
      className={"pen " + m}
      aria-label={"Bút Ngố " + m}
      stroke="#252525"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <g transform="rotate(12 80 90)">
        <path d="M50 106Q8 121 12 65M110 106Q150 121 143 60M64 140L50 169H39M97 140L111 161H125" />
        <path fill="#ff8fab" d="M42 62V26Q42 9 60 9H100Q118 9 118 26V62" />
        <path fill="#ffde59" d="M42 49H118V132L80 178 42 132Z" />
        <path fill="#ffe3bf" d="M42 132L60 125 80 133 99 125 118 132 80 178Z" />
        <path fill="#252525" d="M67 163H93L80 178Z" />
        <rect x="39" y="36" width="82" height="17" rx="6" fill="#86e3ce" />
        <g className="eyes">
          {m === "sleep" ? (
            <path d="M53 82q11 12 22 0M85 82q11 12 22 0" />
          ) : (
            [64, 96].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="82" rx="13" ry="17" fill="white" />
                <circle cx={x - 2} cy="84" r="6" fill="black" />
              </g>
            ))
          )}
        </g>
        <path stroke="hotpink" strokeWidth="8" d="M50 102h8m44 0h8" />
        <path
          fill="pink"
          d={
            ["panic", "spin", "lost"].includes(m)
              ? "M74 110a6 7 0 1 0 12 0a6 7 0 1 0 -12 0"
              : "M69 105H91Q80 132 69 105Z"
          }
        />
        {["lost", "cry", "panic"].includes(m) && (
          <path fill="#89cff0" d="M123 63Q103 88 123 89Q142 88 123 63Z" />
        )}
        {["proud", "party"].includes(m) && (
          <path fill="#ffde59" d="M56 24L49 3 68 15 80 0 92 15 111 3 103 24Z" />
        )}
        {m === "sleep" && (
          <text strokeWidth={1} fill="black" x="125" y="40">
            Zz
          </text>
        )}
      </g>
    </svg>
  );
}
