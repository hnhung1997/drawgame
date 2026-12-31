import { Mixer, useSound } from "./sound";
import { lazy, Suspense } from "react";
const Solo = lazy(() => import("./solo").then((m) => ({ default: m.Solo })));
const TeamGame = lazy(() =>
  import("./team").then((m) => ({ default: m.TeamGame })),
);
const Play = lazy(() => import("./play").then((m) => ({ default: m.Play })));
const Lobby = lazy(() => import("./lobby").then((m) => ({ default: m.Lobby })));
import "./style.css";
import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { BrowserRouter, Link } from "react-router-dom";
import {
  Dice5,
  Maximize,
  Settings,
  Volume2,
  VolumeX,
  BookOpen,
  Pencil,
} from "lucide-react";
import { Pen, Face, colors, names } from "./art";
import { type Profile, pick } from "../../shared/game";
import { send, useRoom } from "./net";
const rand = () =>
  pick(names) +
  " " +
  pick(
    "Hay Dỗi|Học Lại|Nội Tâm|Bất Ổn|Sợ Mưa|Ham Ngủ|Đói Bụng|Mê Phở".split("|"),
  );
function Popup({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog onCancel={close} ref={ref}>
      <div className="stack">
        {children}
        <button className="yellow" onClick={close}>
          Đóng
        </button>
      </div>
    </dialog>
  );
}
const info: Record<string, string> = {
  "Hướng dẫn":
    "Chọn Thể lệ trong phòng chờ. Tam Sao Thất Bản dành cho đội chẵn từ 4 người, lần lượt vẽ và đoán đến đáp án cuối. Đồng Tâm Hiệp Lực dành cho đội lẻ từ 3 người, một bạn vẽ, đồng đội đoán riêng rồi cùng thảo luận và bỏ phiếu. Người vẽ không được chat hay bầu. Các đội bằng nhau cùng nhận một từ khóa. Chơi chuyền sổ cũ: Rủ 3–12 bạn. Mỗi người viết một câu, chuyền cho bạn bên cạnh vẽ. Người tiếp theo chỉ thấy tranh và đoán câu. Cứ thế đổi lượt, cuối cùng cùng lật sổ xem câu ban đầu đã đi đâu!",
  "Giới thiệu":
    "Vẽ Đi Đừng Ngại! • Draw Without Shame. Trò chơi chuyền sổ cho nhóm bạn, không cần tài khoản.",
  "Quyền riêng tư":
    "Tên, tin nhắn và tranh nằm trong bộ nhớ phòng tạm thời. Ai có mã có thể vào khi phòng mở. Đừng gửi thông tin riêng tư. Tùy chọn lưu trên thiết bị.",
  "Điều khoản":
    "Chỉ chia sẻ tác phẩm bạn có quyền dùng. Tôn trọng người khác, không quấy rối hay đăng nội dung gây hại.",
  "Báo cáo":
    "Báo riêng cho chủ phòng tên người vi phạm và lượt liên quan để mời ra hoặc kết thúc trận. Bạn có thể rời phòng bất cứ lúc nào.",
};
function App() {
  const { v, error, online } = useRoom();
  const [p, set] = useState<Profile>(
    () =>
      JSON.parse(localStorage.profile || "null") || {
        name: rand(),
        face: 0,
        hat: 0,
        bg: 3,
        mood: 0,
      },
  );
  const [code, C] = useState(
      new URLSearchParams(location.search).get("room") || "",
    ),
    [modal, M] = useState(""),
    [solo, S] = useState(false),
    [sound, A] = useState(localStorage.sound === "true"),
    [step, T] = useState(0);
  useSound(sound, v?.phase || "home");
  useEffect(() => {
    localStorage.profile = JSON.stringify(p);
  }, [p]);
  useEffect(() => {
    const t = setInterval(() => T((i) => (i + 1) % 5), 3200);
    return () => clearInterval(t);
  }, []);
  const note = (i: number) => (
    <div
      className="box note"
      style={{ transform: i === step ? "rotate(-7deg)" : "rotate(6deg)" }}
    >
      {i % 2 ? (
        <div style={{ transform: i === 3 ? "rotate(90deg)" : "" }}>
          <Face p={{ ...p, face: 0, bg: 7, hat: 0 }} />
          <svg
            width="130"
            height="80"
            style={{ margin: "-10px auto" }}
            fill="none"
            stroke="#252525"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="M65 0V52L42 75M65 52L111 6M29 4L65 32 100 3" />
          </svg>
        </div>
      ) : (
        [
          "Con mèo đang tập yoga",
          "",
          "Con mèo bị chuột rút",
          "",
          "Con mèo vừa trượt tốt nghiệp",
        ][i]
      )}
    </div>
  );
  return (
    <main>
      <Suspense
        fallback={
          <>
            <Pen />
            <p>Bút Ngố đang mở sổ…</p>
          </>
        }
      >
        <header>
          <button
            className="mint"
            onClick={() => (v ? send("leave") : S(false))}
          >
            <Pencil /> {v ? "Rời phòng" : solo ? "Trang chủ" : "Vẽ Đi!"}
          </button>
          <div className="row">
            <button title="Hướng dẫn" onClick={() => M("Hướng dẫn")}>
              <BookOpen />
            </button>
            <button
              title="Âm thanh"
              onClick={() => {
                localStorage.sound = String(!sound);
                A(!sound);
              }}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
            <button title="Cài đặt" onClick={() => M("Cài đặt")}>
              <Settings />
            </button>
            {document.fullscreenEnabled && (
              <button
                title="Toàn màn hình"
                onClick={() =>
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : document.documentElement.requestFullscreen()
                }
              >
                <Maximize />
              </button>
            )}
          </div>
        </header>
        {(error || !online) && (
          <div
            role="alert"
            className="box pink"
            style={{
              position: "fixed",
              top: 0,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 20,
            }}
          >
            {!online && <Pen m="lost" />}
            {error || "Đang nối lại với Bút Ngố…"}
          </div>
        )}
        {v ? (
          v.phase === "LOBBY" ? (
            <Lobby v={v} />
          ) : v.match ? (
            <TeamGame key={v.match.token} v={v} match={v.match} />
          ) : (
            <Play key={v.turn} v={v} />
          )
        ) : solo ? (
          <Solo />
        ) : (
          <section className="home">
            {note(step)}
            <div>
              <div className="row">
                <h1>
                  <span style={{ color: colors[0] }}>VẼ </span>
                  <span style={{ color: colors[1] }}>ĐI</span>
                  <br />
                  <span style={{ color: colors[3], fontSize: ".72em" }}>
                    ĐỪNG NGẠI!
                  </span>
                </h1>
                <Pen />
              </div>
              <h2>Vẽ càng xấu, chơi càng vui!</h2>
              <div className="box stack">
                <div className="row">
                  <button title="Chọn avatar" onClick={() => M("Avatar")}>
                    <Face p={p} />
                  </button>
                  <input
                    className="grow"
                    aria-label="Biệt danh"
                    maxLength={24}
                    value={p.name}
                    onChange={(e) => set({ ...p, name: e.target.value })}
                  />
                  <button
                    title="Tên ngẫu nhiên"
                    onClick={() => set({ ...p, name: rand() })}
                  >
                    <Dice5 />
                  </button>
                </div>
                <button
                  className="yellow big"
                  onClick={() => send("create", p)}
                >
                  TẠO PHÒNG
                </button>
                <form
                  className="row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send("join", { code, p });
                  }}
                >
                  <input
                    className="grow"
                    placeholder="Mã phòng"
                    maxLength={6}
                    value={code}
                    onChange={(e) => C(e.target.value.toUpperCase())}
                  />
                  <button className="purple big">THAM GIA</button>
                </form>
              </div>
              <div className="row">
                <button className="mint" onClick={() => S(true)}>
                  CHƠI THỬ
                </button>
                <button onClick={() => M("Hướng dẫn")}>HƯỚNG DẪN</button>
              </div>
            </div>
            {note((step + 1) % 5)}
          </section>
        )}
        <footer className="row">
          {Object.keys(info)
            .slice(1)
            .map((x) => (
              <Link to="#" key={x} onClick={() => M(x)}>
                {x}
              </Link>
            ))}
        </footer>
        {modal && (
          <Popup close={() => M("")}>
            <h2>{modal}</h2>
            {info[modal] ||
              (modal === "Avatar" ? (
                <>
                  <div className="row">
                    {names.map((x, i) => (
                      <button
                        title={x}
                        key={x}
                        className={i === p.face ? "yellow" : ""}
                        onClick={() => set({ ...p, face: i })}
                      >
                        <Face p={{ ...p, face: i }} />
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      set({ ...p, face: Math.floor(Math.random() * 16) })
                    }
                  >
                    Ngẫu nhiên
                  </button>
                  {(["hat", "mood", "bg"] as const).map((k, i) => (
                    <label key={k}>
                      {["Phụ kiện", "Biểu cảm", "Nền"][i]}
                      <select
                        value={p[k]}
                        onChange={(e) => set({ ...p, [k]: +e.target.value })}
                      >
                        {[
                          "Tự nhiên|Mũ|Kính|Nơ|Râu|Vương miện|Nón lá|Tai nghe|Mũ tiệc",
                          "Vui|Buồn|Ngạc nhiên",
                          "Vàng|Hồng|Tím|Mint|Xanh|Cam|Kem|Trắng",
                        ][i]
                          .split("|")
                          .map((x, j) => (
                            <option key={x} value={j}>
                              {x}
                            </option>
                          ))}
                      </select>
                    </label>
                  ))}
                </>
              ) : (
                <>
                  <Mixer />
                  <label>
                    Âm thanh
                    <input
                      type="checkbox"
                      checked={sound}
                      onChange={() => {
                        localStorage.sound = String(!sound);
                        A(!sound);
                      }}
                    />
                  </label>
                </>
              ))}
          </Popup>
        )}
      </Suspense>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
