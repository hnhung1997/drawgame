import { useState, useRef, useEffect, type PointerEvent } from "react";
import { type Stroke, ink } from "../../shared/game";
import { warn } from "./net";
export const palette =
  "252525 595959 979797 cccccc ffffff 83382a f45252 ff8fab ed2476 ff9922 ffde59 fbe2bb 137455 48b335 86e3ce cbec58 1264bf 89cff0 00a6ab 252579 8323ab b8a1ff 734b32 bc8158"
    .split(" ")
    .map((x) => "#" + x);
function fill(c: CanvasRenderingContext2D, x: number, y: number) {
  const { width: w, height: h } = c.canvas,
    img = c.getImageData(0, 0, w, h),
    d = new Uint32Array(img.data.buffer),
    i = Math.min(w - 1, x) + Math.min(h - 1, y) * w,
    old = d[i];
  c.save();
  c.resetTransform();
  c.fillRect(0, 0, 1, 1);
  const color = new Uint32Array(c.getImageData(0, 0, 1, 1).data.buffer)[0];
  c.restore();
  if (old !== color) {
    const q = [i];
    d[i] = color;
    function add(j: number) {
      if (d[j] === old) {
        q.push(j);
        d[j] = color;
      }
    }
    while (q.length) {
      const j = q.pop()!;
      if (j % w) add(j - 1);
      if (j % w < w - 1) add(j + 1);
      add(j - w);
      add(j + w);
    }
  }
  c.putImageData(img, 0, 0);
}
export function paint(
  canvas: HTMLCanvasElement,
  lines: Stroke[],
  background?: HTMLCanvasElement,
) {
  const c = canvas.getContext("2d", { willReadFrequently: true })!,
    scale = canvas.width / 800;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = "white";
  c.fillRect(0, 0, 800, 600);
  if (background) c.drawImage(background, 0, 0, 800, 600);
  for (const s of lines)
    for (const flip of s.mirror ? [false, true] : [false]) {
      const pts = s.pts.map(([x, y]) => [flip ? 800 - x : x, y]),
        [x, y] = pts[0],
        [u, v] = pts.at(-1)!;
      c.lineCap = s.tool === 1 ? "square" : "round";
      c.lineJoin = "round";
      c.lineWidth = s.size;
      c.strokeStyle = c.fillStyle = s.tool === 3 ? "white" : s.color;
      c.globalAlpha = s.tool === 3 ? 1 : s.alpha / (s.tool === 2 ? 300 : 100);
      c.beginPath();
      c.moveTo(x, y);
      if (s.tool === 4) {
        fill(c, x * scale, y * scale);
        continue;
      }
      if (s.tool === 5) c.lineTo(u, v);
      else if (s.tool === 6) c.rect(x, y, u - x, v - y);
      else if (s.tool === 7) {
        c.beginPath();
        c.ellipse(
          (x + u) / 2,
          (y + v) / 2,
          Math.abs(x - u) / 2,
          Math.abs(y - v) / 2,
          0,
          0,
          7,
        );
      } else for (const [u, v] of pts) c.lineTo(u, v);
      c.stroke();
    }
}
export function Picture({
  lines,
  speed = 0,
  elapsed = 0,
}: {
  lines: Stroke[];
  speed?: number;
  elapsed?: number;
}) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let id = 0,
      last = -2;
    const start = performance.now();
    function frame() {
      const t = speed
        ? (performance.now() - start + elapsed) * speed + (lines[0]?.t || 0)
        : Infinity;
      const n = lines.findIndex((s) => s.t > t);
      if (last !== n) {
        paint(el.current!, n < 0 ? lines : lines.slice(0, n));
        last = n;
      }
      if (n >= 0) id = requestAnimationFrame(frame);
    }
    frame();
    return () => cancelAnimationFrame(id);
  }, [JSON.stringify(lines), speed]);
  return <canvas className="picture" width={800} height={600} ref={el} />;
}
export function download(c: HTMLCanvasElement) {
  const a = document.createElement("a");
  a.download = "ve-di.png";
  a.href = c.toDataURL();
  a.click();
}
export function Draw({
  initial = [],
  under = [],
  fx = [],
  level = 2,
  one = false,
  start,
  seed = start,
  onPreview,
  onChange,
}: {
  initial?: Stroke[];
  under?: Stroke[];
  fx?: number[];
  level?: number;
  one?: boolean;
  start: number;
  seed?: number;
  onPreview?: (lines: Stroke[]) => void;
  onChange: (a: Stroke[]) => void;
}) {
  const lastPreview = useRef(0);
  const cache = useRef<HTMLCanvasElement | null>(null),
    frame = useRef(0);
  const el = useRef<HTMLCanvasElement>(null),
    cur = useRef<Stroke | null>(null),
    redo = useRef<Stroke[]>([]);
  const [lines, L] = useState(initial),
    [color, C] = useState(palette[0]),
    [size, Z] = useState(8),
    [alpha, A] = useState(100),
    [tool, T] = useState(0),
    [zoom, H] = useState(1),
    [now, N] = useState(Date.now()),
    [pos, P] = useState([400, 300]);
  const f = (x: number) => fx.includes(x),
    lock = one || f(13),
    spent = lines.reduce((n, s) => n + ink(s), 0),
    limit = 9000 - level * 1200,
    time = now - start;
  const pen = f(11)
    ? palette[[0, 5, 12, 16, 19, 20][seed % 6]]
    : f(2)
      ? palette[
          [0, 5, 6, 8, 12, 13, 16, 18, 19, 20, 22][
            Math.floor(Math.max(0, time) / 3000) % 11
          ]
        ]
      : color;
  const angle =
    f(4) && !matchMedia("(prefers-reduced-motion: reduce)").matches
      ? Math.sin(time / 2200) * (1 + level)
      : 0;
  useEffect(() => {
    const id = setInterval(() => N(Date.now()), 100);
    return () => clearInterval(id);
  }, []);
  function render() {
    if (!el.current) return;
    if (!cache.current) {
      const c = document.createElement("canvas");
      c.width = 1600;
      c.height = 1200;
      paint(c, [
        ...under,
        ...(f(14)
          ? lines.filter((s) => Date.now() - start - s.t < 2000)
          : lines),
      ]);
      cache.current = c;
    }
    paint(
      el.current,
      cur.current?.pts.length ? [cur.current] : [],
      cache.current,
    );
  }
  useEffect(() => {
    cache.current = null;
    render();
    return () => cancelAnimationFrame(frame.current);
  }, [
    lines,
    f(14) ? lines.filter((s) => now - start - s.t < 2000).length : 0,
    fx.join(),
  ]);
  function save(a: Stroke[]) {
    L(a);
    onChange(a);
  }
  function pointer(e: PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget,
      down = e.type === "pointerdown";
    if (!e.isPrimary) return;
    const r = c.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2,
      a = (-angle * Math.PI) / 180,
      k = 800 / c.clientWidth;
    let x = 400 + (dx * Math.cos(a) - dy * Math.sin(a)) * k,
      y = 300 + (dx * Math.sin(a) + dy * Math.cos(a)) * k;
    if (f(3)) P([x, y]);
    if (!down && !c.hasPointerCapture(e.pointerId)) return;
    if (down && tool === 8) {
      const rgb = c.getContext("2d")!.getImageData(x * 2, y * 2, 1, 1).data;
      C(
        "#" +
          [...rgb.slice(0, 3)]
            .map((v) => v.toString(16).padStart(2, "0"))
            .join(""),
      );
      T(0);
      return;
    }
    if (down) {
      if (one && lines.length) return warn("Bạn đã dùng hết một nét!");
      c.setPointerCapture(e.pointerId);
      cur.current = {
        tool,
        color: pen,
        size: Math.max(f(12) ? 32 : 1, size),
        alpha,
        mirror: f(6),
        pts: [],
        t: Math.max(0, Date.now() - start),
      };
    }
    const s = cur.current;
    if (!s) return;
    if (e.type === "pointercancel") {
      onPreview?.(lines);
      cur.current = null;
      render();
      return;
    }
    if (f(15)) x = 800 - x;
    if (f(1)) y += Math.sin(x / 14) * level * 3;
    if (f(9)) {
      x += (Math.random() - 0.5) * level * 4;
      y += (Math.random() - 0.5) * level * 4;
    }
    if (s.pts.length === 2000 && s.tool < 4)
      s.pts = s.pts.filter((_, i) => i % 2 === 0 || i === 1999);
    if (s.pts.length < 2000) {
      const oldPoint = s.tool >= 5 && s.pts.length > 1 ? s.pts.pop() : null;
      s.pts.push([
        Math.round(Math.min(800, Math.max(0, x))),
        Math.round(Math.min(600, Math.max(0, y))),
      ]);
      if (f(5) && spent + ink(s) > limit) {
        s.pts.pop();
        if (oldPoint) s.pts.push(oldPoint);
      }
    }
    if (e.type === "pointerup") {
      cur.current = null;
      if (s.pts.length) {
        s.t = Math.max(0, Date.now() - start);
        const next = [...lines, s];
        if (next.length > 300 || JSON.stringify(next).length > 175000) {
          render();
          onPreview?.(lines);
          return warn("Sổ đầy, hãy hoàn tác bớt nét.");
        }
        redo.current = [];
        save(next);
      } else render();
    } else if (s.pts.length) {
      if (onPreview && Date.now() - lastPreview.current > 200) {
        lastPreview.current = Date.now();
        const snapshot = [...lines, s];
        if (snapshot.length <= 300 && JSON.stringify(snapshot).length <= 175000)
          onPreview(snapshot);
      }
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(render);
    } else cur.current = null;
  }
  return (
    <div className="drawing">
      <div className="tools row">
        {[
          "Chì",
          "Lông",
          "Dạ",
          "Tẩy",
          "Đổ",
          "Thẳng",
          "Chữ nhật",
          "Elip",
          "Hút màu",
        ].map((x, i) => (
          <button
            key={x}
            className={tool === i ? "yellow" : ""}
            disabled={
              (one && i > 2) ||
              (lock && i === 3) ||
              (i === 8 && (f(2) || f(11))) ||
              ([3, 4].includes(i) && !!under.length)
            }
            onClick={() => T(i)}
          >
            {x}
          </button>
        ))}
      </div>
      <section style={{ minWidth: 0 }}>
        {one && <p>Chỉ một nét duy nhất, đừng nhấc bút!</p>}
        {f(5) && (
          <label>
            Mực
            <progress value={limit - spent} max={limit} />
          </label>
        )}
        {f(2) && (
          <p style={{ color: pen }}>
            Đổi màu sau {3 - (Math.floor(time / 1000) % 3)}s
          </p>
        )}
        <div style={{ overflow: "auto", padding: f(4) ? "5%" : 0 }}>
          <canvas
            ref={el}
            width={1600}
            height={1200}
            aria-label="Giấy vẽ"
            style={{
              touchAction: "none",
              width: zoom * 100 + "%",
              maxWidth: "none",
              cursor: "crosshair",
              transform: "rotate(" + angle + "deg)",
              clipPath: f(3)
                ? "circle(15% at " + pos[0] / 8 + "% " + pos[1] / 6 + "%)"
                : "",
            }}
            onPointerDown={pointer}
            onPointerMove={pointer}
            onPointerUp={pointer}
            onPointerCancel={pointer}
          />
        </div>
        <div className="row">
          <button
            disabled={lock || !lines.length}
            onClick={() => {
              redo.current.push(lines.at(-1)!);
              save(lines.slice(0, -1));
            }}
          >
            Hoàn tác
          </button>
          <button
            disabled={lock || !redo.current.length}
            onClick={() => save([...lines, redo.current.pop()!])}
          >
            Làm lại
          </button>
          <button
            disabled={lock}
            onClick={() => {
              if (confirm("Xóa hết tranh?")) {
                redo.current = [];
                save([]);
              }
            }}
          >
            Xóa
          </button>
          {[0.75, 1, 1.5, 2].map((x) => (
            <button key={x} onClick={() => H(x)}>
              {x}×
            </button>
          ))}
          <button
            onClick={() => {
              const a = document.createElement("canvas");
              a.width = 1600;
              a.height = 1200;
              paint(a, [...under, ...lines]);
              download(a);
            }}
          >
            PNG
          </button>
        </div>
      </section>
      <div className="row">
        {palette.map((x) => (
          <button
            key={x}
            aria-label={x}
            disabled={f(11) || f(2)}
            style={{
              background: x,
              width: 44,
              outline: pen === x ? "3px solid #b8a1ff" : "",
            }}
            onClick={() => C(x)}
          />
        ))}
        <input
          type="color"
          aria-label="Màu"
          disabled={f(11) || f(2)}
          value={pen}
          onChange={(e) => C(e.target.value)}
        />
        <label>
          Cỡ {size}
          <input
            type="range"
            min="1"
            max="80"
            value={size}
            onChange={(e) => Z(+e.target.value)}
          />
        </label>
        <label>
          Đậm
          <input
            type="range"
            min="1"
            value={alpha}
            onChange={(e) => A(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
