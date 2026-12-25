# STRIKEDASH — Futuristic 2D Endless Runner

> **Run Fast. Dodge Smart. Beat the Future.**

StrikeDash is a responsive, futuristic 2D endless runner web game built with **Next.js / React + HTML5 Canvas** on the frontend and a **Java 25 + Spring Boot** backend designed around the four fundamental pillars of **Object-Oriented Programming (OOP)**.

---

## Project Structure

```text
StrikeDash/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/strikedash/
│       │   ├── StrikeDashApplication.java
│       │   ├── config/
│       │   │   ├── CorsConfig.java
│       │   │   └── GameConfig.java
│       │   ├── controller/
│       │   │   ├── GameController.java
│       │   │   └── GlobalExceptionHandler.java
│       │   ├── dto/
│       │   │   ├── ApiErrorResponse.java
│       │   │   ├── EndGameRequest.java
│       │   │   ├── EndGameResponse.java
│       │   │   ├── GameConfigResponse.java
│       │   │   ├── ScoreUpdateRequest.java
│       │   │   ├── ScoreUpdateResponse.java
│       │   │   ├── StartGameRequest.java
│       │   │   └── StartGameResponse.java
│       │   ├── engine/
│       │   │   └── GameEngine.java
│       │   ├── interfaces/
│       │   │   ├── Collidable.java
│       │   │   ├── Jumpable.java
│       │   │   └── Movable.java
│       │   ├── model/
│       │   │   ├── BlockObstacle.java
│       │   │   ├── CollisionManager.java
│       │   │   ├── Difficulty.java
│       │   │   ├── EnvironmentManager.java
│       │   │   ├── FlyingObstacle.java
│       │   │   ├── GameObject.java
│       │   │   ├── GameSession.java
│       │   │   ├── Obstacle.java
│       │   │   ├── Player.java
│       │   │   ├── ScoreManager.java
│       │   │   └── SpikeObstacle.java
│       │   └── service/
│       │       └── GameService.java
│       ├── main/resources/application.properties
│       └── test/java/com/strikedash/
│           ├── GameServiceTests.java
│           └── StrikeDashOopTests.java
├── frontend/
│   ├── next.config.mjs
│   ├── package.json
│   ├── public/favicon.svg
│   └── src/
│       ├── app/
│       │   ├── globals.css
│       │   ├── layout.js
│       │   └── page.js
│       ├── components/
│       │   ├── GameCanvas.jsx
│       │   ├── GameOverModal.jsx
│       │   ├── GameScreen.jsx
│       │   └── LandingPage.jsx
│       ├── game/
│       │   ├── audio.js
│       │   ├── characterRenderer.js
│       │   ├── constants.js
│       │   ├── environmentRenderer.js
│       │   ├── obstacleRenderer.js
│       │   ├── particleSystem.js
│       │   └── runnerEngine.js
│       ├── services/
│       │   └── gameApi.js
│       └── styles/
│           └── strikedash.css
└── README.md
```

---

## How to Run

### Prerequisites
- **Java 25+** (JDK 25 or newer)
- **Apache Maven 3.8+**
- **Node.js 18+** & **npm**

### 1. Start the Java Spring Boot Backend (Port 8080)
```bash
cd backend
mvn spring-boot:run
```
To run the backend unit tests:
```bash
cd backend
mvn test
```

### 2. Start the Next.js Frontend (Port 3000)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## The Four Pillars of OOP in StrikeDash (Java Backend)

### 1. Encapsulation
All domain fields are `private` and protected by getters, controlled setters, and input validation:
- **`Player`** (`com.strikedash.model.Player`): validates `setName(String)` (non-empty, max 20 chars), `setJumpForce(double)`, `setGravity(double)`, and `setGroundY(double)`. Exposes state mutations only through `jump()`, `move(double)`, `resetToGround()`, and `triggerGameOver()`.
- **`ScoreManager`** (`com.strikedash.model.ScoreManager`): keeps `currentScore`, `bestScore`, and `obstaclesPassed` private; rejects negative points and automatically maintains the session high score inside `addScore(...)`.
- **`GameSession`** (`com.strikedash.model.GameSession`): encapsulates in-memory session state (`active`, `gameOver`, `obstacles`, `currentSpeed`), returning an unmodifiable view of obstacles via `getObstacles()`.

### 2. Inheritance
Shared position, dimensions, speed, and bounding-box logic are inherited cleanly to eliminate duplication:
- **`GameObject`** (abstract root) -> **`Player extends GameObject`**
- **`GameObject`** -> **`Obstacle extends GameObject`** (abstract obstacle base) -> **`SpikeObstacle`**, **`BlockObstacle`**, **`FlyingObstacle`**
- Subclasses reuse `getX()`, `getY()`, `getWidth()`, `getHeight()`, `setSpeed()`, and `collidesWith(Collidable)` directly from `GameObject` while adding specialized properties such as `tallVariant` (`BlockObstacle`) or `amplitude`/`frequency` (`FlyingObstacle`).

### 3. Polymorphism
Demonstrated through both **Method Overriding** (runtime dynamic dispatch) and **Method Overloading** (compile-time):
- **Method Overriding & Dynamic Method Dispatch**:
  - `GameEngine.updateWorld(List<GameObject> gameObjects, double deltaTime)` iterates over heterogeneous `GameObject` references and invokes `obj.update(deltaTime)`.
  - `Player.update(double)` applies jump gravity and landing states.
  - `SpikeObstacle.update(double)` and `BlockObstacle.update(double)` scroll horizontally via `Obstacle.move(double)`.
  - `FlyingObstacle.update(double)` overrides `update` to add sinusoidal vertical oscillation (`Math.sin(...)`) while scrolling horizontally.
  - `SpikeObstacle` overrides `getHitboxX()`, `getHitboxY()`, `getHitboxWidth()`, and `getHitboxHeight()` for a tapered triangular hitbox, while `Player` overrides them for a slightly inset runner hitbox.
- **Method Overloading**:
  - `Player` provides two overloaded constructors: `Player(String name)` and `Player(String name, double x, double groundY, double jumpForce, double gravity)`.
  - `ScoreManager` provides three overloaded `addScore` methods:
    - `addScore(int points)`
    - `addScore(int points, double bonusMultiplier)`
    - `addScore(Obstacle obstacle)`

### 4. Abstraction
Behavior contracts are decoupled from concrete implementations using interfaces and abstract classes:
- **Interfaces**:
  - `Jumpable` (`jump()`, `isJumping()`, `getJumpForce()`) implemented by `Player`.
  - `Movable` (`move(double)`, `getSpeed()`, `setSpeed(double)`) implemented by `GameObject`.
  - `Collidable` (`collidesWith(Collidable)`, hitbox getters) implemented by `GameObject` and used by `CollisionManager.checkCollision(Collidable, List<Obstacle>)`.
- **Abstract Classes**:
  - `GameObject` declares abstract `update(double)` and `getObjectType()`.
  - `Obstacle` declares abstract `getBehaviorDescription()`.

---

## REST API Documentation

Base URL: `http://localhost:8080/api/game`

### `GET /api/game/config`
Returns title, tagline, difficulty presets, environment definitions, and configurable score thresholds (`application.properties`).

### `POST /api/game/start`
Initializes an in-memory `GameSession`.
- **Request:**
  ```json
  { "playerName": "Alex", "difficulty": "MEDIUM" }
  ```
- **Response (`200 OK`):** returns `sessionId`, `playerName`, `difficulty`, `bestScore`, physics/speed parameters, and initial `environment` (`Neon City`).
- **Validation (`400 Bad Request`):** rejects blank/over-length names or invalid difficulties.

### `POST /api/game/score`
Records cleared obstacles, awards difficulty-scaled points via `ScoreManager`, updates speed, and evaluates environment transitions.
- **Request:**
  ```json
  { "sessionId": "<uuid>", "obstaclesCleared": 1, "obstacleType": "FLYING" }
  ```
- **Response (`200 OK`):** returns `currentScore`, `bestScore`, `obstaclesPassed`, `currentSpeed`, `environmentChanged`, and `environment`.

### `POST /api/game/end`
Closes the active session, updates the in-memory player best score, and returns summary results.
- **Request:**
  ```json
  { "sessionId": "<uuid>", "finalScore": 140, "collidedObstacleType": "SPIKE" }
  ```
- **Response (`200 OK`):** returns `playerName`, `difficulty`, `finalScore`, `bestScore`, `obstaclesPassed`, `environmentReached`, and `newBestScore`.

---

## Dynamic Environments

Thresholds are configurable in `backend/src/main/resources/application.properties`:
- **0 – 99:** Neon City
- **100 – 199:** Cyber World
- **200 – 299:** Lava Dimension
- **300+:** Cosmic Galaxy
