import { sayings } from "../../shared/content";
import { beep } from "./sound";
import { Album, Reactions, Results } from "./album";
import { suggest } from "../../shared/content";
import { Wheel } from "./wheel";
import { descriptions } from "../../shared/game";
import { useEffect, useState } from "react";
import { type View, type Stroke, effects, pick } from "../../shared/game";
import { Draw, Picture } from "./draw";
import { useRoom, send } from "./net";
import { Pen, Face } from "./art";
export function Play({ v }: { v: View }) {
  const offset = useRoom((s) => s.offset),
    me = v.people.find((p) => p.id === v.me)!,
    host = v.me === v.host;
  const [text, T] = useState(v.draft.text),
    [lines, L] = useState(v.draft.lines),
    [time, N] = useState(Date.now() + offset);
  const sec = Math.max(0, Math.ceil((v.end - time) / 1000)),
    draw = v.phase === "DRAWING",
    write = v.phase === "WRITING";
  const data = { text, lines, turn: v.turn };
  useEffect(() => {
    if (v.books.length) return;
    const id = setInterval(() => N(Date.now() + offset), 150);
    return () => clearInterval(id);
  }, [offset, v.books.length]);
  useEffect(() => {
    if (!me.done && !me.watch && (draw || write || v.phase === "GUESSING")) {
      const t = setTimeout(() => send("draft", data), 180);
      return () => clearTimeout(t);
    }
  }, [lines, text, me.done, v.phase]);
  useEffect(() => {
    if (sec > 0 && sec <= 10 && !me.done && v.phase !== "SPINNING") beep(620);
  }, [sec]);
  const active = v.people.filter((p) => !p.watch);
  const page = v.books.flat()[v.index];
  return (
    <>
      <div className="row">
        <b>
          Lượt {v.round + 1}/{v.total} · Đã nộp{" "}
          {active.filter((p) => p.done).length}/{active.length}
        </b>
        {host && (
          <details>
            <summary>Quản lý phòng</summary>
            {v.people
              .filter((x) => x.id !== v.me && x.online)
              .map((x) => (
                <div className="row" key={x.id}>
                  {x.name}
                  {!x.watch && (
                    <button onClick={() => send("host", x.id)}>
                      Chuyển quyền
                    </button>
                  )}
                  <button onClick={() => send("kick", x.id)}>Mời ra</button>
                </div>
              ))}
          </details>
        )}
        {host && (
          <button
            onClick={() => {
              if (confirm("Về phòng chờ?")) send("reset");
            }}
          >
            Kết thúc
          </button>
        )}
      </div>
      {page ? (
        v.phase !== "REVEALING" ? (
          <Results v={v} />
        ) : (
          <Album v={v} />
        )
      ) : ["STARTING", "ROUND_TRANSITION"].includes(v.phase) ? (
        <>
          <Pen m="proud" />
          <h2>Chuyền sổ nào…</h2>
        </>
      ) : (
        <>
          <h2 style={{ color: sec <= 10 ? "#c02332" : "" }}>
            {sec <= 10 && v.phase !== "SPINNING" && <Pen m="panic" />}
            {sec}s{" "}
            {sec <= 10 && v.phase !== "SPINNING" && "Còn cứu được không đó?"}
          </h2>
          <progress
            style={{ width: "80%" }}
            max={Math.max(1, v.end - v.start)}
            value={Math.max(0, v.end - time)}
          />
          {me.watch || me.done ? (
            <>
              <p>
                <Pen m="sleep" />
                <Face p={me} />
              </p>
              <h2>
                {me.watch
                  ? "Đợi mở sổ nhé!"
                  : sayings[Math.floor(time / 4500) % 100]}
              </h2>
              <Reactions v={v} />
            </>
          ) : (
            <>
              {v.phase === "SPINNING" ? (
                <Wheel fx={v.fx} elapsed={time - v.start} />
              ) : (
                <>
                  {draw ? (
                    <>
                      {v.fx.includes(16) && v.fx.includes(0) && (
                        <p>Ý tưởng thêm · {v.draft.text}</p>
                      )}
                      {v.fx.map((x) => (
                        <p key={x}>
                          {effects[x]} · {descriptions[x]}
                        </p>
                      ))}
                      <h2>
                        {v.cfg.mode === 6
                          ? "Thêm chi tiết vào tranh"
                          : v.fx.includes(10) && time - v.start >= 5000
                            ? "Câu đã biến mất!"
                            : "Vẽ · " + v.prev?.text}
                      </h2>
                      <Draw
                        initial={lines}
                        under={v.prev?.lines}
                        start={v.start - offset}
                        seed={v.start}
                        fx={v.fx}
                        one={v.cfg.mode === 4}
                        level={
                          v.cfg.mode === 8
                            ? Math.min(4, v.round + 1)
                            : v.cfg.level
                        }
                        onChange={L}
                      />
                    </>
                  ) : (
                    <section className="box stack" style={{ maxWidth: 650 }}>
                      <h2>
                        {write
                          ? "Viết một câu thật vui!"
                          : "Đoán xem tranh vẽ gì?"}
                      </h2>
                      {!write && <Picture lines={v.prev?.lines || []} />}
                      <textarea
                        maxLength={150}
                        value={text}
                        onChange={(e) => T(e.target.value)}
                        placeholder="Câu của bạn…"
                      />
                      <div className="row">
                        {text.length}/150{" "}
                        {write && v.cfg.hint && (
                          <button onClick={() => T(suggest(v.cfg.theme))}>
                            Đổi gợi ý
                          </button>
                        )}
                        <button onClick={() => T("")}>Xóa</button>
                      </div>
                    </section>
                  )}
                  <button
                    className="yellow big"
                    style={{ margin: 14 }}
                    disabled={!draw && !text.trim()}
                    onClick={() => send("submit", data)}
                  >
                    Hoàn thành
                  </button>
                </>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
