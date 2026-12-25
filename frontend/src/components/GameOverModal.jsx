"use client";

export default function GameOverModal({
  result,
  onRetry,
  onMainMenu,
  isRestarting,
  errorMessage,
}) {
  if (!result) return null;

  return (
    <div className="sd-overlay" role="dialog" aria-modal="true" aria-labelledby="gameover-heading">
      <div className="sd-modal gameover">
        <div className="sd-gameover-kicker">THE NIGHT RUN IS OVER</div>
        <h2 id="gameover-heading" className="sd-modal-title">
          GAME OVER
        </h2>
        <p className="sd-modal-sub">
          {result.newBestScore
            ? "A new personal best. The city will remember."
            : "The streets will be here when you’re ready."}
        </p>

        <div className="sd-stats-grid">
          <div className="sd-stat-tile highlight-primary">
            <span>Final score</span>
            <strong>{result.finalScore}</strong>
          </div>
          <div className="sd-stat-tile highlight-secondary">
            <span>Best score</span>
            <strong>{result.bestScore}</strong>
          </div>
          <div className="sd-stat-tile">
            <span>Runner</span>
            <strong>{result.playerName}</strong>
          </div>
          <div className="sd-stat-tile">
            <span>Run pace</span>
            <strong>{result.difficulty}</strong>
          </div>
          <div className="sd-stat-tile" style={{ gridColumn: "1 / -1" }}>
            <span>Route reached</span>
            <strong>{result.environmentReached?.name || "Midnight District"}</strong>
          </div>
        </div>

        <div className="sd-modal-actions">
          <button
            type="button"
            className="sd-btn-primary"
            onClick={onRetry}
            disabled={isRestarting}
          >
            {isRestarting ? "REBOOTING..." : "RETRY"}
          </button>
          <button
            type="button"
            className="sd-btn-secondary"
            onClick={onMainMenu}
            disabled={isRestarting}
          >
            MAIN MENU
          </button>
        </div>

        {errorMessage && (
          <div className="sd-error-banner" role="alert">
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
