"use client";

import { useEffect, useRef } from "react";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../game/constants";
import { drawEnvironment } from "../game/environmentRenderer";

export default function CyberCityBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const syncResolution = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(WORLD_WIDTH * dpr);
      canvas.height = Math.round(WORLD_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncResolution();
    window.addEventListener("resize", syncResolution);

    let animId = 0;
    let scrollX = 0;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      scrollX += 75 * dt;

      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      drawEnvironment(ctx, scrollX, now / 1000, "NEON_CITY", "NEON_CITY", 1);

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", syncResolution);
    };
  }, []);

  return <canvas ref={canvasRef} className="sd-menu-bg-canvas" aria-hidden="true" />;
}
