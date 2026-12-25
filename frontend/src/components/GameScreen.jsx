"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RunnerEngine } from "../game/runnerEngine";
import { soundManager } from "../game/audio";
import { gameApi } from "../services/gameApi";
import GameCanvas from "./GameCanvas";
import GameOverModal from "./GameOverModal";

const ROUTE_NAMES = {
  NEON_CITY: "Midnight District",
  CYBER_WORLD: "East District",
  LAVA_DIMENSION: "Industrial Mile",
  COSMIC_GALAXY: "Overpass",
};

const getRouteName = (environment) =>
  ROUTE_NAMES[environment?.code] || environment?.name || "Midnight District";

export default function GameScreen({
  initialSession,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onBestScoreUpdate,
  onReturnToMenu,
}) {
  const [session, setSession] = useState(initialSession);
  const [score, setScore] = useState(initialSession.currentScore || 0);
  const [bestScore, setBestScore] = useState(initialSession.bestScore || 0);
  const [envName, setEnvName] = useState(getRouteName(initialSession.environment));
  const [envToast, setEnvToast] = useState("");
  const [paused, setPaused] = useState(false);
  const [gameOverResult, setGameOverResult] = useState(null);
  const [isRestarting, setIsRestarting] = useState(false);
  const [restartError, setRestartError] = useState("");

  const engineRef = useRef(null);
  const toastTimerRef = useRef(null);
  const activeSessionIdRef = useRef(initialSession.sessionId);

  const initEngine = useCallback(
    (sess) => {
      activeSessionIdRef.current = sess.sessionId;
      engineRef.current = new RunnerEngine(sess);
      setSession(sess);
      setScore(sess.currentScore || 0);
      setBestScore(sess.bestScore || 0);
      setEnvName(getRouteName(sess.environment));
      setPaused(false);
      setGameOverResult(null);
      setRestartError("");
    },
    []
  );

  useEffect(() => {
    initEngine(initialSession);
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [initialSession, initEngine]);

  useEffect(() => {
    soundManager.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    soundManager.setMusicEnabled(musicEnabled && !paused);
  }, [musicEnabled, paused]);

  const triggerJump = useCallback(() => {
    soundManager.unlockByUserGesture();
    engineRef.current?.jump();
  }, []);

  const togglePause = useCallback(() => {
    if (gameOverResult) return;
    soundManager.playClick();
    setPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next);
      return next;
    });
  }, [gameOverResult]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space" || e.key === " " || e.code === "ArrowUp") {
        e.preventDefault();
        if (!e.repeat) {
          triggerJump();
        }
      } else if (e.code === "KeyP" || e.code === "Escape") {
        togglePause();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerJump, togglePause]);

  const showEnvToast = useCallback((name) => {
    setEnvToast(`ROUTE UPDATE · ${name.toUpperCase()}`);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setEnvToast(""), 2400);
  }, []);

  const handleEnvironmentChanged = useCallback(
    ({ environmentCode }) => {
      const name = ROUTE_NAMES[environmentCode] || "Midnight District";
      setEnvName(name);
      showEnvToast(name);
    },
    [showEnvToast]
  );

  const handleObstacleCleared = useCallback(
    async ({ obstacleType, localScore, localBest }) => {
      setScore(localScore);
      setBestScore(localBest);
      onBestScoreUpdate?.(localBest);

      const sid = activeSessionIdRef.current;
      try {
        const res = await gameApi.updateScore(sid, 1, obstacleType);
        if (sid !== activeSessionIdRef.current) return;
        engineRef.current?.applyBackendProgress(res);
        setScore(res.currentScore);
        setBestScore(res.bestScore);
        onBestScoreUpdate?.(res.bestScore);
      } catch {
        // Keep 60fps loop uninterrupted if a transient request fails
      }
    },
    [onBestScoreUpdate]
  );

  const handleCollision = useCallback(
    async ({ finalScore, collidedObstacleType }) => {
      const sid = activeSessionIdRef.current;
      try {
        const res = await gameApi.endGame(sid, finalScore, collidedObstacleType);
        setGameOverResult(res);
        setBestScore(res.bestScore);
        onBestScoreUpdate?.(res.bestScore);
      } catch {
        const fallbackBest = Math.max(bestScore, finalScore);
        onBestScoreUpdate?.(fallbackBest);
        setGameOverResult({
          sessionId: sid,
          playerName: session.playerName,
          difficulty: session.difficulty,
          finalScore,
          bestScore: fallbackBest,
          environmentReached: { name: envName },
          newBestScore: finalScore > bestScore,
        });
      }
    },
    [session.playerName, session.difficulty, bestScore, envName, onBestScoreUpdate]
  );

  const handlePlayAgain = async () => {
    soundManager.unlockByUserGesture();
    soundManager.playClick();
    setIsRestarting(true);
    setRestartError("");
    try {
      const newSession = await gameApi.startGame(
        session.playerName,
        session.difficulty
      );
      initEngine(newSession);
    } catch (err) {
      setRestartError(err.message || "Could not restart session. Check backend connection.");
    } finally {
      setIsRestarting(false);
    }
  };

  const handleMenuReturn = () => {
    soundManager.playClick();
    onReturnToMenu();
  };

  return (
    <section className="sd-game-stage" aria-label="Midnight Racer gameplay">
      <div className="sd-orientation-banner">
        Rotate your device to landscape orientation for the best view.
      </div>

      <div className="sd-canvas-frame">
        <GameCanvas
          engineRef={engineRef}
          onObstacleCleared={handleObstacleCleared}
          onCollision={handleCollision}
          onEnvironmentChanged={handleEnvironmentChanged}
          onJump={triggerJump}
        />

        <div className="sd-hud">
          <div className="sd-hud-top">
            <div className="sd-hud-scores">
              <div className="sd-hud-box">
                <span className="sd-hud-label">Run score</span>
                <span className="sd-hud-value is-current">{score}</span>
              </div>
              <div className="sd-hud-box">
                <span className="sd-hud-label">Personal best</span>
                <span className="sd-hud-value">{bestScore}</span>
              </div>
            </div>

            <div className="sd-hud-center-badge">
              <span>ROUTE</span>
              {envName}
            </div>

            <div className="sd-hud-controls">
              <button
                type="button"
                className="sd-icon-btn"
                onClick={togglePause}
                aria-label={paused ? "Resume game" : "Pause game"}
              >
                {paused ? "RESUME" : "PAUSE"}
              </button>
              <button
                type="button"
                className="sd-icon-btn"
                onClick={() => {
                  soundManager.unlockByUserGesture();
                  onToggleSound();
                  soundManager.playClick();
                }}
                aria-label={soundEnabled ? "Mute SFX" : "Unmute SFX"}
              >
                {soundEnabled ? "SFX: ON" : "SFX: OFF"}
              </button>
              <button
                type="button"
                className="sd-icon-btn"
                onClick={() => {
                  soundManager.unlockByUserGesture();
                  onToggleMusic();
                  soundManager.playClick();
                }}
                aria-label={musicEnabled ? "Mute Music" : "Unmute Music"}
              >
                {musicEnabled ? "BGM: ON" : "BGM: OFF"}
              </button>
            </div>
          </div>

          {envToast && <div className="sd-env-toast">{envToast}</div>}

          <div className="sd-hud-bottom">
            <div className="sd-player-chip">
              {session.playerName} • {session.difficulty}
            </div>

            <div className="sd-desktop-hint">
              SPACE / UP TO JUMP <span>·</span> P TO PAUSE
            </div>

            <button
              type="button"
              className="sd-mobile-jump-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                triggerJump();
              }}
            >
              JUMP
            </button>
          </div>
        </div>

        {paused && !gameOverResult && (
          <div className="sd-overlay" role="dialog" aria-modal="true" aria-label="Game Paused">
            <div className="sd-modal">
              <h2 className="sd-modal-title">PAUSED</h2>
              <p className="sd-modal-sub">
                System suspended for {session.playerName}.
              </p>
              <div className="sd-modal-actions">
                <button
                  type="button"
                  className="sd-btn-primary"
                  onClick={togglePause}
                >
                  RESUME
                </button>
                <button
                  type="button"
                  className="sd-btn-secondary"
                  onClick={handleMenuReturn}
                >
                  MAIN MENU
                </button>
              </div>
            </div>
          </div>
        )}

        <GameOverModal
          result={gameOverResult}
          onRetry={handlePlayAgain}
          onMainMenu={handleMenuReturn}
          isRestarting={isRestarting}
          errorMessage={restartError}
        />
      </div>
    </section>
  );
}
