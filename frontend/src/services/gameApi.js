import { DEFAULT_API_BASE_URL } from "../game/constants";

async function request(path, options = {}) {
  const response = await fetch(`${DEFAULT_API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `API request failed (${response.status})`);
  }
  return data;
}

export const gameApi = {
  getConfig() {
    return request("/config", { method: "GET" });
  },

  getBestScore(playerName) {
    const query = playerName ? `?playerName=${encodeURIComponent(playerName)}` : "";
    return request(`/best-score${query}`, { method: "GET" });
  },

  startGame(playerName, difficulty) {
    return request("/start", {
      method: "POST",
      body: JSON.stringify({ playerName, difficulty }),
    });
  },

  updateScore(sessionId, obstaclesCleared, obstacleType) {
    return request("/score", {
      method: "POST",
      body: JSON.stringify({ sessionId, obstaclesCleared, obstacleType }),
    });
  },

  endGame(sessionId, finalScore, collidedObstacleType) {
    return request("/end", {
      method: "POST",
      body: JSON.stringify({ sessionId, finalScore, collidedObstacleType }),
    });
  },
};
