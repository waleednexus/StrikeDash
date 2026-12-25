package com.strikedash.model;

/**
 * Airborne hovering drone obstacle that oscillates vertically while scrolling left.
 * Demonstrates runtime Polymorphism by overriding update(double) with wave motion.
 */
public class FlyingObstacle extends Obstacle {

    private final double baseY;
    private final double amplitude;
    private final double frequency;
    private double elapsedTime;

    public FlyingObstacle(double x, double groundY, double speed) {
        super("Hover Drone", x, groundY - 108.0, 46.0, 28.0, speed, 20);
        this.baseY = groundY - 108.0;
        this.amplitude = 18.0;
        this.frequency = 4.2;
        this.elapsedTime = 0.0;
    }

    @Override
    public void update(double deltaTime) {
        move(deltaTime);
        if (deltaTime > 0 && isActive()) {
            elapsedTime += deltaTime;
            double newY = baseY + Math.sin(elapsedTime * frequency) * amplitude;
            setY(newY);
        }
    }

    @Override
    public String getObjectType() {
        return "FLYING";
    }

    @Override
    public String getBehaviorDescription() {
        return "Hovering drone that oscillates vertically in mid-air while advancing.";
    }

    public double getAmplitude() {
        return amplitude;
    }

    public double getFrequency() {
        return frequency;
    }
}
