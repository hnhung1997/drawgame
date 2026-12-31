import { useState, useEffect } from "react";
import {
  type View,
  type Page,
  effects,
  reactions,
  prizes,
  eligible,
} from "../../shared/game";
import { Face, Pen } from "./art";
import { Picture, download, paint } from "./draw";
import { send, socket, warn } from "./net";
export function Reactions({ v }: { v: View }) {
  const [fly, F] = useState<number[]>([]);
  useEffect(() => {
    function pop(i: number) {
      F((a) => [...a.slice(-5), i]);
    }
    socket.on("pop", pop);
    return () => {
      socket.off("pop", pop);
    };
  }, []);
  return (
    <div className="row">
      {reactions.map((s, i) => (
        <button key={s} onClick={() => send("react", i)}>
          {s} {v.counts[i] || ""}
        </button>
      ))}
      <div key={fly.join()} className="fly">
        {fly.map((i) => reactions[i])}
      </div>
    </div>
  );
}
function make(v: View, pages: Page[], title: string) {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d")!;
  c.width = 900;
  c.height = 100 + pages.reduce((n, p) => n + (p.lines.length ? 760 : 255), 0);
  ctx.fillStyle = "#fff9ed";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#252525";
  ctx.font = "bold 32px Nunito";
  ctx.fillText("Vẽ Đi Đừng Ngại! • " + title, 36, 60, 830);
  let y = 100;
  for (const p of pages) {
    ctx.fillStyle = "#ffde59";
    ctx.fillRect(25, y, 850, 55);
    ctx.fillStyle = "#252525";
    ctx.font = "bold 24px Nunito";
    ctx.fillText(
      v.people.find((a) => a.id === p.id)!.name +
        " · " +
        p.fx.map((x) => effects[x]).join(", ") +
        " · 😂 " +
        p.laugh,
      96,
      y + 36,
      750,
    );
    const avatar = avatars.get(p.id);
    if (avatar?.naturalWidth) ctx.drawImage(avatar, 34, y + 2, 51, 51);
    if (p.lines.length) {
      const tmp = document.createElement("canvas");
      tmp.width = 800;
      tmp.height = 600;
      paint(tmp, p.lines);
      ctx.drawImage(tmp, 50, y + 80);
      y += 760;
    } else {
      for (let j = 0; j < p.text.length; j += 40)
        ctx.fillText(p.text.slice(j, j + 40), 50, y + 106 + j, 800);
      y += 255;
    }
  }
  return c;
}
const avatars = new Map<string, HTMLImageElement>();
export function Album({ v }: { v: View }) {
  useEffect(() => {
    const bank = document.querySelectorAll<SVGSVGElement>("[data-avatar] svg");
    bank.forEach((node) => {
      const img = new Image();
      const copy = node.cloneNode(true) as SVGSVGElement;
      copy.setAttribute("height", "100");
      copy.setAttribute("width", "100");
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(copy));
      avatars.set(node.parentElement!.dataset.avatar!, img);
    });
    return () => avatars.clear();
  }, [v.code, v.people.length]);

  const host = v.host === v.me,
    show = v.phase === "REVEALING",
    flat = v.books.flat(),
    [local, L] = useState(0),
    idx = show ? v.index : Math.min(local, flat.length - 1),
    p = flat[idx],
    i = Math.floor(idx / v.total),
    b = v.books[i],
    author = v.people.find((x) => x.id === p.id)!;
  const art = (page: Page) =>
    page.lines.length ? (
      <Picture
        lines={
          v.cfg.mode === 6
            ? b.slice(0, b.indexOf(page) + 1).flatMap((x) => x.lines)
            : page.lines
        }
      />
    ) : (
      <h2>{page.text}</h2>
    );
  const image = () =>
    make(
      v,
      v.cfg.mode === 6
        ? b.map((q, j) => ({
            ...q,
            lines: b.slice(0, j + 1).flatMap((x) => x.lines),
          }))
        : b,
      "Sổ " + (i + 1),
    );
  async function share(copy: boolean) {
    try {
      const blob = await new Promise<Blob>((res, rej) =>
        image().toBlob((b) => (b ? res(b) : rej())),
      );
      if (copy) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        warn("Đã sao chép ảnh");
      } else
        await navigator.share({
          files: [new File([blob], "so.png", { type: "image/png" })],
        });
    } catch {
      warn("Không chia sẻ được. Hãy tải PNG.");
    }
  }
  return (
    <section className="box">
      <div hidden>
        {v.people.map((m) => (
          <span key={m.id} data-avatar={m.id}>
            <Face p={m} />
          </span>
        ))}
      </div>
      <h2>
        Sổ {i + 1} · Trang {(idx % v.total) + 1}/{v.total}
      </h2>
      <div className="row">
        <Face p={author} />
        {author.name} · {Math.ceil(p.time / 1000)}s{" "}
        {p.fx.map((x) => effects[x]).join(" + ")}
      </div>
      <div className="flip" key={idx + "-" + v.start}>
        {p.lines.length ? (
          <Picture
            speed={v.cfg.replay ? v.speed : 0}
            elapsed={show ? Math.max(0, v.now - v.start) : 0}
            lines={
              v.cfg.mode === 6
                ? b.slice(0, b.indexOf(p) + 1).flatMap((x) => x.lines)
                : p.lines
            }
          />
        ) : (
          <h2>{p.text}</h2>
        )}
      </div>
      {show && <Reactions v={v} />}
      {show && host && (
        <div className="row my-4">
          <button onClick={() => send("back")}>Trước</button>
          <button onClick={() => send("again")}>Xem lại</button>
          <button className="yellow" onClick={() => send("next")}>
            Tiếp
          </button>
          <button onClick={() => send("auto")}>
            {v.auto ? "Tạm dừng" : "Tự động"}
          </button>
          {[1, 2, 4].map((n) => (
            <button
              key={n}
              className={n === v.speed ? "mint" : ""}
              onClick={() => send("speed", n)}
            >
              {n}×
            </button>
          ))}
        </div>
      )}
      {!show && (
        <div className="row">
          <button onClick={() => L(Math.max(0, idx - 1))}>Trước</button>
          <button onClick={() => L(Math.min(flat.length - 1, idx + 1))}>
            Trang sau
          </button>
        </div>
      )}
      {b.length === v.total && (
        <details open={idx % v.total === v.total - 1}>
          <summary>Đầu đuôi ra sao?</summary>
          <div className="columns">
            {art(b[0])}
            {art(b.at(-1)!)}
          </div>
          {b.map((q, j) => (
            <details key={j}>
              <summary>
                {j + 1} · {v.people.find((x) => x.id === q.id)?.name}
              </summary>
              {art(q)}
            </details>
          ))}
        </details>
      )}
      <div className="row my-4">
        <button
          onClick={() =>
            download(
              make(
                v,
                [
                  v.cfg.mode === 6
                    ? {
                        ...p,
                        lines: b
                          .slice(0, b.indexOf(p) + 1)
                          .flatMap((x) => x.lines),
                      }
                    : p,
                ],
                "Trang " + (idx + 1),
              ),
            )
          }
        >
          PNG trang
        </button>
        <button onClick={() => download(image())}>PNG sổ</button>
        {!!navigator.share && (
          <button onClick={() => share(false)}>Chia sẻ</button>
        )}
        {!!navigator.clipboard?.write && (
          <button onClick={() => share(true)}>Chép ảnh</button>
        )}
      </div>
    </section>
  );
}
export function Results({ v }: { v: View }) {
  const host = v.me === v.host,
    flat = v.books.flat(),
    person = (i: number) => v.people.find((p) => p.id === flat[i].id)!,
    vote = v.phase === "VOTING";
  const wins = v.awards.flatMap((arr, k) =>
    arr.map((n) => ({ ...flat[+n], lines: [], text: prizes[k] })),
  );
  return (
    <>
      <Pen m={vote ? "proud" : "party"} />
      <h2>{vote ? "Chọn tác phẩm bạn yêu thích" : "Bảo tàng nguệch ngoạc"}</h2>
      {vote ? (
        !v.people.find((x) => x.id === v.me)?.watch &&
        prizes.slice(0, 7).map((title, k) => (
          <div className="box" key={title}>
            <h2>{title}</h2>
            {v.voted.includes(k) ? (
              "Đã ghi nhận"
            ) : (
              <div className="row">
                <select
                  aria-label={title}
                  value=""
                  onChange={(e) => send("vote", { k, i: +e.target.value })}
                >
                  <option disabled value="">
                    Chọn phiếu
                  </option>
                  {flat.map(
                    (p, i) =>
                      p.id !== v.me &&
                      eligible(p, k) &&
                      (![2, 5].includes(k) || i % v.total > 0) &&
                      (k !== 4 ||
                        flat.findIndex((q) => q.id === p.id) === i) && (
                        <option key={i} value={i}>
                          {person(i).name} · Sổ {Math.floor(i / v.total) + 1},
                          trang {(i % v.total) + 1}
                        </option>
                      ),
                  )}
                  <option value="-1">Bỏ qua</option>
                </select>
              </div>
            )}
          </div>
        ))
      ) : (
        <>
          {!wins.length && <p>Chưa có giải nào đủ dữ liệu.</p>}
          {v.awards.map((arr, k) => (
            <div key={k}>
              {k === 0 && <h2>Giải bình chọn</h2>}
              {k === 7 && <h2>Giải tự động</h2>}
              {arr.map((n) => (
                <section key={n} className="box yellow">
                  <h2>{prizes[k]}</h2>
                  <Face p={person(+n)} />
                  {person(+n).name}
                  {k < 7 &&
                    k !== 4 &&
                    (flat[+n].lines.length ? (
                      <Picture lines={flat[+n].lines} />
                    ) : (
                      <p>{flat[+n].text}</p>
                    ))}
                  <button
                    onClick={() => download(make(v, [flat[+n]], prizes[k]))}
                  >
                    PNG giải
                  </button>
                </section>
              ))}
            </div>
          ))}
          <button
            onClick={() =>
              download(
                make(
                  v,
                  wins.length
                    ? wins
                    : v.people
                        .filter((p) => !p.watch)
                        .map((p) => ({
                          ...flat[0],
                          id: p.id,
                          text: "Đã tham gia",
                          lines: [],
                        })),
                  "Kỷ niệm",
                ),
              )
            }
          >
            Chụp kỷ niệm
          </button>
        </>
      )}
      {host && (
        <div className="row my-4">
          {vote ? (
            <button className="yellow" onClick={() => send("close")}>
              Đóng phiếu
            </button>
          ) : (
            <>
              <button className="yellow big" onClick={() => send("start")}>
                Chơi lại
              </button>
              <button onClick={() => send("reset")}>Phòng chờ</button>
              {v.phase === "AWARDS" && (
                <button onClick={() => send("finish")}>Xem album</button>
              )}
            </>
          )}
        </div>
      )}
      <Album v={v} />
    </>
  );
}
