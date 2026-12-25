package com.strikedash;

import com.strikedash.config.GameConfig;
import com.strikedash.engine.GameEngine;
import com.strikedash.interfaces.Jumpable;
import com.strikedash.model.BlockObstacle;
import com.strikedash.model.CollisionManager;
import com.strikedash.model.Difficulty;
import com.strikedash.model.EnvironmentManager;
import com.strikedash.model.FlyingObstacle;
import com.strikedash.model.GameObject;
import com.strikedash.model.Obstacle;
import com.strikedash.model.Player;
import com.strikedash.model.ScoreManager;
import com.strikedash.model.SpikeObstacle;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class StrikeDashOopTests {

    @Test
    void encapsulationRejectsInvalidPlayerNameAndNegativePoints() {
        assertThrows(IllegalArgumentException.class, () -> new Player("   "));
        ScoreManager manager = new ScoreManager(0, 1.0);
        assertThrows(IllegalArgumentException.class, () -> manager.addScore(-10));
    }

    @Test
    void polymorphismUpdatesDifferentGameObjectsViaDynamicDispatch() {
        Player player = new Player("Alex");
        player.jump();
        assertTrue(((Jumpable) player).isJumping());

        Obstacle spike = new SpikeObstacle(500, Player.DEFAULT_GROUND_Y, 400);
        Obstacle block = new BlockObstacle(650, Player.DEFAULT_GROUND_Y, 400, true);
        Obstacle drone = new FlyingObstacle(800, Player.DEFAULT_GROUND_Y, 400);

        double initialDroneY = drone.getY();
        GameEngine engine = new GameEngine();
        List<GameObject> worldObjects = List.of(player, spike, block, drone);
        engine.updateWorld(worldObjects, 0.25);

        assertTrue(spike.getX() < 500);
        assertTrue(block.getX() < 650);
        assertTrue(drone.getX() < 800);
        assertNotEquals(initialDroneY, drone.getY());
        assertNotEquals(Player.DEFAULT_GROUND_Y - Player.DEFAULT_HEIGHT, player.getY());
    }

    @Test
    void overloadedScoreManagerMethodsAwardExpectedPoints() {
        ScoreManager scoreManager = new ScoreManager(0, 1.5);
        assertEquals(10, scoreManager.addScore(10));
        assertEquals(30, scoreManager.addScore(10, 2.0));

        Obstacle drone = new FlyingObstacle(400, Player.DEFAULT_GROUND_Y, 400);
        assertEquals(60, scoreManager.addScore(drone));
        assertTrue(drone.isPassed());
    }

    @Test
    void collisionManagerDetectsOverlapThroughCollidableInterface() {
        Player player = new Player("Neo");
        Obstacle overlappingSpike = new SpikeObstacle(player.getX(), Player.DEFAULT_GROUND_Y, 400);
        Obstacle farBlock = new BlockObstacle(900, Player.DEFAULT_GROUND_Y, 400, false);

        CollisionManager collisionManager = new CollisionManager();
        Obstacle hit = collisionManager.checkCollision(player, List.of(farBlock, overlappingSpike));
        assertNotNull(hit);
        assertEquals("SPIKE", hit.getObjectType());
    }

    @Test
    void environmentManagerRespectsConfigurableThresholds() {
        GameConfig config = new GameConfig(100, 200, 300);
        EnvironmentManager envManager = new EnvironmentManager(config);

        assertEquals("NEON_CITY", envManager.determineEnvironment(0).getCode());
        assertEquals("CYBER_WORLD", envManager.determineEnvironment(100).getCode());
        assertEquals("LAVA_DIMENSION", envManager.determineEnvironment(250).getCode());
        assertEquals("COSMIC_GALAXY", envManager.determineEnvironment(300).getCode());
        assertTrue(envManager.hasEnvironmentChanged(95, 105));
    }

    @Test
    void difficultyParsingValidatesInput() {
        assertEquals(Difficulty.HARD, Difficulty.fromString("hard"));
        assertThrows(IllegalArgumentException.class, () -> Difficulty.fromString("extreme"));
    }
}
