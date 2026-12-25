function drawTrafficCone(ctx, x, y, width, height) {
  const baseHeight = Math.max(6, height * 0.18);
  const coneTop = y + 3;
  const coneBottom = y + height - baseHeight;

  ctx.fillStyle = "#222222";
  ctx.fillRect(x + 2, coneBottom, width - 4, baseHeight);
  ctx.fillStyle = "#E32636";
  ctx.beginPath();
  ctx.moveTo(x + width * 0.42, coneTop);
  ctx.lineTo(x + width * 0.58, coneTop);
  ctx.lineTo(x + width - 5, coneBottom);
  ctx.lineTo(x + 5, coneBottom);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#F2F2F2";
  ctx.beginPath();
  ctx.moveTo(x + width * 0.38, y + height * 0.48);
  ctx.lineTo(x + width * 0.62, y + height * 0.48);
  ctx.lineTo(x + width * 0.68, y + height * 0.61);
  ctx.lineTo(x + width * 0.32, y + height * 0.61);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(9, 9, 9, 0.24)";
  ctx.fillRect(x + 5, coneBottom, width - 10, 2);
}

function drawRoadBarrier(ctx, x, y, width, height) {
  const footHeight = Math.max(6, height * 0.16);
  const bodyY = y + 4;
  const bodyHeight = height - footHeight - 4;

  ctx.fillStyle = "#090909";
  ctx.fillRect(x + 2, y + height - footHeight, width * 0.28, footHeight);
  ctx.fillRect(x + width * 0.7, y + height - footHeight, width * 0.28, footHeight);

  ctx.fillStyle = "#222222";
  ctx.beginPath();
  ctx.roundRect(x, bodyY, width, bodyHeight, 3);
  ctx.fill();
  ctx.strokeStyle = "rgba(242, 242, 242, 0.28)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 3, bodyY + 4, width - 6, Math.max(8, bodyHeight * 0.42), 1);
  ctx.clip();
  ctx.fillStyle = "#E32636";
  ctx.fillRect(x + 3, bodyY + 4, width - 6, Math.max(8, bodyHeight * 0.42));
  ctx.fillStyle = "#F2F2F2";
  for (let stripe = -height; stripe < width + height; stripe += 15) {
    ctx.beginPath();
    ctx.moveTo(x + stripe, bodyY + bodyHeight * 0.48);
    ctx.lineTo(x + stripe + 7, bodyY + bodyHeight * 0.48);
    ctx.lineTo(x + stripe + height * 0.35, bodyY + 4);
    ctx.lineTo(x + stripe + height * 0.35 - 7, bodyY + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "#A30F20";
  ctx.fillRect(x + 5, bodyY + bodyHeight - 6, 5, 2);
  ctx.fillRect(x + width - 10, bodyY + bodyHeight - 6, 5, 2);
}

function drawConstructionBlock(ctx, x, y, width, height) {
  ctx.fillStyle = "#222222";
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 5);
  ctx.lineTo(x + width - 3, y);
  ctx.lineTo(x + width, y + height - 4);
  ctx.lineTo(x + 2, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(242, 242, 242, 0.25)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "#222222";
  ctx.fillRect(x + 5, y + 8, width - 10, height - 15);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 3, y + 15, width - 6, Math.min(13, height - 18));
  ctx.clip();
  ctx.fillStyle = "#E32636";
  ctx.fillRect(x + 3, y + 15, width - 6, 13);
  ctx.fillStyle = "#F2F2F2";
  for (let stripe = -height; stripe < width + height; stripe += 17) {
    ctx.beginPath();
    ctx.moveTo(x + stripe, y + 29);
    ctx.lineTo(x + stripe + 7, y + 29);
    ctx.lineTo(x + stripe + 18, y + 15);
    ctx.lineTo(x + stripe + 11, y + 15);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "#A30F20";
  ctx.fillRect(x + 6, y + 5, 4, 3);
  ctx.fillRect(x + width - 10, y + 4, 4, 3);
}

function drawUtilityDrone(ctx, x, y, width, height, time) {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const rotorMotion = Math.sin(time * 16 + x) * 2;

  ctx.strokeStyle = "#222222";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 5, centerY);
  ctx.lineTo(centerX - 7, centerY - 5);
  ctx.lineTo(centerX + 7, centerY - 5);
  ctx.lineTo(x + width - 5, centerY);
  ctx.stroke();

  ctx.fillStyle = "#090909";
  ctx.beginPath();
  ctx.roundRect(centerX - 10, centerY - 7, 20, 13, 4);
  ctx.fill();
  ctx.strokeStyle = "rgba(242, 242, 242, 0.3)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#222222";
  ctx.fillRect(x + 1, centerY - 7 + rotorMotion, 11, 3);
  ctx.fillRect(x + width - 12, centerY - 7 - rotorMotion, 11, 3);
  ctx.fillStyle = "#A30F20";
  ctx.fillRect(centerX - 2, centerY - 1, 4, 3);

  ctx.fillStyle = "rgba(163, 15, 32, 0.12)";
  ctx.beginPath();
  ctx.moveTo(centerX - 3, centerY + 6);
  ctx.lineTo(centerX + 3, centerY + 6);
  ctx.lineTo(centerX + 9, centerY + 24);
  ctx.lineTo(centerX - 9, centerY + 24);
  ctx.closePath();
  ctx.fill();
}

export function drawObstacle(ctx, obstacle, _palette, time) {
  const { x, y, width, height, type } = obstacle;
  ctx.save();

  if (type === "LASER" || type === "SPIKE") {
    drawTrafficCone(ctx, x, y, width, height);
  } else if (type === "ENERGY_BARRIER" || type === "BLOCK") {
    drawRoadBarrier(ctx, x, y, width, height);
  } else if (type === "ROAD_OBSTACLE" || type === "TALL_BLOCK") {
    drawConstructionBlock(ctx, x, y, width, height);
  } else if (type === "DRONE" || type === "FLYING") {
    drawUtilityDrone(ctx, x, y, width, height, time);
  }

  ctx.restore();
}
