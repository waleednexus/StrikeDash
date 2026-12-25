"use client";

import { useState } from "react";
import { soundManager } from "../game/audio";
import CharacterPreview from "./CharacterPreview";

const DIFFICULTY_CARDS = [
  { id: "EASY", label: "Easy", desc: "Open roads, steady pace", detail: "01" },
  { id: "MEDIUM", label: "Medium", desc: "The city after dark", detail: "02" },
  { id: "HARD", label: "Hard", desc: "Heavy traffic, no margin", detail: "03" },
];

export default function LandingPage({
  playerName,
  setPlayerName,
  difficulty,
  setDifficulty,
  bestScore,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  config,
  backendOnline,
  backendError,
  onRetryConfig,
  onStartGame,
  isStarting,
}) {
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    soundManager.unlockByUserGesture();
    soundManager.playClick();

    const trimmed = playerName.trim();
    if (!trimmed) {
      setValidationError("Enter a runner name before you take the streets.");
      return;
    }
    if (trimmed.length > 20) {
      setValidationError("Runner name must be 20 characters or fewer.");
      return;
    }
    setValidationError("");
    onStartGame(trimmed, difficulty);
  };

  const handleDifficultyPick = (id) => {
    soundManager.unlockByUserGesture();
    soundManager.playClick();
    setDifficulty(id);
  };

  return (
    <main className="sd-landing">
      <header className="sd-hero">
        <div className="sd-hero-top">
          <div className="sd-brand-lockup">
            <span className="sd-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 34 34" fill="none">
                <path d="M17 3.5 28 9.8v14.4L17 30.5 6 24.2V9.8L17 3.5Z" />
                <path d="m18.7 8-7 11h5l-1.4 7 7-11h-5l1.4-7Z" />
              </svg>
            </span>
            <span className="sd-brand-caption">A STRIKEDASH ORIGINAL</span>
          </div>

          <div className="sd-header-actions">
            <div
              className={`sd-status-pill ${backendOnline ? "is-online" : "is-offline"}`}
              role="status"
              aria-live="polite"
            >
              <span className="sd-status-dot" />
              <span>{backendOnline ? "SERVER CONNECTED" : "SERVER OFFLINE"}</span>
            </div>
            <div className="sd-audio-bar" aria-label="Audio settings">
              <button
                type="button"
                className={`sd-audio-pill ${soundEnabled ? "on" : ""}`}
                onClick={() => {
                  soundManager.unlockByUserGesture();
                  onToggleSound();
                  soundManager.playClick();
                }}
                aria-pressed={soundEnabled}
                aria-label={`Sound effects ${soundEnabled ? "on" : "off"}`}
              >
                <span aria-hidden="true">SFX</span>
                <span className="sd-toggle-state">{soundEnabled ? "ON" : "OFF"}</span>
              </button>
              <button
                type="button"
                className={`sd-audio-pill ${musicEnabled ? "on" : ""}`}
                onClick={() => {
                  soundManager.unlockByUserGesture();
                  onToggleMusic();
                  soundManager.playClick();
                }}
                aria-pressed={musicEnabled}
                aria-label={`Music ${musicEnabled ? "on" : "off"}`}
              >
                <span aria-hidden="true">MUSIC</span>
                <span className="sd-toggle-state">{musicEnabled ? "ON" : "OFF"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="sd-title-lockup">
          <span className="sd-eyebrow"><span /> MIDNIGHT RACER · CITY SERIES</span>
          <h1 className="sd-logo">{config?.title || "STRIKEDASH"}</h1>
          <p className="sd-tagline">RUN THE CITY. BEAT THE SYSTEM.</p>
        </div>
      </header>

      <div className="sd-landing-grid">
        <section className="sd-card sd-card-primary" aria-labelledby="run-setup-title">
          <div className="sd-card-header">
            <div>
              <span className="sd-card-kicker">01 / YOUR NIGHT STARTS HERE</span>
              <h2 id="run-setup-title" className="sd-section-title">Set up your run</h2>
            </div>
            <div className="sd-best-badge" title="Personal best score">
              <span>PERSONAL BEST</span>
              <strong>{bestScore}</strong>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="sd-field-group">
              <label htmlFor="player-name" className="sd-label">Runner name</label>
              <input
                id="player-name"
                type="text"
                maxLength={20}
                autoComplete="nickname"
                className="sd-input"
                placeholder="How should we call you?"
                value={playerName}
                aria-invalid={Boolean(validationError)}
                aria-describedby={validationError ? "runner-name-error" : undefined}
                onChange={(event) => {
                  setPlayerName(event.target.value);
                  if (validationError) setValidationError("");
                }}
              />
            </div>

            <fieldset className="sd-field-group sd-difficulty-field">
              <legend className="sd-label">Choose your pace</legend>
              <div className="sd-difficulty-row" role="radiogroup" aria-label="Run difficulty">
                {DIFFICULTY_CARDS.map((item) => {
                  const active = difficulty === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`sd-diff-btn ${active ? "active" : ""}`}
                      onClick={() => handleDifficultyPick(item.id)}
                      aria-pressed={active}
                    >
                      <span className="sd-diff-number">{item.detail}</span>
                      <span className="sd-diff-name">{item.label}</span>
                      <span className="sd-diff-sub">{item.desc}</span>
                      <span className="sd-diff-indicator" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="sd-summary-strip" aria-live="polite">
              <div className="sd-summary-item">
                <span>RUNNER</span>
                <strong>{playerName.trim() || "GUEST"}</strong>
              </div>
              <div className="sd-summary-divider" />
              <div className="sd-summary-item">
                <span>ROUTE</span>
                <strong>AFTER DARK</strong>
              </div>
            </div>

            <button type="submit" className="sd-start-btn" disabled={isStarting}>
              <span>{isStarting ? "PREPARING YOUR RUN" : "START RUN"}</span>
              <span className="sd-start-arrow" aria-hidden="true">↗</span>
            </button>

            {(validationError || backendError) && (
              <div className="sd-error-banner" role="alert">
                <span id={validationError ? "runner-name-error" : undefined}>
                  {validationError || backendError}
                </span>
                {backendError && (
                  <button
                    type="button"
                    className="sd-retry-link"
                    onClick={() => {
                      soundManager.unlockByUserGesture();
                      soundManager.playClick();
                      onRetryConfig();
                    }}
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </form>
        </section>

        <section className="sd-card sd-character-preview" aria-labelledby="character-preview-title">
          <div className="sd-character-copy">
            <span className="sd-card-kicker">03 / BUILT FOR THE NIGHT</span>
            <h2 id="character-preview-title" className="sd-section-title">
              CHARACTER PREVIEW
            </h2>
            <p className="sd-character-description">
              Your runner. Your mission. Your survival.
            </p>
            <div className="sd-character-instructions" aria-label="Runner controls">
              <div className="sd-character-control">
                <kbd>SPACE / UP ARROW</kbd>
                <span>Jump</span>
              </div>
              <div className="sd-character-control">
                <kbd>DOWN ARROW</kbd>
                <span>Slide is not supported in this run.</span>
              </div>
              <p>Avoid obstacles and survive as long as possible.</p>
            </div>
          </div>
          <div className="sd-character-art">
            <CharacterPreview />
          </div>
        </section>

        <aside className="sd-card sd-card-brief" aria-labelledby="race-notes-title">
          <div className="sd-card-kicker">02 / KNOW THE STREETS</div>
          <h2 id="race-notes-title" className="sd-section-title">Race instructions</h2>
          <p className="sd-brief-intro">
            One road. One runner. Stay light on your feet and keep moving.
          </p>
          <ul className="sd-instructions-list">
            <li>
              <span className="sd-keycap">SPACE / ↑</span>
              <span><strong>Jump</strong> over barriers and construction on desktop.</span>
            </li>
            <li>
              <span className="sd-keycap">TAP</span>
              <span><strong>Touch the screen</strong> or use the jump control on mobile.</span>
            </li>
            <li>
              <span className="sd-keycap">P / ESC</span>
              <span><strong>Pause</strong> whenever you need a moment.</span>
            </li>
            <li>
              <span className="sd-keycap">PACE</span>
              <span><strong>Clear hazards</strong> to build score as the run gets faster.</span>
            </li>
          </ul>
          <div className="sd-route-note">
            <span className="sd-route-rule" />
            <span>KEEP YOUR EYES UP. THE CITY DOESN&apos;T SLOW DOWN.</span>
          </div>
        </aside>
      </div>

      <footer className="sd-menu-footer">
        <span>STRIKEDASH</span>
        <span>BUILT FOR THE LONG WAY HOME</span>
      </footer>
    </main>
  );
}
