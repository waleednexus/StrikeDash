package com.strikedash.model;

/**
 * Ground-mounted neon energy spike obstacle.
 * Overrides hitbox geometry to match its tapered triangular silhouette.
 */
public class SpikeObstacle extends Obstacle {

    public SpikeObstacle(double x, double groundY, double speed) {
        super("Neon Spike", x, groundY - 40.0, 34.0, 40.0, speed, 10);
    }

    @Override
    public void update(double deltaTime) {
        move(deltaTime);
    }

    @Override
    public String getObjectType() {
        return "SPIKE";
    }

    @Override
    public String getBehaviorDescription() {
        return "Stationary ground spike with a tapered triangular hitbox.";
    }

    @Override
    public double getHitboxX() {
        return getX() + 6.0;
    }

    @Override
    public double getHitboxY() {
        return getY() + 8.0;
    }

    @Override
    public double getHitboxWidth() {
        return getWidth() - 12.0;
    }

    @Override
    public double getHitboxHeight() {
        return getHeight() - 8.0;
    }
}
