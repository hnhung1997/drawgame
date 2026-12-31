import { teamError, teamNames, teamColors } from "../../shared/game";
import { rules, themes } from "../../shared/content";
import { compatible } from "../../shared/game";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { type View, modes, effects } from "../../shared/game";
import { send, warn } from "./net";
import { Face } from "./art";
export function Lobby({ v }: { v: View }) {
  const [msg, M] = useState(""),
    host = v.me === v.host,
    c = v.cfg,
    url = location.origin + "/?room=" + v.code;
  const classic = c.competition === "classic";
  const issue = classic ? "" : teamError(v.people.length, c);
  function change(p: Partial<typeof c>) {
    send("config", { ...c, ...p });
  }
  return (
    <>
      <h2>
        Phòng của {v.people.find((x) => x.id === v.host)?.name} ·{" "}
        <strong>{v.code}</strong>
      </h2>
      <div className="row">
        <QRCodeSVG value={url} size={104} />
        {[v.code, url].map((x, i) => (
          <button
            key={x}
            onClick={() =>
              navigator.clipboard
                ? navigator.clipboard.writeText(x).then(
                    () => warn("Đã sao chép"),
                    () => warn(x),
                  )
                : warn(x)
            }
          >
            {i ? "Sao chép liên kết" : "Sao chép mã"}
          </button>
        ))}
      </div>
      <div className="columns">
        <section className="box">
          <h2>
            {v.people.length}/
            {classic ? c.cap : c.teams * (c.competition === "relay" ? 12 : 11)}{" "}
            họa sĩ
          </h2>
          {v.people.map((p) => (
            <div key={p.id} className="row">
              <span className={p.ready ? "dance" : ""}>
                <Face p={p} />
              </span>
              {p.id === v.host ? "♛ " : ""}
              {p.name}{" "}
              {!classic && v.seats?.[p.id] != null && (
                <b style={{ background: teamColors[v.seats[p.id]] }}>
                  Đội {teamNames[v.seats[p.id]]}
                </b>
              )}{" "}
              {p.online ? (p.ready ? "✓" : "…") : "Mất mạng"}
              {host && p.id !== v.me && (
                <>
                  <button
                    title="Chuyển quyền"
                    onClick={() => send("host", p.id)}
                  >
                    ♛
                  </button>
                  <button title="Mời ra" onClick={() => send("kick", p.id)}>
                    ×
                  </button>
                </>
              )}
            </div>
          ))}
          {!classic && (
            <>
              <h2>Chọn đội của bạn</h2>
              <div className="row">
                {teamNames.slice(0, c.teams).map((x, i) => (
                  <button
                    key={x}
                    style={{ background: teamColors[i] }}
                    onClick={() => send("seat", i)}
                  >
                    {x} ·{" "}
                    {Object.values(v.seats || {}).filter((j) => j === i).length}
                  </button>
                ))}
                <button onClick={() => send("seat", -1)}>Tự xếp</button>
                {host && (
                  <button onClick={() => send("shuffle")}>
                    Chia ngẫu nhiên
                  </button>
                )}
              </div>
              <p>
                {issue || "Máy chủ sẽ xếp những bạn chưa chọn đội khi bắt đầu."}
              </p>
            </>
          )}
          {classic && (
            <p>
              {v.people.length >= 3
                ? "Đủ người rồi, quậy thôi!"
                : "Cần ít nhất 3 người"}
            </p>
          )}
          <div className="row">
            <button className="mint" onClick={() => send("ready")}>
              Sẵn sàng
            </button>
            {host && (
              <button
                className="yellow big"
                disabled={!!issue}
                onClick={() => send("start")}
              >
                Bắt đầu
              </button>
            )}
          </div>
          {c.chat && (
            <>
              <div
                style={{
                  maxHeight: 180,
                  overflow: "auto",
                  overflowWrap: "anywhere",
                }}
              >
                {v.chat.map((x, i) => (
                  <p key={i}>{x}</p>
                ))}
              </div>
              <form
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  send("chat", msg);
                  M("");
                }}
              >
                <input
                  className="grow"
                  placeholder="Trò chuyện…"
                  value={msg}
                  maxLength={200}
                  onChange={(e) => M(e.target.value)}
                />
                <button>Gửi</button>
                <button type="button" onClick={() => send("chat", "😂")}>
                  😂
                </button>
              </form>
            </>
          )}
        </section>
        <fieldset className="box" disabled={!host}>
          <h2>Luật phòng</h2>
          <label>
            Thể lệ
            <select
              value={c.competition}
              onChange={(e) =>
                change({ competition: e.target.value as typeof c.competition })
              }
            >
              <option value="classic">Chuyền sổ cũ</option>
              <option value="relay">Tam Sao Thất Bản</option>
              <option value="consensus">Đồng Tâm Hiệp Lực</option>
            </select>
          </label>
          {!classic ? (
            <>
              <p className="box mint">
                {c.competition === "relay"
                  ? "Đội chẵn · 4–12 bạn. Vẽ và đoán lần lượt. Người cuối có 20 giây chốt đáp án."
                  : "Đội lẻ · 3–11 bạn. Một bạn vẽ, cả đội đoán riêng rồi thảo luận và bỏ phiếu. Người vẽ chỉ quan sát."}
              </p>
              {(
                [
                  "teams",
                  "matches",
                  "teamDraw",
                  "teamGuess",
                  "discussion",
                ] as const
              ).map((k, i) =>
                k === "discussion" && c.competition === "relay" ? null : (
                  <label key={k}>
                    {
                      [
                        "Số đội",
                        "Số vòng",
                        "Vẽ (giây)",
                        "Đoán (giây)",
                        "Thảo luận (giây)",
                      ][i]
                    }
                    <select
                      value={c[k]}
                      onChange={(e) => change({ [k]: +e.target.value })}
                    >
                      {[
                        [2, 3, 4, 5, 6, 7, 8],
                        [1, 3, 5, 7, 10],
                        [15, 30, 60, 90, 120],
                        [10, 15, 30, 60],
                        [10, 20, 30, 60],
                      ][i].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                ),
              )}
              <p>
                Đúng +100 · Đồng nghĩa +80 · Đúng một phần +50 · Đúng nhanh nhất
                +20
              </p>
              <label>
                Khóa phòng
                <input
                  type="checkbox"
                  checked={c.locked}
                  onChange={() => change({ locked: !c.locked })}
                />
              </label>
            </>
          ) : (
            <>
              <select
                aria-label="Chế độ"
                value={c.mode}
                onChange={(e) => change({ mode: +e.target.value })}
              >
                {modes.map((x, i) => (
                  <option key={x} value={i}>
                    {x}
                  </option>
                ))}
              </select>
              <div className="box mint">
                <Face p={{ ...v.people[0], face: c.mode }} />
                <b>{modes[c.mode]}</b>
                <p>{rules[c.mode]}</p>
                <small>
                  3–{c.cap} bạn · Mức {c.level}/4 · khoảng{" "}
                  {Math.ceil(
                    ((c.mode === 1 ? 15 : c.draw) *
                      (c.rounds || v.people.length)) /
                      60,
                  )}{" "}
                  phút · {c.pool.filter((x) => compatible(c.mode, x)).length} ô
                  hợp lệ
                </small>
              </div>
              <details>
                <summary>Khám phá 9 chế độ</summary>
                <div className="stack">
                  {modes.map((name, i) => (
                    <button
                      key={name}
                      className={i === c.mode ? "yellow" : ""}
                      onClick={() => change({ mode: i })}
                    >
                      <Face p={{ ...v.people[0], face: i }} />
                      {name}
                      <small>{rules[i]}</small>
                      <small>
                        3–{c.cap} người · {[1, 3, 3, 2, 4, 2, 1, 3, 4][i]}/4 ·{" "}
                        {i === 1 ? "15" : c.draw}s vẽ
                      </small>
                      <small>
                        {c.pool
                          .filter((x) => compatible(i, x))
                          .map((x) => effects[x])
                          .join(" · ")}
                      </small>
                    </button>
                  ))}
                </div>
              </details>
              <label>
                Chủ đề
                <select
                  value={c.theme}
                  onChange={(e) => change({ theme: +e.target.value })}
                >
                  {themes.map((x, i) => (
                    <option key={x} value={i}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <details>
                <summary>Vòng quay · {c.freq}%</summary>
                <label>
                  Tần suất
                  <select
                    value={c.freq}
                    onChange={(e) => change({ freq: +e.target.value })}
                  >
                    {[0, 25, 50, 75, 100].map((n) => (
                      <option value={n} key={n}>
                        {n}%
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Độ khó
                  <select
                    value={c.level}
                    onChange={(e) => change({ level: +e.target.value })}
                  >
                    {[
                      "Nhẹ nhàng",
                      "Bình thường",
                      "Hỗn loạn",
                      "Hủy diệt tình bạn",
                    ].map((s, i) => (
                      <option value={i + 1} key={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <select
                  value={c.kind}
                  onChange={(e) => change({ kind: +e.target.value })}
                >
                  {[
                    "Riêng từng người",
                    "Chung cả phòng",
                    "Chỉ bất lợi",
                    "Chỉ thưởng",
                  ].map((s, i) => (
                    <option value={i} key={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {effects.map(
                  (s, i) =>
                    i > 0 && (
                      <label key={i}>
                        {s}
                        <input
                          type="checkbox"
                          checked={c.pool.includes(i)}
                          onChange={() =>
                            change({
                              pool: c.pool.includes(i)
                                ? c.pool.filter((x) => x !== i)
                                : [...c.pool, i],
                            })
                          }
                        />
                      </label>
                    ),
                )}
              </details>
              {(["cap", "write", "draw", "guess", "rounds"] as const).map(
                (k, i) => (
                  <label key={k}>
                    {
                      [
                        "Sức chứa",
                        "Viết (giây)",
                        "Vẽ (giây)",
                        "Đoán (giây)",
                        "Lượt (0 = tự động)",
                      ][i]
                    }
                    <input
                      type="number"
                      key={c[k]}
                      defaultValue={c[k]}
                      onBlur={(e) => {
                        if (+e.target.value !== c[k])
                          change({ [k]: +e.target.value });
                        e.target.value = String(c[k]);
                      }}
                    />
                  </label>
                ),
              )}
              {(
                ["hint", "vote", "chat", "replay", "locked", "watch"] as const
              ).map((k, i) => (
                <label key={k}>
                  {
                    [
                      "Gợi ý",
                      "Bình chọn",
                      "Chat",
                      "Phát lại",
                      "Khóa phòng",
                      "Khán giả",
                    ][i]
                  }
                  <input
                    type="checkbox"
                    checked={c[k]}
                    onChange={() => change({ [k]: !c[k] })}
                  />
                </label>
              ))}
            </>
          )}
        </fieldset>
      </div>
    </>
  );
}
