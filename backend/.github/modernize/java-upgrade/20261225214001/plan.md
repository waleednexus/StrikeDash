# Upgrade Plan: StrikeDash Backend (20261225214001)

- **Generated**: 2026-12-26 02:39:31 +05:00
- **HEAD Branch**: N/A
- **HEAD Commit ID**: N/A

> Notice: This workspace is not a Git repository; upgrade changes will not be version-controlled.

## Available Tools

**JDKs**
- JDK 25.0.5.1: `C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot\bin` (target runtime)
- JDK 17: not available (baseline will be skipped)

**Build Tools**
- Maven 3.10.2: `C:\Program Files\Apache\apache-maven-3.10.2-bin\apache-maven-3.10.2\bin`
- Maven Wrapper: not present

## Guidelines

> Note: You can add any specific guidelines or constraints for the upgrade process here if needed, bullet points are preferred.

## Options

- Working branch: N/A (workspace is not a Git repository)
- Run tests before and after the upgrade: true

## Upgrade Goals

- Upgrade the Java runtime and compilation target from Java 17 to Java 25, the latest LTS.

## Technology Stack

| Technology/Dependency | Current | Min Compatible Version | Why Incompatible |
| --------------------- | ------- | ---------------------- | ---------------- |
| Java | 17 | 25 | User requested Java 25 LTS |
| Spring Boot parent | 3.3.5 | 3.5.16 | Spring Boot 3.3 supports Java only through 23; 3.5.16 supports Java through 25 |
| Maven | 3.10.2 | 3.10.2 | Compatible; no wrapper present |
| Docker build image | Maven 3.9.9 / Eclipse Temurin 17 | Eclipse Temurin 25 | Build must compile with the requested JDK |
| Docker runtime image | Eclipse Temurin 17 JRE Alpine | Eclipse Temurin 25 JRE Alpine | Container runtime must use the requested JDK line |

## Derived Upgrades

- Upgrade Spring Boot to 3.5.16, which officially supports Java 25 while retaining the current Spring Boot 3 generation and avoiding an unnecessary major-version migration.
- Update the Maven build target and Docker build/runtime image tags to Java 25.
- Update README Java version/prerequisite references to reflect the new runtime.

## Impact Analysis

### Dependency Changes

| File | Dependency | Current | Action | Target | Reason |
|------|-----------|---------|--------|--------|--------|
| `pom.xml` | `spring-boot-starter-parent` | 3.3.5 | upgrade | 3.5.16 | The current Spring Boot line supports Java only through 23; 3.5.16 supports Java 25 |
| `pom.xml` | `java.version` | 17 | upgrade | 25 | User requested Java 25 |

### Source Code Changes

No Java source changes are currently indicated. A compatibility scan found no use of JDK-internal packages, reflective access via `setAccessible`, `javax.*` imports, or `SecurityManager`.

### Configuration Changes

No application configuration properties need to change.

### CI/CD Changes

| File | Location | Current | Required Change |
|------|----------|---------|----------------|
| `Dockerfile` | build stage | `maven:3.9.9-eclipse-temurin-17` | Change the JDK tag to `25` |
| `Dockerfile` | runtime stage | `eclipse-temurin:17-jre-alpine` | Change the JDK tag to `25-jre-alpine` |

No other CI/CD configuration files were found in the workspace.

### Documentation Changes

| File | Location | Current | Required Change | Reason |
|------|----------|---------|----------------|--------|
| `README.md` | overview and prerequisites | Java 17 | State Java 25 / Java 25+ | Keep project/runtime documentation consistent |

### Risks & Warnings

- **Spring Boot update (3.3.5 to 3.5.16)**: Framework maintenance update is required for documented Java 25 support and can change managed dependency versions. **Mitigation**: Compile production and test sources, run the full backend test suite, and scan resolved direct dependencies for CVEs after the update.
- **Baseline comparison unavailable**: JDK 17 is not installed, so a pre-upgrade build/test baseline cannot be run. **Mitigation**: Run all final compilation and tests on JDK 25 and record the skipped baseline.

## Upgrade Steps

- Step 1: Setup Environment
  - **Rationale**: Ensure the target JDK and Maven are available before changing project files.
  - **Changes to Make**: No installation is needed; JDK 25.0.5.1 and Maven 3.10.2 are already installed.
  - **Verification**: Confirm available JDK and Maven paths; expected both are present.
- Step 2: Setup Baseline
  - **Rationale**: Establish pre-upgrade compilation and test status where the current JDK is available.
  - **Changes to Make**: None.
  - **Verification**: Skip because JDK 17 is unavailable; record the reason.
- Step 3: Upgrade Java 25 and Compatible Spring Boot
  - **Rationale**: Set the requested runtime and use a Spring Boot version that officially supports Java 25.
  - **Changes to Make**: Apply all Dependency Changes, CI/CD Changes, and Documentation Changes above.
  - **Verification**: With JDK 25 and Maven 3.10.2, run `mvn clean test-compile -q`; expected production and test compilation succeed.
- Step 4: Validate and Remediate Dependency CVEs
  - **Rationale**: Check the updated direct dependency set for known vulnerabilities and fix any findings.
  - **Changes to Make**: Scan version-resolved direct dependencies; upgrade affected managed dependencies or direct version pins as needed.
  - **Verification**: Recompile after fixes and rescan; expected no reported findings with an available fix.
- Step 5: Final Validation
  - **Rationale**: Verify the requested Java level, clean compilation, test success, and final dependency state.
  - **Changes to Make**: Resolve any test/build failures and ensure no temporary workarounds remain.
  - **Verification**: With JDK 25, run `mvn clean test-compile -q` and `mvn clean test -q`; expected both succeed and all tests pass.
