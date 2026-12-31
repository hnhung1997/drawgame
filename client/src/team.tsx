import { useState, useEffect } from "react";
import {
  type TeamView,
  type View,
  type Stroke,
  teamNames,
  teamColors,
} from "../../shared/game";
import { send, useRoom } from "./net";
import { Face, Pen } from "./art";
import { Draw, Picture } from "./draw";

export function TeamGame({ v, match: t }: { v: View; match: TeamView }) {
  const offset = useRoom((s) => s.offset);
  const [now, N] = useState(Date.now),
    [text, T] = useState(t.mine),
    [msg, M] = useState(""),
    [lines, L] = useState(t.lines);
  const seconds = Math.max(0, Math.ceil((t.end - now - offset) / 1000));
  const odd = v.cfg.competition === "consensus",
    host = v.host === v.me,
    drawer = t.order[0] === v.me,
    actor = t.order[t.index],
    drawing = t.step === "draw",
    locked = t.step === "locked";
  const guess =
    t.step === "guess" && (odd ? !drawer : actor === v.me) && !t.blocked;
  const player = (id: string) => v.people.find((x) => x.id === id)!;
  const action = (kind: string, data: object = {}) =>
    send("team", { token: t.token, kind, ...data });
  useEffect(() => {
    if (locked) return;
    const timer = setInterval(() => N(Date.now()), 250);
    return () => clearInterval(timer);
  }, [locked]);
  useEffect(() => {
    if (!guess || text === t.mine) return;
    const timer = setTimeout(() => action("save", { text }), 200);
    return () => clearTimeout(timer);
  }, [guess, text]);
  function update(a: Stroke[]) {
    L(a);
    action("save", { lines: a });
  }
  const max = Math.max(...t.boards.map((x) => x.score));
  return (
    <>
      <div className="row">
        <b>
          Vòng {t.round}/{v.cfg.matches}
        </b>
        {t.boards.map((x, i) => (
          <span
            className="teamTag"
            key={i}
            style={{ background: teamColors[i] }}
          >
            Đội {teamNames[i]} · {x.score} đ {x.locked ? "✓" : ""}
          </span>
        ))}
        {host && (
          <button
            onClick={() => {
              if (t.finished || confirm("Kết thúc trận và về phòng chờ?"))
                send("reset");
            }}
          >
            Phòng chờ
          </button>
        )}
      </div>
      {t.results ? (
        <>
          <h2>Từ khóa gốc · {t.word}</h2>
          {t.finished && (
            <div className="box yellow">
              <Pen m="party" />
              <h2>
                Vô địch ·{" "}
                {t.boards
                  .map((b, i) => (b.score === max ? "Đội " + teamNames[i] : ""))
                  .filter(Boolean)
                  .join(" & ")}
              </h2>
            </div>
          )}
          {host && (
            <button
              className="big purple"
              onClick={() => send(t.finished ? "start" : "teamNext")}
            >
              {t.finished ? "Chơi lại" : "Vòng tiếp theo"}
            </button>
          )}
          <div className="columns">
            {t.results.map((r, i) => (
              <section key={i} className="box">
                <h2 style={{ background: teamColors[i] }}>
                  Đội {teamNames[i]} · +{r.points}
                </h2>
                <h2>{r.answer || "Không chốt được đáp án"}</h2>
                {r.history.map((h) => (
                  <div key={h.id}>
                    <p>
                      {player(h.id).name} ·{" "}
                      {h.text || (h.lines.length ? "Vẽ" : "Bỏ lượt")}
                    </p>
                    {!!h.lines.length && <Picture lines={h.lines} />}
                  </div>
                ))}
                {Object.entries(r.answers).map(([id, a]) => (
                  <p key={id}>
                    {player(id).name} · {a} (
                    {Object.values(r.votes).filter((x) => x === id).length}{" "}
                    phiếu)
                  </p>
                ))}
              </section>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="row my-4">
            {t.order.map((id, i) => (
              <div
                key={id}
                style={{
                  background:
                    id === actor && (!odd || drawing)
                      ? teamColors[t.team]
                      : "white",
                }}
                className="teamTag"
              >
                <Face p={player(id)} />
                {i + 1}. {id === v.me ? "Bạn" : player(id).name}
                {!player(id).online ? " (mất mạng)" : ""}
              </div>
            ))}
          </div>
          <h2>
            Đội {teamNames[t.team]}{" "}
            {!locked && (
              <span style={{ color: seconds < 11 ? "#bb1922" : "" }}>
                · {seconds}s
              </span>
            )}
          </h2>
          {locked ? (
            <>
              <Pen m="sleep" />
              <h2>Đã chốt · Chờ các đội khác</h2>
            </>
          ) : drawing && actor === v.me ? (
            <>
              <h2>Vẽ · {t.word}</h2>
              <p>Chỉ dùng hình vẽ, không viết chữ hay tiết lộ đáp án.</p>
              <Draw
                initial={t.lines}
                start={t.end - v.cfg.teamDraw * 1000 - offset}
                onPreview={
                  odd ? (a) => action("save", { lines: a }) : undefined
                }
                onChange={update}
              />
              <button
                className="yellow big my-4"
                onClick={() => action("submit", { lines })}
              >
                Gửi tranh
              </button>
            </>
          ) : t.step === "vote" ? (
            <div className="columns">
              <section className="box">
                <Picture lines={t.lines} />
                <h2>
                  {t.extra ? "Hòa phiếu · Thêm 10 giây" : "Cùng chọn đáp án"}
                </h2>
                {Object.entries(t.answers).map(([id, a]) => (
                  <button
                    key={id}
                    disabled={drawer}
                    aria-pressed={t.votes[v.me] === id}
                    className="ballot"
                    onClick={() => action("vote", { target: id })}
                  >
                    <Face p={player(id)} />
                    <span>
                      {player(id).name}
                      <small>{a}</small>
                    </span>
                    <b>
                      {Object.values(t.votes).filter((x) => x === id).length}{" "}
                      phiếu
                    </b>
                  </button>
                ))}
                <p>
                  {drawer
                    ? "Bạn là người vẽ, chỉ được quan sát."
                    : "Chọn một câu để bỏ phiếu. Bạn có thể đổi phiếu. Đồng thuận sẽ chốt ngay."}
                </p>
              </section>
              <section className="box">
                <h2>Thảo luận trong đội</h2>
                {t.chat.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
                {!drawer && (
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      action("talk", { text: msg });
                      M("");
                    }}
                  >
                    <input
                      className="grow"
                      placeholder="Nhắn cho đội…"
                      maxLength={180}
                      value={msg}
                      onChange={(e) => M(e.target.value)}
                    />
                    <button className="mint">Gửi</button>
                  </form>
                )}
              </section>
            </div>
          ) : (
            <section className="box stack" style={{ maxWidth: 680 }}>
              {guess ? (
                <>
                  <h2>
                    {!odd && t.index === t.order.length - 1
                      ? "Chốt đáp án cuối"
                      : "Bạn đoán là gì?"}
                  </h2>
                  <Picture lines={t.lines} />
                  <input
                    placeholder="Nhập đáp án"
                    value={text}
                    maxLength={150}
                    onChange={(e) => T(e.target.value)}
                  />
                  <button
                    disabled={!text.trim()}
                    className="yellow big"
                    onClick={() => action("submit", { text })}
                  >
                    Gửi đáp án
                  </button>
                </>
              ) : (
                <>
                  <h2>
                    {drawing
                      ? player(actor).name + " đang vẽ"
                      : t.blocked
                        ? "Đã gửi · Chờ đồng đội"
                        : "Đang chờ đoán"}
                  </h2>
                  {odd ? <Picture lines={t.lines} /> : <Pen m="sleep" />}
                </>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
