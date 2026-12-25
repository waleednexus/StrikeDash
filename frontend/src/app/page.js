"use client";

import { useCallback, useEffect, useState } from "react";
import CyberCityBackdrop from "../components/CyberCityBackdrop";
import GameScreen from "../components/GameScreen";
import LandingPage from "../components/LandingPage";
import { soundManager } from "../game/audio";
import { gameApi } from "../services/gameApi";

const PREFS_KEY = "strikedash_prefs_v2";

export default function HomePage() {
  const [playerName, setPlayerName] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [bestScore, setBestScore] = useState(0);
  const [config, setConfig] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [backendError, setBackendError] = useState("");
  const [activeSession, setActiveSession] = useState(null);
  const [isStarting, setIsStarting] = useState(false);

  // Load client-side preferences from localStorage (never autoplaying audio)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.playerName === "string") setPlayerName(parsed.playerName);
        if (["EASY", "MEDIUM", "HARD"].includes(parsed.difficulty)) {
          setDifficulty(parsed.difficulty);
        }
        if (typeof parsed.soundEnabled === "boolean") {
          setSoundEnabled(parsed.soundEnabled);
          soundManager.setEnabled(parsed.soundEnabled);
        }
        if (typeof parsed.musicEnabled === "boolean") {
          setMusicEnabled(parsed.musicEnabled);
          soundManager.setMusicEnabled(parsed.musicEnabled);
        }
        if (typeof parsed.bestScore === "number" && parsed.bestScore >= 0) {
          setBestScore(parsed.bestScore);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          playerName,
          difficulty,
          soundEnabled,
          musicEnabled,
          bestScore,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [playerName, difficulty, soundEnabled, musicEnabled, bestScore]);

  const loadConfig = useCallback(async () => {
    try {
      const data = await gameApi.getConfig();
      setConfig(data);
      setBackendOnline(true);
      setBackendError("");
    } catch {
      setBackendOnline(false);
      setBackendError(
        "Cannot reach Java Spring Boot backend at http://localhost:8080. Start the backend server to play."
      );
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  // Sync player best score from backend when online
  useEffect(() => {
    if (!backendOnline) return;
    let cancelled = false;
    gameApi
      .getBestScore(playerName.trim())
      .then((res) => {
        if (!cancelled && typeof res.bestScore === "number") {
          setBestScore((prev) => Math.max(prev, res.bestScore));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [backendOnline, playerName, activeSession]);

  const handleStartGame = async (name, chosenDifficulty) => {
    setIsStarting(true);
    setBackendError("");
    try {
      const sessionData = await gameApi.startGame(name, chosenDifficulty);
      setBackendOnline(true);
      setBestScore((prev) => Math.max(prev, sessionData.bestScore || 0));
      setActiveSession(sessionData);
    } catch (err) {
      setBackendError(
        err.message ||
          "Unable to start game session. Verify the Java backend is running on port 8080."
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundManager.setEnabled(next);
      return next;
    });
  };

  const handleToggleMusic = () => {
    setMusicEnabled((prev) => {
      const next = !prev;
      soundManager.setMusicEnabled(next);
      return next;
    });
  };

  const handleBestScoreUpdate = useCallback((candidate) => {
    if (typeof candidate === "number") {
      setBestScore((prev) => Math.max(prev, candidate));
    }
  }, []);

  return (
    <div className="sd-shell">
      {!activeSession && <CyberCityBackdrop />}
      <div className="sd-shell-vignette" aria-hidden="true" />

      {!activeSession ? (
        <LandingPage
          playerName={playerName}
          setPlayerName={setPlayerName}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          bestScore={bestScore}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          config={config}
          backendOnline={backendOnline}
          backendError={backendError}
          onRetryConfig={loadConfig}
          onStartGame={handleStartGame}
          isStarting={isStarting}
        />
      ) : (
        <GameScreen
          initialSession={activeSession}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onBestScoreUpdate={handleBestScoreUpdate}
          onReturnToMenu={() => setActiveSession(null)}
        />
      )}
    </div>
  );
}
