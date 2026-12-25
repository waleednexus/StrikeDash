import { ENVIRONMENT_PALETTES, GROUND_Y, WORLD_HEIGHT, WORLD_WIDTH } from "./constants.js";

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const value = parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function lerpColor(hexA, hexB, amount) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, amount));
  const channels = ["r", "g", "b"].map((key) =>
    Math.round(a[key] + (b[key] - a[key]) * t)
  );
  return `rgb(${channels[0]}, ${channels[1]}, ${channels[2]})`;
}

export function getBlendedPalette(prevCode, targetCode, amount) {
  const previous = ENVIRONMENT_PALETTES[prevCode] || ENVIRONMENT_PALETTES.NEON_CITY;
  const target = ENVIRONMENT_PALETTES[targetCode] || ENVIRONMENT_PALETTES.NEON_CITY;
  return {
    code: targetCode,
    skyTop: lerpColor(previous.skyTop, target.skyTop, amount),
    skyBottom: lerpColor(previous.skyBottom, target.skyBottom, amount),
    horizonGlow: lerpColor(previous.horizonGlow, target.horizonGlow, amount),
    primary: lerpColor(previous.primary, target.primary, amount),
    secondary: lerpColor(previous.secondary, target.secondary, amount),
    magenta: lerpColor(previous.magenta, target.magenta, amount),
    groundTop: lerpColor(previous.groundTop, target.groundTop, amount),
    groundBottom: lerpColor(previous.groundBottom, target.groundBottom, amount),
    roadStripe: lerpColor(previous.roadStripe, target.roadStripe, amount),
    rainColor: target.rainColor,
  };
}

const FAR_BUILDINGS = [
  { width: 82, height: 194 },
  { width: 106, height: 248 },
  { width: 74, height: 214 },
  { width: 118, height: 176 },
  { width: 90, height: 268 },
  { width: 98, height: 205 },
  { width: 70, height: 231 },
];

const CITY_BUILDINGS = [
  { width: 112, height: 156, floors: 5 },
  { width: 92, height: 193, floors: 7 },
  { width: 128, height: 140, floors: 4 },
  { width: 104, height: 218, floors: 8 },
  { width: 118, height: 176, floors: 6 },
];

function drawFarSkyline(ctx, scrollX, sceneCode) {
  const heightScale = sceneCode === "CYBER_WORLD"
    ? 0.72
    : sceneCode === "LAVA_DIMENSION"
      ? 0.58
      : sceneCode === "COSMIC_GALAXY"
        ? 0.9
        : 1;
  const totalWidth = FAR_BUILDINGS.reduce((sum, building) => sum + building.width + 12, 0);
  const offset = (scrollX * 0.12) % totalWidth;

  for (let repetition = -1; repetition < 3; repetition += 1) {
    let x = repetition * totalWidth - offset;
    for (let index = 0; index < FAR_BUILDINGS.length; index += 1) {
      const building = FAR_BUILDINGS[index];
      const height = building.height * heightScale;
      const y = GROUND_Y - height;

      ctx.fillStyle = index % 2 === 0 ? "#222222" : "#090909";
      ctx.fillRect(x, y, building.width, height);
      ctx.fillStyle = "#151515";
      ctx.fillRect(x + 5, y + 5, building.width - 10, height - 5);

      for (let row = y + 18; row < GROUND_Y - 15; row += 25) {
        for (let column = x + 12; column < x + building.width - 10; column += 22) {
          ctx.fillStyle = "rgba(242, 242, 242, 0.07)";
          ctx.fillRect(column, row, 8, 11);
        }
      }
      x += building.width + 12;
    }
  }
}

function drawCityBuildings(ctx, scrollX) {
  const totalWidth = CITY_BUILDINGS.reduce((sum, building) => sum + building.width + 16, 0);
  const offset = (scrollX * 0.31) % totalWidth;

  for (let repetition = -1; repetition < 3; repetition += 1) {
    let x = repetition * totalWidth - offset;
    for (let index = 0; index < CITY_BUILDINGS.length; index += 1) {
      const building = CITY_BUILDINGS[index];
      const y = GROUND_Y - building.height;
      ctx.fillStyle = index % 2 === 0 ? "#222222" : "#151515";
      ctx.fillRect(x, y, building.width, building.height);
      ctx.fillStyle = "#090909";
      ctx.fillRect(x + 4, y + 7, building.width - 8, building.height - 7);
      ctx.fillStyle = "rgba(242, 242, 242, 0.1)";
      ctx.fillRect(x, y, building.width, 3);

      const floorHeight = Math.max(15, (building.height - 22) / building.floors);
      for (let floor = 0; floor < building.floors; floor += 1) {
        const windowY = y + 14 + floor * floorHeight;
        const windowCount = Math.floor((building.width - 22) / 21);
        for (let window = 0; window < windowCount; window += 1) {
          const windowX = x + 12 + window * 21;
          ctx.fillStyle = "rgba(242, 242, 242, 0.09)";
          ctx.fillRect(windowX, windowY, 10, 7);
        }
      }
      x += building.width + 16;
    }
  }
}

function drawIndustrialBlocks(ctx, scrollX) {
  const blocks = [
    { width: 186, height: 124 },
    { width: 224, height: 164 },
    { width: 160, height: 112 },
    { width: 205, height: 146 },
  ];
  const totalWidth = blocks.reduce((sum, block) => sum + block.width + 22, 0);
  const offset = (scrollX * 0.29) % totalWidth;

  for (let repetition = -1; repetition < 3; repetition += 1) {
    let x = repetition * totalWidth - offset;
    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];
      const y = GROUND_Y - block.height;
      ctx.fillStyle = "#151515";
      ctx.fillRect(x, y, block.width, block.height);
      ctx.fillStyle = "#222222";
      ctx.fillRect(x + 5, y + 8, block.width - 10, block.height - 8);

      ctx.fillStyle = "#090909";
      ctx.fillRect(x + 13, GROUND_Y - 54, block.width - 26, 40);
      ctx.strokeStyle = "rgba(242, 242, 242, 0.1)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 13.5, GROUND_Y - 53.5, block.width - 27, 39);
      for (let seam = x + 22; seam < x + block.width - 12; seam += 18) {
        ctx.fillStyle = "rgba(242, 242, 242, 0.1)";
        ctx.fillRect(seam, GROUND_Y - 51, 1, 34);
      }

      ctx.fillStyle = "#a30f20";
      ctx.fillRect(x + 8, y + 10, block.width - 16, 2);
      ctx.fillStyle = "#222222";
      ctx.fillRect(x + block.width * 0.68, y - 11, 12, 11);
      x += block.width + 22;
    }
  }
}

function drawConstructionYard(ctx, scrollX) {
  const containers = [
    { width: 172, height: 78 },
    { width: 206, height: 104 },
    { width: 152, height: 68 },
    { width: 190, height: 91 },
  ];
  const totalWidth = containers.reduce((sum, item) => sum + item.width + 18, 0);
  const offset = (scrollX * 0.32) % totalWidth;

  for (let repetition = -1; repetition < 3; repetition += 1) {
    let x = repetition * totalWidth - offset;
    for (let index = 0; index < containers.length; index += 1) {
      const container = containers[index];
      const y = GROUND_Y - container.height;
      ctx.fillStyle = "#222222";
      ctx.fillRect(x, y, container.width, container.height);
      ctx.strokeStyle = "rgba(242, 242, 242, 0.12)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1, y + 1, container.width - 2, container.height - 2);
      for (let seam = x + 12; seam < x + container.width; seam += 16) {
        ctx.fillStyle = "rgba(242, 242, 242, 0.08)";
        ctx.fillRect(seam, y + 7, 1, container.height - 14);
      }
      ctx.fillStyle = index % 2 === 0 ? "#a30f20" : "#151515";
      ctx.fillRect(x + 5, y + 8, container.width - 10, 3);
      x += container.width + 18;
    }
  }
}

function drawOverpass(ctx, scrollX) {
  drawCityBuildings(ctx, scrollX);

  const offset = (scrollX * 0.46) % 420;
  const bridgeY = GROUND_Y - 136;
  ctx.fillStyle = "#151515";
  ctx.fillRect(0, bridgeY, WORLD_WIDTH, 22);
  ctx.fillStyle = "#222222";
  ctx.fillRect(0, bridgeY + 22, WORLD_WIDTH, 8);
  ctx.fillStyle = "#a30f20";
  ctx.fillRect(0, bridgeY + 20, WORLD_WIDTH, 2);

  for (let x = -offset - 36; x < WORLD_WIDTH + 420; x += 420) {
    ctx.fillStyle = "#222222";
    ctx.fillRect(x + 48, bridgeY + 30, 18, GROUND_Y - bridgeY - 30);
    ctx.fillStyle = "#151515";
    ctx.fillRect(x + 35, GROUND_Y - 6, 44, 6);
  }
}

function drawCityscape(ctx, scrollX, sceneCode) {
  drawFarSkyline(ctx, scrollX, sceneCode);
  if (sceneCode === "CYBER_WORLD") {
    drawIndustrialBlocks(ctx, scrollX);
  } else if (sceneCode === "LAVA_DIMENSION") {
    drawConstructionYard(ctx, scrollX);
  } else if (sceneCode === "COSMIC_GALAXY") {
    drawOverpass(ctx, scrollX);
  } else {
    drawCityBuildings(ctx, scrollX);
  }
}

function drawStreetLights(ctx, scrollX, palette) {
  const spacing = 285;
  const offset = (scrollX * 0.62) % spacing;

  for (let x = -offset; x < WORLD_WIDTH + spacing; x += spacing) {
    const poleX = x + 22;
    const poleTop = GROUND_Y - 142;
    ctx.fillStyle = "#090909";
    ctx.fillRect(poleX, poleTop, 4, GROUND_Y - poleTop);
    ctx.fillRect(poleX, poleTop, 30, 4);
    ctx.fillRect(poleX + 25, poleTop, 5, 11);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(poleX + 25, poleTop + 8, 11, 4);

    ctx.save();
    ctx.globalAlpha = 0.11;
    const light = ctx.createLinearGradient(poleX + 31, poleTop + 12, poleX + 31, GROUND_Y);
    light.addColorStop(0, palette.primary);
    light.addColorStop(1, "rgba(227, 38, 54, 0)");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(poleX + 24, poleTop + 12);
    ctx.lineTo(poleX + 36, poleTop + 12);
    ctx.lineTo(poleX + 78, GROUND_Y);
    ctx.lineTo(poleX - 18, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawWetRoad(ctx, scrollX, palette) {
  const road = ctx.createLinearGradient(0, GROUND_Y, 0, WORLD_HEIGHT);
  road.addColorStop(0, palette.groundTop);
  road.addColorStop(1, palette.groundBottom);
  ctx.fillStyle = road;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y);

  ctx.fillStyle = "rgba(9, 9, 9, 0.78)";
  ctx.fillRect(0, GROUND_Y + 4, WORLD_WIDTH, 8);

  const reflectionSpacing = 180;
  const reflectionOffset = (scrollX * 0.65) % reflectionSpacing;
  for (let x = -reflectionOffset; x < WORLD_WIDTH + reflectionSpacing; x += reflectionSpacing) {
    ctx.fillStyle = "rgba(227, 38, 54, 0.13)";
    ctx.fillRect(x + 12, GROUND_Y + 16, 62, 3);
    ctx.fillStyle = "rgba(163, 15, 32, 0.12)";
    ctx.fillRect(x + 38, GROUND_Y + 25, 34, 2);
    ctx.fillStyle = "rgba(242, 242, 242, 0.07)";
    ctx.fillRect(x + 92, GROUND_Y + 35, 44, 2);
  }

  const dashGap = 106;
  const dashOffset = scrollX % dashGap;
  ctx.fillStyle = palette.roadStripe;
  ctx.globalAlpha = 0.3;
  for (let x = -dashOffset; x < WORLD_WIDTH + dashGap; x += dashGap) {
    ctx.fillRect(x, GROUND_Y + 48, 42, 2);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#090909";
  ctx.fillRect(0, GROUND_Y - 3, WORLD_WIDTH, 4);
  ctx.fillStyle = palette.secondary;
  ctx.globalAlpha = 0.52;
  ctx.fillRect(0, GROUND_Y - 2, WORLD_WIDTH, 1);
  ctx.globalAlpha = 1;
}

function drawLightRain(ctx, scrollX, time, palette) {
  ctx.save();
  ctx.strokeStyle = palette.rainColor;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let index = 0; index < 30; index += 1) {
    const x = ((index * 101 - scrollX * 0.19 - time * 90) % WORLD_WIDTH + WORLD_WIDTH) % WORLD_WIDTH;
    const y = (index * 53 + time * 310) % (GROUND_Y + 10);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y + 8);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawEnvironment(ctx, scrollX, time, prevCode, targetCode, blendProgress) {
  const palette = getBlendedPalette(prevCode, targetCode, blendProgress);
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_WIDTH, GROUND_Y);

  const horizon = ctx.createLinearGradient(0, GROUND_Y - 150, 0, GROUND_Y);
  horizon.addColorStop(0, "rgba(227, 38, 54, 0)");
  horizon.addColorStop(1, palette.horizonGlow);
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = horizon;
  ctx.fillRect(0, GROUND_Y - 150, WORLD_WIDTH, 150);
  ctx.restore();

  if (prevCode !== targetCode && blendProgress < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - blendProgress;
    drawCityscape(ctx, scrollX, prevCode);
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = prevCode === targetCode ? 1 : blendProgress;
  drawCityscape(ctx, scrollX, targetCode);
  ctx.restore();

  drawStreetLights(ctx, scrollX, palette);
  drawWetRoad(ctx, scrollX, palette);
  drawLightRain(ctx, scrollX, time, palette);
  return palette;
}
