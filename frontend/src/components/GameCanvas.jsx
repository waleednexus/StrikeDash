"use client";

import { useEffect, useRef } from "react";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../game/constants";

export default function GameCanvas({
  engineRef,
  onObstacleCleared,
  onCollision,
  onEnvironmentChanged,
  onJump,
}) {
  const canvasRef = useRef(null);
  const callbacksRef = useRef({
    onObstacleCleared,
    onCollision,
    onEnvironmentChanged,
  });

  useEffect(() => {
    callbacksRef.current = {
      onObstacleCleared,
      onCollision,
      onEnvironmentChanged,
    };
  }, [onObstacleCleared, onCollision, onEnvironmentChanged]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const syncResolution = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(WORLD_WIDTH * dpr);
      canvas.height = Math.round(WORLD_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncResolution();
    window.addEventListener("resize", syncResolution);

    let animId = 0;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const engine = engineRef.current;
      if (engine) {
        engine.update(dt, callbacksRef.current);
        ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        engine.render(ctx);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", syncResolution);
    };
  }, [engineRef]);

  return (
    <canvas
      ref={canvasRef}
      className="sd-canvas"
      onPointerDown={(e) => {
        if (e.pointerType === "touch") {
          onJump?.();
        }
      }}
    />
  );
}
