import { useEffect } from "react";
import confetti from "canvas-confetti";
import { socket } from "./net";
const music = new Audio("/music.mp3");
music.loop = true;
music.volume = Number(localStorage.music ?? 0.28);
let ctx: AudioContext | undefined;
export function beep(hz = 400, d = 0.08) {
  if (localStorage.sound !== "true" || !ctx) return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime;
  osc.frequency.value = hz;
  osc.frequency.exponentialRampToValueAtTime(hz * 1.25, t + d);
  gain.gain.value = Number(localStorage.effects ?? 0.4) * 0.13;
  gain.gain.exponentialRampToValueAtTime(0.00001, t + d);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(t + d);
}
export function useSound(enabled: boolean, phase: string) {
  useEffect(() => {
    function tap(e: PointerEvent) {
      if (!enabled) return;
      ctx ??= new AudioContext();
      if (music.paused) music.play().catch(() => {});
      beep(e.target instanceof HTMLCanvasElement ? 150 : 530);
    }
    if (!enabled) music.pause();
    document.addEventListener("pointerdown", tap);
    function pop() {
      beep(980);
    }
    socket.on("pop", pop);
    return () => {
      document.removeEventListener("pointerdown", tap);
      socket.off("pop", pop);
    };
  }, [enabled]);
  useEffect(() => {
    beep(phase === "SPINNING" ? 220 : 740, 0.26);
    if (phase === "AWARDS") {
      confetti({
        particleCount: 110,
        spread: 110,
        disableForReducedMotion: true,
      });
      [440, 550, 660].forEach((x, i) =>
        setTimeout(() => beep(x, 0.3), 150 * i),
      );
    }
  }, [phase]);
}
export function Mixer() {
  return (
    <>
      {["music", "effects"].map((k, i) => (
        <label key={k}>
          {i ? "Hiệu ứng" : "Nhạc nền"}
          <input
            type="range"
            defaultValue={Number(localStorage[k] ?? 0.3) * 100}
            onChange={(e) => {
              localStorage[k] = String(+e.target.value / 100);
              if (!i) music.volume = +e.target.value / 100;
            }}
          />
        </label>
      ))}
    </>
  );
}
