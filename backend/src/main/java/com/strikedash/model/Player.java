package com.strikedash.model;

import com.strikedash.interfaces.Jumpable;

/**
 * Represents the playable StrikeDash runner character.
 * Demonstrates Inheritance (extends GameObject), Abstraction (implements Jumpable),
 * Encapsulation (validated private state), and Polymorphism (overloaded constructors and overridden methods).
 */
public class Player extends GameObject implements Jumpable {

    public static final double DEFAULT_X = 210.0;
    public static final double DEFAULT_GROUND_Y = 390.0;
    public static final double DEFAULT_WIDTH = 36.0;
    public static final double DEFAULT_HEIGHT = 56.0;
    public static final double DEFAULT_JUMP_FORCE = 690.0;
    public static final double DEFAULT_GRAVITY = 1950.0;

    private String name;
    private double velocityY;
    private double gravity;
    private double jumpForce;
    private double groundY;
    private boolean jumping;
    private String animationState;

    /**
     * Overloaded constructor #1: creates a player with default runner dimensions and physics.
     *
     * @param name player display name
     */
    public Player(String name) {
        this(name, DEFAULT_X, DEFAULT_GROUND_Y, DEFAULT_JUMP_FORCE, DEFAULT_GRAVITY);
    }

    /**
     * Overloaded constructor #2: creates a player with custom placement and jump physics.
     *
     * @param name      player display name
     * @param x         horizontal position
     * @param groundY   ground baseline Y coordinate
     * @param jumpForce upward jump impulse
     * @param gravity   downward gravitational acceleration
     */
    public Player(String name, double x, double groundY, double jumpForce, double gravity) {
        super(x, groundY - DEFAULT_HEIGHT, DEFAULT_WIDTH, DEFAULT_HEIGHT, 0.0);
        setName(name);
        setGroundY(groundY);
        setJumpForce(jumpForce);
        setGravity(gravity);
        this.velocityY = 0.0;
        this.jumping = false;
        this.animationState = "RUNNING";
    }

    @Override
    public void jump() {
        if (!jumping && isActive()) {
            this.velocityY = -jumpForce;
            this.jumping = true;
            this.animationState = "JUMPING";
        }
    }

    @Override
    public boolean isJumping() {
        return jumping;
    }

    @Override
    public double getJumpForce() {
        return jumpForce;
    }

    /**
     * Applies gravity and vertical jump integration for the runner.
     */
    @Override
    public void move(double deltaTime) {
        if (deltaTime <= 0 || !isActive()) {
            return;
        }
        if (jumping) {
            velocityY += gravity * deltaTime;
            double nextY = getY() + velocityY * deltaTime;
            double floorTopY = groundY - getHeight();
            if (nextY >= floorTopY) {
                setY(floorTopY);
                velocityY = 0.0;
                jumping = false;
                animationState = "LANDING";
            } else {
                setY(nextY);
                animationState = "JUMPING";
            }
        } else if ("LANDING".equals(animationState)) {
            animationState = "RUNNING";
        }
    }

    @Override
    public void update(double deltaTime) {
        move(deltaTime);
    }

    @Override
    public String getObjectType() {
        return "PLAYER";
    }

    /**
     * Uses a slightly inset hitbox so visual clothing/cap edges feel fair during tight jumps.
     */
    @Override
    public double getHitboxX() {
        return getX() + 6.0;
    }

    @Override
    public double getHitboxY() {
        return getY() + 4.0;
    }

    @Override
    public double getHitboxWidth() {
        return getWidth() - 12.0;
    }

    @Override
    public double getHitboxHeight() {
        return getHeight() - 6.0;
    }

    public void triggerGameOver() {
        setActive(false);
        this.animationState = "GAME_OVER";
    }

    public void resetToGround() {
        setActive(true);
        setY(groundY - getHeight());
        this.velocityY = 0.0;
        this.jumping = false;
        this.animationState = "RUNNING";
    }

    public String getName() {
        return name;
    }

    public final void setName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Player name must not be empty.");
        }
        String trimmed = name.trim();
        if (trimmed.length() > 20) {
            throw new IllegalArgumentException("Player name cannot exceed 20 characters.");
        }
        this.name = trimmed;
    }

    public double getVelocityY() {
        return velocityY;
    }

    public double getGravity() {
        return gravity;
    }

    public final void setGravity(double gravity) {
        if (gravity <= 0) {
            throw new IllegalArgumentException("Gravity must be positive.");
        }
        this.gravity = gravity;
    }

    public final void setJumpForce(double jumpForce) {
        if (jumpForce <= 0) {
            throw new IllegalArgumentException("Jump force must be positive.");
        }
        this.jumpForce = jumpForce;
    }

    public double getGroundY() {
        return groundY;
    }

    public final void setGroundY(double groundY) {
        if (groundY <= 0) {
            throw new IllegalArgumentException("Ground Y must be positive.");
        }
        this.groundY = groundY;
    }

    public String getAnimationState() {
        return animationState;
    }
}
