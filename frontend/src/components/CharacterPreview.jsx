"use client";

import { useEffect, useRef, useState } from "react";
import { drawPlayerCharacter } from "../game/characterRenderer";

const PREVIEW_WIDTH = 320;
const PREVIEW_HEIGHT = 360;
const CHARACTER_SCALE = 4.15;

function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

export default function CharacterPreview() {
  const canvasRef = useRef(null);
  const yawRef = useRef(0);
  const dragRef = useRef(null);
  const [viewAngle, setViewAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const setAngle = (angle) => {
    const normalized = normalizeAngle(angle);
    yawRef.current = normalized;
    setViewAngle(Math.round(normalized) % 360);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = PREVIEW_WIDTH * pixelRatio;
    canvas.height = PREVIEW_HEIGHT * pixelRatio;

    let frameId;
    let lastFrameTime = 0;
    let animationTime = 0;

    const drawFrame = (timestamp) => {
      if (lastFrameTime) {
        animationTime += Math.min((timestamp - lastFrameTime) / 1000, 0.05);
      }
      lastFrameTime = timestamp;

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);
      context.save();
      context.translate(PREVIEW_WIDTH / 2, 310);
      const yaw = (yawRef.current * Math.PI) / 180;
      const sideArtProjection = Math.max(0.08, Math.abs(Math.cos(yaw)));
      context.scale(sideArtProjection, 1);
      context.scale(CHARACTER_SCALE, CHARACTER_SCALE);
      drawPlayerCharacter(context, {
        x: -20,
        y: -62,
        width: 40,
        height: 62,
        groundY: 0,
        animationState: "RUNNING",
        animTime: 0.32 + animationTime,
      });
      context.restore();

      frameId = window.requestAnimationFrame(drawFrame);
    };

    frameId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const handlePointerDown = (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (drag?.pointerId === event.pointerId) {
      const width = event.currentTarget.getBoundingClientRect().width;
      const deltaX = event.clientX - drag.lastX;
      drag.lastX = event.clientX;
      setAngle(yawRef.current + (deltaX / width) * 360);
      return;
    }

    if (event.pointerType === "mouse") {
      const bounds = event.currentTarget.getBoundingClientRect();
      const cursorPosition = (event.clientX - bounds.left) / bounds.width;
      setAngle(cursorPosition * 360);
    }
  };

  const handlePointerEnd = (event) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleKeyDown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setAngle(yawRef.current + (event.key === "ArrowRight" ? 5 : -5));
  };

  return (
    <div
      className={`sd-character-viewer${isDragging ? " is-dragging" : ""}`}
      role="slider"
      tabIndex={0}
      aria-label="2D side-profile turntable; no alternate-direction character artwork is available."
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={viewAngle}
      aria-valuetext={`${viewAngle} degrees; side-profile 2D projection, not a 3D view`}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onDragStart={(event) => event.preventDefault()}
    >
      <span className="sd-character-index">RUNNER / 01 · SIDE ART</span>
      <span className="sd-character-ground" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="sd-character-canvas"
        role="img"
        aria-label="Full-body side-view preview of the StrikeDash runner"
        width={PREVIEW_WIDTH}
        height={PREVIEW_HEIGHT}
      >
        StrikeDash runner in black performance gear with red details, shown from the side.
      </canvas>
      <div className="sd-character-rotation-hint" aria-hidden="true">
        <strong>DRAG TO ROTATE 360°</strong>
        <span>{String(viewAngle).padStart(3, "0")}° · 2D SIDE-ART APPROXIMATION</span>
      </div>
      <span className="sd-character-rotation-limit">
        SIDE-PROFILE ART ONLY · NO OTHER VIEWS
      </span>
    </div>
  );
}
