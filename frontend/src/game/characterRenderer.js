/**
 * Renders the side-view street runner with restrained performance gear details.
 * Supports RUNNING, JUMPING, LANDING, and GAME_OVER (collision) states.
 */
export function drawPlayerCharacter(ctx, player, accentColor = "#E32636") {
  const { x, y, width, height, animationState, animTime, groundY } = player;
  const cx = x + width / 2;
  const bottomY = y + height;

  ctx.save();

  // Dynamic contact shadow on wet asphalt
  const airborneHeight = Math.max(0, groundY - bottomY);
  const shadowScale = Math.max(0.32, 1 - airborneHeight / 210);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.48 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4, 18 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, bottomY);

  // Pose transforms
  if (animationState === "LANDING") {
    ctx.scale(1.08, 0.9);
  } else if (animationState === "JUMPING") {
    ctx.rotate(-0.07);
  } else if (animationState === "GAME_OVER") {
    ctx.rotate(-0.46);
    ctx.translate(-5, -4);
  } else {
    ctx.rotate(0.11); // Forward sprint drive
  }

  const cycle = animTime * 15.5;
  let hipFront = Math.sin(cycle) * 0.68;
  let kneeFront = Math.max(0, -Math.cos(cycle) * 0.85) + 0.15;
  let hipBack = -Math.sin(cycle) * 0.68;
  let kneeBack = Math.max(0, Math.cos(cycle) * 0.85) + 0.15;
  let armFront = -Math.sin(cycle) * 0.62;
  let elbowFront = -0.85;
  let armBack = Math.sin(cycle) * 0.62;
  let elbowBack = -0.85;
  let bob = Math.abs(Math.cos(cycle)) * -2.6;

  if (animationState === "JUMPING") {
    hipFront = -0.78;
    kneeFront = 1.05;
    hipBack = 0.42;
    kneeBack = 0.35;
    armFront = -0.95;
    elbowFront = -0.6;
    armBack = 0.65;
    elbowBack = -0.5;
    bob = -1.5;
  } else if (animationState === "LANDING") {
    hipFront = -0.35;
    kneeFront = 0.72;
    hipBack = 0.25;
    kneeBack = 0.55;
    armFront = 0.38;
    elbowFront = -0.45;
    armBack = -0.25;
    elbowBack = -0.5;
    bob = 2.5;
  } else if (animationState === "GAME_OVER") {
    hipFront = 0.4;
    kneeFront = 0.35;
    hipBack = -0.48;
    kneeBack = 0.6;
    armFront = -1.2;
    elbowFront = -0.2;
    armBack = 0.9;
    elbowBack = -0.3;
    bob = 0;
  }

  const primaryAccent = accentColor;
  const secondaryAccent = "#A30F20";

  const drawLeg = (hipAngle, kneeAngle, isBack) => {
    ctx.save();
    ctx.translate(0, -26 + bob);
    ctx.rotate(hipAngle);

    // Upper thigh (tapered black joggers)
    ctx.fillStyle = isBack ? "#090909" : "#222222";
    ctx.beginPath();
    ctx.roundRect(-4.2, 0, 8.4, 14, 3.5);
    ctx.fill();

    // A small reflective seam keeps the performance joggers readable at speed.
    ctx.fillStyle = isBack ? "rgba(163, 15, 32, 0.35)" : primaryAccent;
    ctx.fillRect(2.1, 2, 1.3, 10.5);

    // Knee pivot -> shin
    ctx.translate(0, 12.5);
    ctx.rotate(kneeAngle);

    ctx.fillStyle = isBack ? "#090909" : "#222222";
    ctx.beginPath();
    ctx.roundRect(-3.4, 0, 6.8, 12.5, 3);
    ctx.fill();

    // Stylish running sneaker
    ctx.translate(0, 11.5);
    // Sneaker upper
    ctx.fillStyle = "#222222";
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4.5, 0);
    ctx.lineTo(10, 3.2);
    ctx.lineTo(10, 5.2);
    ctx.lineTo(-4.5, 5.2);
    ctx.closePath();
    ctx.fill();

    // Off-white midsole with a subtle warm outsole detail.
    ctx.fillStyle = "#F2F2F2";
    ctx.beginPath();
    ctx.roundRect(-4.5, 4.2, 14.5, 2.2, 1);
    ctx.fill();

    ctx.fillStyle = primaryAccent;
    ctx.fillRect(-4, 5.8, 13.5, 1.3);

    ctx.restore();
  };

  const drawArm = (shoulderAngle, elbowAngle, isBack) => {
    ctx.save();
    ctx.translate(1, -43 + bob);
    ctx.rotate(shoulderAngle);

    // Upper sleeve (black sports jacket)
    ctx.fillStyle = isBack ? "#090909" : "#222222";
    ctx.beginPath();
    ctx.roundRect(-3.3, 0, 6.6, 11.5, 3);
    ctx.fill();

    // Forearm sleeve
    ctx.translate(0, 10);
    ctx.rotate(elbowAngle);
    ctx.fillStyle = "#222222";
    ctx.beginPath();
    ctx.roundRect(-2.8, 0, 5.6, 10, 2.8);
    ctx.fill();

    // Small reflective trim on the cuff.
    ctx.fillStyle = isBack ? secondaryAccent : primaryAccent;
    ctx.fillRect(-2.8, 7.5, 5.6, 1.8);

    // Athletic hand
    ctx.fillStyle = isBack ? "#c9987a" : "#e5b597";
    ctx.beginPath();
    ctx.arc(0, 11.5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // 1. Back limbs
  drawArm(armBack, elbowBack, true);
  drawLeg(hipBack, kneeBack, true);

  // 2. Torso (modern black sports jacket)
  ctx.save();
  ctx.translate(0, bob);

  const jacketGrad = ctx.createLinearGradient(-8, -46, 9, -23);
  jacketGrad.addColorStop(0, "#222222");
  jacketGrad.addColorStop(0.55, "#151515");
  jacketGrad.addColorStop(1, "#090909");
  ctx.fillStyle = jacketGrad;
  ctx.beginPath();
  ctx.roundRect(-7.5, -46, 15.5, 22.5, 5);
  ctx.fill();

  // High athletic jacket collar
  ctx.fillStyle = "#222222";
  ctx.beginPath();
  ctx.roundRect(-5, -49.5, 10.5, 5.5, 2);
  ctx.fill();

  // Fine burnt-orange zipper and warm shoulder seam.
  ctx.strokeStyle = primaryAccent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4.2, -46);
  ctx.lineTo(4.2, -25);
  ctx.stroke();

  ctx.strokeStyle = secondaryAccent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-5.5, -44);
  ctx.lineTo(3, -41);
  ctx.stroke();

  // 3. Head & athletic profile
  // Neck
  ctx.fillStyle = "#d9a687";
  ctx.fillRect(-2, -51, 4.5, 4);

  // Head
  ctx.fillStyle = "#eab99b";
  ctx.beginPath();
  ctx.arc(1.2, -54.5, 6.1, 0, Math.PI * 2);
  ctx.fill();

  // Styled swept-back dark hair
  ctx.fillStyle = "#090909";
  ctx.beginPath();
  ctx.arc(0.4, -56, 6.5, Math.PI * 0.92, Math.PI * 2.02, false);
  ctx.lineTo(5.8, -56.5);
  ctx.lineTo(-4.8, -54);
  ctx.closePath();
  ctx.fill();

  // A quiet side-profile eye detail; no visor or luminous effects.
  ctx.fillStyle = "#090909";
  ctx.beginPath();
  ctx.roundRect(4.2, -55.8, 2.4, 1.2, 0.6);
  ctx.fill();

  ctx.restore();

  // 4. Front limbs
  drawLeg(hipFront, kneeFront, false);
  drawArm(armFront, elbowFront, false);

  ctx.restore();
}
