import { beep } from "./sound";
import { useEffect, useState } from "react";
import { effects, descriptions } from "../../shared/game";
import { colors, Pen } from "./art";
import { send } from "./net";
export function Wheel({
  fx,
  elapsed,
  gift,
}: {
  fx: number[];
  elapsed: number;
  gift?: (n: number) => void;
}) {
  const [go, G] = useState(false),
    [done, D] = useState(false);
  const x = fx.includes(16) ? 16 : fx.at(-1) || 8;
  useEffect(() => {
    if (!go || done) return;
    const timers = Array.from({ length: 19 }, (_, i) =>
      setTimeout(() => beep(950, 0.05), i * i * 10),
    );
    return () => timers.forEach(clearTimeout);
  }, [go, done]);
  useEffect(() => {
    if (elapsed >= 1200) G(true);
    if (elapsed >= 5050) D(true);
  }, [elapsed]);
  return (
    <>
      <h2>Vòng quay nghiệp chướng</h2>
      <b style={{ color: "#c42c38", fontSize: 28 }}>▼</b>
      <svg
        style={{
          width: "min(75vw,340px)",
          margin: "auto",
          transform: "rotate(" + (go ? 1800 - (x - 1) * 22.5 : 0) + "deg)",
          transition: "transform 3.7s cubic-bezier(.4,0,.12,1)",
        }}
        viewBox="-110 -110 220 220"
      >
        {effects.slice(1).map((e, i) => (
          <g key={e} transform={"rotate(" + i * 22.5 + ")"}>
            <path
              d="M0 0L-19.51 -98.08A100 100 0 0 1 19.51 -98.08Z"
              fill={colors[i % 6]}
              stroke="black"
            />
            <text textAnchor="middle" y="-69">
              {i + 1}
            </text>
            <circle cy="-92" r="3" fill="white" />
          </g>
        ))}
        <circle r="18" fill="white" stroke="black" />
      </svg>
      <Pen m="spin" />
      {!go ? (
        <button className="yellow big" onClick={() => G(true)}>
          QUAY ĐI!
        </button>
      ) : done ? (
        <>
          <h2>{effects[x]}</h2>
          {descriptions[x]}
          {fx.at(-1) === 16 && (
            <div className="row">
              {[7, 8, 0].map((i, j) => (
                <button
                  key={i}
                  onClick={() => (gift ? gift(i) : send("gift", i))}
                >
                  {["+15 giây", "Miễn thử thách", "Gợi ý"][j]}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p>Vẽ đẹp hay không còn tùy nhân phẩm!</p>
      )}
    </>
  );
}
