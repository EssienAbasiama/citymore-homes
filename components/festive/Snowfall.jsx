"use client";

import { useEffect, useRef } from "react";

/**
 * Drifting snow on a canvas.
 *
 * Canvas rather than DOM nodes: ~70 flakes as elements means ~70 composited
 * layers animating every frame, which shows up on mid-range phones. One
 * canvas is one layer.
 */
export default function Snowfall({ count = 70 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes = [];
    let raf = 0;
    let last = performance.now();

    const make = () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      // px per second
      vy: 14 + Math.random() * 34,
      drift: 6 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.4 + Math.random() * 0.9,
      alpha: 0.25 + Math.random() * 0.45,
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fewer flakes on a phone: same visual density, less fill.
      const n = w < 640 ? Math.round(count * 0.45) : count;
      flakes = Array.from({ length: n }, make);
    };

    const frame = (now) => {
      // Seconds since the last frame, clamped so a backgrounded tab doesn't
      // teleport every flake to the bottom when it comes back.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (const f of flakes) {
        f.phase += f.wobble * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;

        if (f.y - f.r > h) {
          f.y = -f.r;
          f.x = Math.random() * w;
        }
        if (f.x < -10) f.x = w + 10;
        else if (f.x > w + 10) f.x = -10;

        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [count]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden mix-blend-screen motion-safe:block"
    />
  );
}
