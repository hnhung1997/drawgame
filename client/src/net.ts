import { io } from "socket.io-client";
import { create } from "zustand";
import type { View } from "../../shared/game";
export const useRoom = create<{
  v?: View;
  error: string;
  online: boolean;
  offset: number;
}>(() => ({ error: "", online: false, offset: 0 }));
const socket = io();
export function send(type: string, data: unknown = null) {
  if (!socket.connected) return warn("Đang kết nối lại…");
  socket.emit("action", type, data, (err?: string) => {
    if (err) warn(err);
  });
}
let timer: number;
export function warn(error: string) {
  useRoom.setState({ error });
  clearTimeout(timer);
  timer = window.setTimeout(() => useRoom.setState({ error: "" }), 3400);
}
socket.on("connect_error", () => warn("Máy chủ chưa sẵn sàng. Đang thử lại…"));
socket.on("connect", () => {
  useRoom.setState({ online: true });
  const key = sessionStorage.keyRoom;
  if (key) send("resume", key);
});
socket.on("disconnect", () => useRoom.setState({ online: false }));
socket.on("key", (key) => (sessionStorage.keyRoom = key));
let pages: View["books"][number] = [];
socket.on("album", ({ from, length, pages: next, laugh }) => {
  pages = pages
    .slice(0, from)
    .concat(next)
    .slice(0, length)
    .map((p, i) => ({ ...p, laugh: laugh[i] }));
});
socket.on("view", (v: View) => {
  if (["REVEALING", "VOTING", "AWARDS", "FINISHED"].includes(v.phase)) {
    v.books = Array.from(
      { length: Math.ceil(pages.length / v.total) },
      (_, i) => pages.slice(i * v.total, (i + 1) * v.total),
    );
  } else pages = [];
  useRoom.setState({ v, offset: v.now - Date.now() });
  history.replaceState(null, "", "/?room=" + v.code);
});
socket.on("exit", () => {
  pages = [];
  sessionStorage.removeItem("keyRoom");
  history.replaceState(null, "", "/");
  useRoom.setState({ v: undefined });
});
export { socket };
