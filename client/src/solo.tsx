import { useState, useEffect } from "react";
import {
  modes,
  base,
  effects,
  compatible,
  pick,
  descriptions,
} from "../../shared/game";
import { suggest, rules } from "../../shared/content";
import { Wheel } from "./wheel";
import { Draw } from "./draw";
export function Solo() {
  const [spin, W] = useState(0);
  const [mode, M] = useState(0),
    [x, X] = useState(0),
    [time, T] = useState(false),
    [start, S] = useState(Date.now),
    [now, N] = useState(Date.now),
    [text, P] = useState(() => suggest());
  useEffect(() => {
    const id = setInterval(() => N(Date.now()), 200);
    return () => clearInterval(id);
  }, []);
  const fx = [base[mode], x].filter(Boolean),
    sec =
      (mode === 1 ? 15 : 90) +
      (x === 7 ? 15 : 0) -
      Math.floor((now - start) / 1000),
    allowed = effects.map((_, i) => i).filter((i) => i && compatible(mode, i));
  useEffect(() => {
    if (spin && now - spin >= 7000) {
      S(Date.now());
      W(0);
    }
  }, [spin, now]);
  if (spin)
    return <Wheel fx={[x]} elapsed={now - spin} gift={(n) => X(n || 8)} />;
  return (
    <>
      <div className="row">
        <select
          value={mode}
          onChange={(e) => {
            M(+e.target.value);
            X(0);
            S(Date.now());
          }}
        >
          {modes.map((x, i) => (
            <option key={x} value={i}>
              {x}
            </option>
          ))}
        </select>
        <select
          value={x}
          onChange={(e) => {
            X(+e.target.value);
            S(Date.now());
          }}
        >
          {[0, ...allowed].map((i) => (
            <option key={i} value={i}>
              {effects[i]}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            X(pick(allowed));
            W(Date.now());
          }}
        >
          Quay thử
        </button>
        <button
          onClick={() => {
            P(suggest());
            S(Date.now());
          }}
        >
          Đổi câu
        </button>
        <label>
          Hẹn giờ
          <input
            type="checkbox"
            checked={time}
            onChange={() => {
              T(!time);
              S(Date.now());
            }}
          />
        </label>
      </div>
      <p>
        {rules[mode]} · {descriptions[x]}
      </p>
      <h2>
        {fx.includes(10) && now - start > 5000 ? "Nhớ chưa nào?" : text}{" "}
        {time && Math.max(0, sec) + "s"}
      </h2>
      <div inert={time && sec <= 0}>
        <Draw
          key={start}
          start={start}
          fx={fx}
          one={mode === 4}
          onChange={() => {}}
        />
      </div>
    </>
  );
}
