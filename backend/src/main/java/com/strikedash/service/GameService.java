package com.strikedash.service;

import com.strikedash.config.GameConfig;
import com.strikedash.dto.EndGameRequest;
import com.strikedash.dto.EndGameResponse;
import com.strikedash.dto.GameConfigResponse;
import com.strikedash.dto.GameConfigResponse.DifficultyPresetDto;
import com.strikedash.dto.ScoreUpdateRequest;
import com.strikedash.dto.ScoreUpdateResponse;
import com.strikedash.dto.StartGameRequest;
import com.strikedash.dto.StartGameResponse;
import com.strikedash.engine.GameEngine;
import com.strikedash.model.Difficulty;
import com.strikedash.model.EnvironmentManager;
import com.strikedash.model.EnvironmentManager.EnvironmentTheme;
import com.strikedash.model.GameSession;
import com.strikedash.model.Obstacle;
import com.strikedash.model.Player;
import com.strikedash.model.ScoreManager;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Orchestrates StrikeDash in-memory game sessions, validation, score progression,
 * and dynamic environment unlocks without any database.
 */
@Service
public class GameService {

    private final GameConfig gameConfig;
    private final GameEngine gameEngine;
    private final EnvironmentManager environmentManager;
    private final Map<String, GameSession> sessions = new ConcurrentHashMap<>();
    private final Map<String, Integer> bestScoresByPlayer = new ConcurrentHashMap<>();

    public GameService(GameConfig gameConfig, GameEngine gameEngine) {
        this.gameConfig = gameConfig;
        this.gameEngine = gameEngine;
        this.environmentManager = new EnvironmentManager(gameConfig);
    }

    public GameConfigResponse getGameConfig() {
        List<DifficultyPresetDto> difficultyDtos = Arrays.stream(Difficulty.values())
                .map(d -> new DifficultyPresetDto(
                        d.name(),
                        d.getDisplayName(),
                        d.getBaseSpeed(),
                        d.getMaxSpeed(),
                        d.getSpeedIncrementPerPoint(),
                        d.getMinObstacleGap(),
                        d.getMaxObstacleGap(),
                        d.getSpawnFrequency(),
                        d.getJumpForce(),
                        d.getGravity(),
                        d.getScoreMultiplier()
                ))
                .collect(Collectors.toList());

        Map<String, Integer> thresholds = new LinkedHashMap<>();
        thresholds.put("NEON_CITY", 0);
        thresholds.put("CYBER_WORLD", gameConfig.getCyberWorldThreshold());
        thresholds.put("LAVA_DIMENSION", gameConfig.getLavaDimensionThreshold());
        thresholds.put("COSMIC_GALAXY", gameConfig.getCosmicGalaxyThreshold());

        return new GameConfigResponse(
                gameConfig.getGameTitle(),
                gameConfig.getTagline(),
                difficultyDtos,
                environmentManager.getAllEnvironments(),
                thresholds
        );
    }

    public StartGameResponse startGame(StartGameRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Start game request body is required.");
        }
        Difficulty difficulty = Difficulty.fromString(request.getDifficulty());
        Player player = gameEngine.createPlayer(request.getPlayerName(), difficulty);

        String playerKey = normalizePlayerKey(player.getName());
        int previousBest = bestScoresByPlayer.getOrDefault(playerKey, 0);

        ScoreManager scoreManager = new ScoreManager(previousBest, difficulty.getScoreMultiplier());
        GameSession session = new GameSession(player, difficulty, scoreManager, environmentManager);
        sessions.put(session.getSessionId(), session);

        EnvironmentTheme initialEnvironment = environmentManager.determineEnvironment(0);
        return new StartGameResponse(
                session.getSessionId(),
                player.getName(),
                difficulty.name(),
                scoreManager.getCurrentScore(),
                scoreManager.getBestScore(),
                difficulty.getBaseSpeed(),
                difficulty.getMaxSpeed(),
                difficulty.getSpeedIncrementPerPoint(),
                difficulty.getMinObstacleGap(),
                difficulty.getMaxObstacleGap(),
                difficulty.getSpawnFrequency(),
                difficulty.getJumpForce(),
                difficulty.getGravity(),
                difficulty.getScoreMultiplier(),
                initialEnvironment
        );
    }

    public ScoreUpdateResponse updateScore(ScoreUpdateRequest request) {
        if (request == null || request.getSessionId() == null || request.getSessionId().isBlank()) {
            throw new IllegalArgumentException("Valid sessionId is required.");
        }
        if (request.getObstaclesCleared() <= 0 || request.getObstaclesCleared() > 50) {
            throw new IllegalArgumentException("obstaclesCleared must be between 1 and 50.");
        }

        GameSession session = getActiveSession(request.getSessionId());
        ScoreManager scoreManager = session.getScoreManager();
        int previousScore = scoreManager.getCurrentScore();

        for (int i = 0; i < request.getObstaclesCleared(); i++) {
            Obstacle clearedObstacle = gameEngine.createObstacle(
                    request.getObstacleType(),
                    Player.DEFAULT_X - 40.0,
                    Player.DEFAULT_GROUND_Y,
                    session.getCurrentSpeed()
            );
            scoreManager.addScore(clearedObstacle);
        }

        int newScore = scoreManager.getCurrentScore();
        updatePlayerBestScore(session.getPlayer().getName(), scoreManager.getBestScore());

        double updatedSpeed = gameEngine.calculateCurrentSpeed(session.getDifficulty(), newScore);
        session.updateEnvironmentAndSpeed(updatedSpeed);

        boolean environmentChanged = environmentManager.hasEnvironmentChanged(previousScore, newScore);
        EnvironmentTheme currentEnvironment = environmentManager.determineEnvironment(newScore);

        return new ScoreUpdateResponse(
                session.getSessionId(),
                newScore,
                scoreManager.getBestScore(),
                scoreManager.getObstaclesPassed(),
                updatedSpeed,
                environmentChanged,
                currentEnvironment
        );
    }

    public EndGameResponse endGame(EndGameRequest request) {
        if (request == null || request.getSessionId() == null || request.getSessionId().isBlank()) {
            throw new IllegalArgumentException("Valid sessionId is required.");
        }

        GameSession session = sessions.get(request.getSessionId());
        if (session == null) {
            throw new NoSuchElementException("Game session not found: " + request.getSessionId());
        }

        ScoreManager scoreManager = session.getScoreManager();
        String playerKey = normalizePlayerKey(session.getPlayer().getName());
        int priorBest = bestScoresByPlayer.getOrDefault(playerKey, 0);

        if (session.isActive()) {
            if (request.getFinalScore() != null && request.getFinalScore() > scoreManager.getCurrentScore()) {
                int delta = request.getFinalScore() - scoreManager.getCurrentScore();
                scoreManager.addScore(delta);
            }
            session.endSession();
        }

        int finalScore = scoreManager.getCurrentScore();
        int updatedBest = Math.max(priorBest, scoreManager.getBestScore());
        bestScoresByPlayer.put(playerKey, updatedBest);

        EnvironmentTheme reachedEnvironment = environmentManager.determineEnvironment(finalScore);
        String collidedType = request.getCollidedObstacleType() != null && !request.getCollidedObstacleType().isBlank()
                ? request.getCollidedObstacleType().trim().toUpperCase()
                : "UNKNOWN";

        boolean newBest = scoreManager.isNewBestScore() && finalScore >= updatedBest;

        return new EndGameResponse(
                session.getSessionId(),
                session.getPlayer().getName(),
                session.getDifficulty().getDisplayName(),
                finalScore,
                updatedBest,
                scoreManager.getObstaclesPassed(),
                collidedType,
                reachedEnvironment,
                newBest
        );
    }

    public int getBestScoreForPlayer(String playerName) {
        if (playerName == null || playerName.isBlank()) {
            return bestScoresByPlayer.values().stream().mapToInt(Integer::intValue).max().orElse(0);
        }
        return bestScoresByPlayer.getOrDefault(normalizePlayerKey(playerName), 0);
    }

    private GameSession getActiveSession(String sessionId) {
        GameSession session = sessions.get(sessionId);
        if (session == null) {
            throw new NoSuchElementException("Game session not found: " + sessionId);
        }
        if (!session.isActive() || session.isGameOver()) {
            throw new IllegalStateException("Game session has already ended.");
        }
        return session;
    }

    private void updatePlayerBestScore(String playerName, int bestScore) {
        String key = normalizePlayerKey(playerName);
        bestScoresByPlayer.merge(key, bestScore, Math::max);
    }

    private String normalizePlayerKey(String playerName) {
        return playerName.trim().toLowerCase();
    }
}
