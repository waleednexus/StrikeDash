package com.strikedash.model;

import com.strikedash.interfaces.Collidable;
import com.strikedash.interfaces.Movable;

import java.util.UUID;

/**
 * Abstract base class for all interactive entities in the StrikeDash world.
 * Demonstrates Abstraction, Encapsulation, and serves as the root of Inheritance.
 */
public abstract class GameObject implements Movable, Collidable {

    private final String id;
    private double x;
    private double y;
    private double width;
    private double height;
    private double speed;
    private boolean active;

    protected GameObject(double x, double y, double width, double height, double speed) {
        this.id = UUID.randomUUID().toString();
        this.x = x;
        this.y = y;
        setWidth(width);
        setHeight(height);
        setSpeed(speed);
        this.active = true;
    }

    /**
     * Each concrete subclass implements its own frame-by-frame update logic.
     *
     * @param deltaTime elapsed time in seconds
     */
    public abstract void update(double deltaTime);

    /**
     * Identifies the specific runtime type of this game object.
     *
     * @return type identifier string
     */
    public abstract String getObjectType();

    @Override
    public boolean collidesWith(Collidable other) {
        if (other == null || !this.active) {
            return false;
        }
        return getHitboxX() < other.getHitboxX() + other.getHitboxWidth()
                && getHitboxX() + getHitboxWidth() > other.getHitboxX()
                && getHitboxY() < other.getHitboxY() + other.getHitboxHeight()
                && getHitboxY() + getHitboxHeight() > other.getHitboxY();
    }

    @Override
    public double getHitboxX() {
        return x;
    }

    @Override
    public double getHitboxY() {
        return y;
    }

    @Override
    public double getHitboxWidth() {
        return width;
    }

    @Override
    public double getHitboxHeight() {
        return height;
    }

    public String getId() {
        return id;
    }

    public double getX() {
        return x;
    }

    public void setX(double x) {
        this.x = x;
    }

    public double getY() {
        return y;
    }

    public void setY(double y) {
        this.y = y;
    }

    public double getWidth() {
        return width;
    }

    public final void setWidth(double width) {
        if (width <= 0) {
            throw new IllegalArgumentException("Width must be positive.");
        }
        this.width = width;
    }

    public double getHeight() {
        return height;
    }

    public final void setHeight(double height) {
        if (height <= 0) {
            throw new IllegalArgumentException("Height must be positive.");
        }
        this.height = height;
    }

    @Override
    public double getSpeed() {
        return speed;
    }

    @Override
    public final void setSpeed(double speed) {
        if (speed < 0) {
            throw new IllegalArgumentException("Speed cannot be negative.");
        }
        this.speed = speed;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
