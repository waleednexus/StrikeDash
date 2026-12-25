package com.strikedash.model;

/**
 * Abstract base class for all obstacles moving toward the player.
 * Demonstrates Inheritance and Polymorphism.
 */
public abstract class Obstacle extends GameObject {

    private final String obstacleName;
    private final int pointsValue;
    private boolean passed;

    protected Obstacle(
            String obstacleName,
            double x,
            double y,
            double width,
            double height,
            double speed,
            int pointsValue
    ) {
        super(x, y, width, height, speed);
        if (pointsValue < 0) {
            throw new IllegalArgumentException("Obstacle points value cannot be negative.");
        }
        this.obstacleName = obstacleName;
        this.pointsValue = pointsValue;
        this.passed = false;
    }

    /**
     * Standard horizontal scrolling from right to left.
     */
    @Override
    public void move(double deltaTime) {
        if (deltaTime <= 0 || !isActive()) {
            return;
        }
        setX(getX() - getSpeed() * deltaTime);
        if (getX() + getWidth() < -50.0) {
            setActive(false);
        }
    }

    /**
     * Subclasses describe their distinct movement or collision behavior.
     */
    public abstract String getBehaviorDescription();

    public String getObstacleName() {
        return obstacleName;
    }

    public int getPointsValue() {
        return pointsValue;
    }

    public boolean isPassed() {
        return passed;
    }

    public void markPassed() {
        this.passed = true;
    }
}
