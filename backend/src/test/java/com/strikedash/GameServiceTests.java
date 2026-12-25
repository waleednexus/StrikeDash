package com.strikedash;

import com.strikedash.config.GameConfig;
import com.strikedash.dto.EndGameRequest;
import com.strikedash.dto.EndGameResponse;
import com.strikedash.dto.ScoreUpdateRequest;
import com.strikedash.dto.ScoreUpdateResponse;
import com.strikedash.dto.StartGameRequest;
import com.strikedash.dto.StartGameResponse;
import com.strikedash.engine.GameEngine;
import com.strikedash.service.GameService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GameServiceTests {

    @Test
    void fullSessionLifecycleTracksScoreEnvironmentAndBestScore() {
        GameConfig config = new GameConfig(100, 200, 300);
        GameService service = new GameService(config, new GameEngine());

        StartGameRequest startReq = new StartGameRequest();
        startReq.setPlayerName("Zayd");
        startReq.setDifficulty("MEDIUM");

        StartGameResponse started = service.startGame(startReq);
        assertNotNull(started.getSessionId());
        assertEquals("NEON_CITY", started.getEnvironment().getCode());

        ScoreUpdateRequest scoreReq = new ScoreUpdateRequest();
        scoreReq.setSessionId(started.getSessionId());
        scoreReq.setObstaclesCleared(5);
        scoreReq.setObstacleType("FLYING");

        ScoreUpdateResponse updated = service.updateScore(scoreReq);
        assertEquals(120, updated.getCurrentScore());
        assertTrue(updated.isEnvironmentChanged());
        assertEquals("CYBER_WORLD", updated.getEnvironment().getCode());

        EndGameRequest endReq = new EndGameRequest();
        endReq.setSessionId(started.getSessionId());
        endReq.setCollidedObstacleType("SPIKE");

        EndGameResponse ended = service.endGame(endReq);
        assertEquals(120, ended.getFinalScore());
        assertEquals(120, ended.getBestScore());
        assertEquals("Cyber World", ended.getEnvironmentReached().getName());
        assertTrue(ended.isNewBestScore());
    }

    @Test
    void subsequentRunReportsNewBestOnlyWhenPreviousBestIsSurpassed() {
        GameConfig config = new GameConfig(100, 200, 300);
        GameService service = new GameService(config, new GameEngine());

        StartGameRequest firstRun = new StartGameRequest();
        firstRun.setPlayerName("Zayd");
        firstRun.setDifficulty("MEDIUM");
        StartGameResponse s1 = service.startGame(firstRun);

        ScoreUpdateRequest u1 = new ScoreUpdateRequest();
        u1.setSessionId(s1.getSessionId());
        u1.setObstaclesCleared(5);
        u1.setObstacleType("FLYING");
        service.updateScore(u1);

        EndGameRequest e1 = new EndGameRequest();
        e1.setSessionId(s1.getSessionId());
        e1.setCollidedObstacleType("SPIKE");
        assertTrue(service.endGame(e1).isNewBestScore());

        // Second run scores 48 (< 120): should preserve 120 as best and set newBestScore=false
        StartGameResponse s2 = service.startGame(firstRun);
        assertEquals(120, s2.getBestScore());

        ScoreUpdateRequest u2 = new ScoreUpdateRequest();
        u2.setSessionId(s2.getSessionId());
        u2.setObstaclesCleared(2);
        u2.setObstacleType("FLYING");
        service.updateScore(u2);

        EndGameRequest e2 = new EndGameRequest();
        e2.setSessionId(s2.getSessionId());
        e2.setCollidedObstacleType("BLOCK");
        EndGameResponse ended2 = service.endGame(e2);
        assertEquals(48, ended2.getFinalScore());
        assertEquals(120, ended2.getBestScore());
        assertFalse(ended2.isNewBestScore());
        assertEquals(120, service.getBestScoreForPlayer("Zayd"));
    }

    @Test
    void supportsV2CyberpunkObstacleTypesInScoreUpdates() {
        GameConfig config = new GameConfig(100, 200, 300);
        GameService service = new GameService(config, new GameEngine());

        StartGameRequest req = new StartGameRequest();
        req.setPlayerName("Kai");
        req.setDifficulty("EASY");
        StartGameResponse started = service.startGame(req);

        int lastScore = 0;
        for (String type : new String[]{"LASER", "ENERGY_BARRIER", "ROAD_OBSTACLE", "DRONE"}) {
            ScoreUpdateRequest update = new ScoreUpdateRequest();
            update.setSessionId(started.getSessionId());
            update.setObstaclesCleared(1);
            update.setObstacleType(type);
            lastScore = service.updateScore(update).getCurrentScore();
        }

        assertEquals(55, lastScore);
    }
}
