package com.strikedash.model;

import com.strikedash.interfaces.Collidable;

import java.util.List;

/**
 * Performs collision detection through the Collidable interface abstraction.
 * Demonstrates Abstraction and Polymorphism across Player and Obstacle subclasses.
 */
public class CollisionManager {

    /**
     * Checks whether the player (or any Collidable) intersects any obstacle in the list.
     *
     * @param subject   the primary Collidable entity (e.g., Player)
     * @param obstacles list of Collidable obstacles
     * @return the first colliding Obstacle, or null if clear
     */
    public Obstacle checkCollision(Collidable subject, List<Obstacle> obstacles) {
        if (subject == null || obstacles == null) {
            return null;
        }
        for (Obstacle obstacle : obstacles) {
            if (obstacle != null && obstacle.isActive() && subject.collidesWith(obstacle)) {
                return obstacle;
            }
        }
        return null;
    }
}
