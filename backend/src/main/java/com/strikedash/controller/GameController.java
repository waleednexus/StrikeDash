package com.strikedash.controller;

import com.strikedash.dto.EndGameRequest;
import com.strikedash.dto.EndGameResponse;
import com.strikedash.dto.GameConfigResponse;
import com.strikedash.dto.ScoreUpdateRequest;
import com.strikedash.dto.ScoreUpdateResponse;
import com.strikedash.dto.StartGameRequest;
import com.strikedash.dto.StartGameResponse;
import com.strikedash.service.GameService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST API controller exposing StrikeDash game configuration and session endpoints.
 */
@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "*")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping("/config")
    public ResponseEntity<GameConfigResponse> getConfig() {
        return ResponseEntity.ok(gameService.getGameConfig());
    }

    @GetMapping("/best-score")
    public ResponseEntity<Map<String, Integer>> getBestScore(
            @RequestParam(value = "playerName", required = false) String playerName
    ) {
        return ResponseEntity.ok(Map.of("bestScore", gameService.getBestScoreForPlayer(playerName)));
    }

    @PostMapping("/start")
    public ResponseEntity<StartGameResponse> startGame(@RequestBody StartGameRequest request) {
        return ResponseEntity.ok(gameService.startGame(request));
    }

    @PostMapping("/score")
    public ResponseEntity<ScoreUpdateResponse> updateScore(@RequestBody ScoreUpdateRequest request) {
        return ResponseEntity.ok(gameService.updateScore(request));
    }

    @PostMapping("/end")
    public ResponseEntity<EndGameResponse> endGame(@RequestBody EndGameRequest request) {
        return ResponseEntity.ok(gameService.endGame(request));
    }
}
