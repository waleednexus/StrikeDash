package com.strikedash.engine;

import com.strikedash.model.BlockObstacle;
import com.strikedash.model.CollisionManager;
import com.strikedash.model.Difficulty;
import com.strikedash.model.FlyingObstacle;
import com.strikedash.model.GameObject;
import com.strikedash.model.GameSession;
import com.strikedash.model.Obstacle;
import com.strikedash.model.Player;
import com.strikedash.model.SpikeObstacle;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Core OOP game engine coordinating polymorphic GameObject updates, speed scaling,
 * obstacle instantiation, and collision checks.
 */
@Component
public class GameEngine {

    private final CollisionManager collisionManager;

    public GameEngine() {
        this.collisionManager = new CollisionManager();
    }

    /**
     * Demonstrates dynamic method dispatch by updating a heterogeneous list of GameObjects.
     */
    public void updateWorld(List<GameObject> gameObjects, double deltaTime) {
        if (gameObjects == null || deltaTime <= 0) {
            return;
        }
        for (GameObject obj : gameObjects) {
            if (obj != null && obj.isActive()) {
                obj.update(deltaTime);
            }
        }
    }

    /**
     * Factory method creating concrete Obstacle subclasses polymorphically.
     */
    public Obstacle createObstacle(String type, double x, double groundY, double speed) {
        if (type == null) {
            return new SpikeObstacle(x, groundY, speed);
        }
        switch (type.trim().toUpperCase()) {
            case "BLOCK":
            case "ENERGY_BARRIER":
                return new BlockObstacle(x, groundY, speed, false);
            case "TALL_BLOCK":
            case "ROAD_OBSTACLE":
                return new BlockObstacle(x, groundY, speed, true);
            case "FLYING":
            case "DRONE":
                return new FlyingObstacle(x, groundY, speed);
            case "SPIKE":
            case "LASER":
            default:
                return new SpikeObstacle(x, groundY, speed);
        }
    }

    /**
     * Calculates progressive runner speed clamped by the difficulty maximum.
     */
    public double calculateCurrentSpeed(Difficulty difficulty, int score) {
        double raw = difficulty.getBaseSpeed() + Math.max(0, score) * difficulty.getSpeedIncrementPerPoint();
        return Math.min(difficulty.getMaxSpeed(), raw);
    }

    /**
     * Runs a collision pass for the given session using CollisionManager.
     */
    public Obstacle detectCollision(GameSession session) {
        return collisionManager.checkCollision(session.getPlayer(), session.getObstacles());
    }

    /**
     * Creates a configured Player instance for the chosen difficulty.
     */
    public Player createPlayer(String playerName, Difficulty difficulty) {
        return new Player(
                playerName,
                Player.DEFAULT_X,
                Player.DEFAULT_GROUND_Y,
                difficulty.getJumpForce(),
                difficulty.getGravity()
        );
    }
}
