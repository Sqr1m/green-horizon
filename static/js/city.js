// The same isometric drawing builds the menu illustration and the live city map.
const width = 1100;
const height = 750;
const halfTile = 38;
const halfDepth = 19;
const projection = (x, y, z = 0) => [498 + (x - y) * halfTile, 93 + (x + y) * halfDepth - z];

const districts = [
  [3, 5, "house"], [4, 5, "house"], [5, 5, "house"], [7, 5, "tower"],
  [9, 6, "rooms"], [10, 5, "tower"], [12, 5, "house"], [13, 6, "rooms"],
  [2, 8, "house"], [4, 8, "house"], [5, 9, "rooms"], [7, 8, "tower"],
  [8, 8, "rooms"], [10, 9, "tower"], [12, 8, "house"], [13, 9, "house"],
  [3, 11, "house"], [5, 11, "house"], [8, 11, "house"], [10, 11, "rooms"],
  [12, 11, "house"],
];
const projectSites = {
  solar: [[8, 5], [9, 5], [8, 4], [9, 4], [7, 4], [10, 4], [12, 4]],
  park: [[3, 8], [3, 9], [4, 9], [2, 9], [1, 8], [2, 10], [4, 11]],
  transport: [[6, 7], [11, 7], [6, 10], [11, 10], [9, 7], [5, 7], [7, 10]],
  recycling: [[12, 9], [12, 10], [13, 10], [13, 11], [14, 11], [14, 9], [14, 10]],
  industry: [[12, 6], [13, 5], [14, 6], [14, 5], [13, 4], [14, 4], [14, 7]],
  efficiency: [[8, 9], [9, 9], [9, 8], [10, 8], [8, 6], [7, 6], [10, 6]],
  community: [[7, 9], [7, 11], [7, 12], [8, 12], [9, 12], [10, 12], [9, 11]],
};
const demoProjects = {solar: 4, park: 4, transport: 2, recycling: 2, industry: 0, efficiency: 3, community: 3};
const greenTiles = ["#5e7549", "#657d4c", "#6a8051", "#607649", "#708551"];
const wetTiles = ["#42624f", "#496952", "#527157", "#567659"];
const houseColors = [
  ["#d9b78c", "#a78463", "#6e644e", "#8d5d49"],
  ["#bdbca0", "#8f957f", "#657263", "#557789"],
  ["#d3c4a4", "#9eac8a", "#677866", "#6c775a"],
];

function random(x, y, variation = 0) {
  const noise = Math.sin(x * 127.1 + y * 311.7 + variation * 39.4) * 43758.5453;
  return noise - Math.floor(noise);
}

function polygon(context, points, fill, stroke) {
  context.beginPath();
  for (const [index, [x, y]] of points.entries()) {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.stroke();
  }
}

function tile(context, x, y, length, depth, fill, z = 0, stroke) {
  polygon(context, [
    projection(x, y, z),
    projection(x + length, y, z),
    projection(x + length, y + depth, z),
    projection(x, y + depth, z),
  ], fill, stroke);
}

function line(context, start, end, color, size = 1) {
  context.beginPath();
  context.moveTo(...start);
  context.lineTo(...end);
  context.lineWidth = size;
  context.strokeStyle = color;
  context.stroke();
  context.lineWidth = 1;
}

function ellipse(context, x, y, horizontal, vertical, color) {
  context.beginPath();
  context.ellipse(x, y, horizontal, vertical, 0, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

function block(context, x, y, sizeX, sizeY, elevation, colors, base = 0) {
  const farGround = projection(x + sizeX, y + sizeY, base);
  const eastGround = projection(x + sizeX, y, base);
  const westGround = projection(x, y + sizeY, base);
  const farTop = projection(x + sizeX, y + sizeY, base + elevation);
  const eastTop = projection(x + sizeX, y, base + elevation);
  const westTop = projection(x, y + sizeY, base + elevation);
  polygon(context, [eastTop, eastGround, farGround, farTop], colors[1]);
  polygon(context, [westTop, westGround, farGround, farTop], colors[2]);
  tile(context, x, y, sizeX, sizeY, colors[0], base + elevation);
}

function roof(context, x, y, sizeX, sizeY, wallHeight, roofColor) {
  const ridgeWest = projection(x, y + sizeY / 2, wallHeight + 10);
  const ridgeEast = projection(x + sizeX, y + sizeY / 2, wallHeight + 10);
  const far = projection(x + sizeX, y + sizeY, wallHeight);
  const east = projection(x + sizeX, y, wallHeight);
  const west = projection(x, y + sizeY, wallHeight);
  polygon(context, [ridgeWest, ridgeEast, east, projection(x, y, wallHeight)], roofColor);
  polygon(context, [ridgeWest, ridgeEast, far, west], "#5a5341");
  polygon(context, [ridgeEast, east, far], "#a49476");
}

function windows(context, x, y, sizeX, sizeY, floors) {
  for (let floor = 0; floor < floors; floor++) {
    for (let pane = 0; pane < 3; pane++) {
      const z = 6 + floor * 8;
      const left = sizeX * (.14 + pane * .27);
      const right = left + sizeX * .14;
      const color = (pane + floor) % 4 === 1 ? "#ead598" : "#495e55";
      polygon(context, [
        projection(x + left, y + sizeY, z),
        projection(x + right, y + sizeY, z),
        projection(x + right, y + sizeY, z + 4),
        projection(x + left, y + sizeY, z + 4),
      ], color);
      const near = sizeY * (.14 + pane * .27);
      polygon(context, [
        projection(x + sizeX, y + near, z),
        projection(x + sizeX, y + near + sizeY * .13, z),
        projection(x + sizeX, y + near + sizeY * .13, z + 4),
        projection(x + sizeX, y + near, z + 4),
      ], (pane + floor) % 3 === 0 ? "#ead598" : "#5c756c");
    }
  }
}

function building(context, x, y, type) {
  const size = type === "house" ? .53 : .66;
  const elevation = type === "tower" ? 41 + Math.floor(random(x, y) * 22) : type === "rooms" ? 28 : 15;
  const colors = houseColors[Math.floor(random(x, y, 4) * houseColors.length)];
  tile(context, x + .1, y + .09, .83, .83, "#b4ad83");
  tile(context, x + .23, y + .27, .73, .67, "#37483288");
  block(context, x + .19, y + .18, size, size, elevation, colors);
  windows(context, x + .19, y + .18, size, size, Math.floor((elevation - 2) / 8));
  if (type === "house") {
    roof(context, x + .16, y + .15, size + .06, size + .06, elevation, colors[3]);
  } else {
    tile(context, x + .24, y + .23, size - .1, size - .1, colors[3], elevation + .5);
    block(context, x + .32, y + .24, .22, .2, 5, ["#e1cc9d", "#8e9276", "#727c68"], elevation + 1);
    tree(context, x + .08, y + .7, .39);
  }
}

function tree(context, x, y, scale = 1, conifer = false) {
  const [px, py] = projection(x, y);
  const height = 22 * scale;
  ellipse(context, px + 6 * scale, py + 1, 10 * scale, 4 * scale, "#20382d7d");
  line(context, [px, py], [px, py - height * .53], "#554f38", Math.max(1, scale * 2.4));
  if (conifer) {
    for (let layer = 0; layer < 3; layer++) {
      const yOffset = py - height * (.34 + layer * .2);
      const spread = scale * (9 - 1.65 * layer);
      polygon(context, [[px, yOffset - height * .47], [px + spread, yOffset], [px, yOffset + 3], [px - spread, yOffset]], ["#294d3a", "#346044", "#446e4b"][layer]);
      polygon(context, [[px, yOffset - height * .47], [px, yOffset + 3], [px - spread, yOffset]], ["#3c6647", "#567d51", "#719054"][layer]);
    }
    return;
  }
  ellipse(context, px, py - height * .66, 10 * scale, 7 * scale, "#37543a");
  ellipse(context, px - 2 * scale, py - height * .82, 8 * scale, 7 * scale, "#55774b");
  ellipse(context, px - 3 * scale, py - height * .92, 5.3 * scale, 4.5 * scale, "#83a15c");
}

function park(context, x, y) {
  tile(context, x + .05, y + .05, .9, .9, "#7f9a58");
  tile(context, x + .37, y + .05, .16, .9, "#c8bf91");
  tile(context, x + .06, y + .51, .88, .14, "#c8bf91");
  tree(context, x + .21, y + .19, 1.12);
  tree(context, x + .67, y + .26, .9, true);
  tree(context, x + .76, y + .77, 1.16);
  const [px, py] = projection(x + .24, y + .78);
  ellipse(context, px, py, 7, 3.5, "#657f7c");
  ellipse(context, px, py - 1, 5, 2.35, "#9cd6cb");
}

function solar(context, x, y) {
  tile(context, x + .08, y + .08, .83, .84, "#85965f");
  for (let row = 0; row < 2; row++) {
    const a = x + .14;
    const b = y + .15 + row * .42;
    line(context, projection(a + .45, b + .2, 1), projection(a + .45, b + .2, 9), "#cac7a3", 2);
    polygon(context, [
      projection(a, b, 13), projection(a + .69, b, 13),
      projection(a + .69, b + .3, 6), projection(a, b + .3, 6),
    ], "#365e72", "#94b6ae");
    line(context, projection(a, b + .15, 9.5), projection(a + .69, b + .15, 9.5), "#70949c");
    for (const step of [.17, .345, .52]) {
      line(context, projection(a + step, b, 13), projection(a + step, b + .3, 6), "#668e9a");
    }
  }
}

function plant(context, x, y, type) {
  const recycling = type === "recycling";
  tile(context, x + .04, y + .04, .91, .91, "#9caa85");
  const colors = recycling ? ["#a6bd88", "#789379", "#55684e"] : ["#a7a48d", "#8b806b", "#6b655c"];
  block(context, x + .12, y + .15, .69, .66, 23, colors);
  windows(context, x + .12, y + .15, .69, .66, 2);
  block(context, x + .19, y + .22, .36, .34, 3, recycling ? ["#7d9d65", "#5a8056", "#4c6a48"] : ["#716f64", "#56564c", "#464b42"], 23);
  if (recycling) {
    const [px, py] = projection(x + .68, y + .55, 24);
    line(context, [px - 7, py + 1], [px + 3, py + 1], "#deeb9b", 2);
    line(context, [px + 3, py + 1], [px - 1, py - 2], "#deeb9b", 2);
  } else {
    block(context, x + .63, y + .36, .115, .12, 22, ["#cfbd94", "#94866e", "#766957"], 23);
    block(context, x + .63, y + .36, .115, .12, 4, ["#e0c58f", "#94745f", "#865e50"], 39);
  }
}

function civic(context, x, y, type) {
  tile(context, x + .07, y + .07, .86, .86, "#b4b692");
  const efficiency = type === "efficiency";
  const colors = efficiency ? ["#cdd4a4", "#86a296", "#566f66"] : ["#e1c498", "#a29779", "#6c7f68"];
  block(context, x + .2, y + .18, .63, .58, efficiency ? 34 : 18, colors);
  windows(context, x + .2, y + .18, .63, .58, efficiency ? 4 : 2);
  if (efficiency) tile(context, x + .27, y + .25, .48, .44, "#75aa74", 35);
  else roof(context, x + .17, y + .15, .69, .64, 18, "#be896b");
  tree(context, x + .15, y + .82, .52);
}

function tram(context, x, y) {
  const colors = ["#c8dc86", "#8f9e57", "#667f55"];
  block(context, x + .1, y + .43, .76, .2, 9, colors);
  line(context, projection(x + .22, y + .64, 6), projection(x + .69, y + .64, 6), "#446664", 2);
  line(context, projection(x + .86, y + .48, 6), projection(x + .86, y + .61, 6), "#496b66", 2);
}

function riverWidth(x) {
  if (x < 3) return 4;
  if (x < 6) return 3;
  if (x < 11) return 2;
  return 3;
}

function terrainAt(x, y) {
  if (y < riverWidth(x)) return "water";
  if ((x === 0 && y > 9) || (x === 14 && y > 11) || (x === 1 && y > 11)) return "bank";
  return "land";
}

function drawGround(context) {
  const backdrop = context.createLinearGradient(0, 0, width - 210, height);
  backdrop.addColorStop(0, "#394d3c");
  backdrop.addColorStop(.52, "#274e51");
  backdrop.addColorStop(1, "#142d31");
  context.fillStyle = backdrop;
  context.fillRect(0, 0, width, height);
  context.lineWidth = 1;
  for (let x = -6; x <= 21; x++) {
    for (let y = -6; y <= 21; y++) {
      const shade = random(x, y);
      const inCity = x >= 0 && x < 15 && y >= 0 && y < 13;
      const kind = inCity ? terrainAt(x, y) : "water";
      if (kind === "water") {
        const shade = random(x, y, 8);
        tile(context, x, y, 1, 1, shade > .4 ? "#83c6bc0d" : "#072b3020", 0, "#91c7b617");
        if (shade > .58) {
          line(context, projection(x + .12, y + .34), projection(x + .63, y + .34), "#83b0aa45");
          if (shade > .82) line(context, projection(x + .3, y + .56), projection(x + .68, y + .56), "#a7c7ac38");
        }
        continue;
      }
      const bank = y === riverWidth(x) || kind === "bank";
      const choices = bank ? wetTiles : greenTiles;
      tile(context, x, y, 1, 1, choices[Math.floor(shade * choices.length)], 0, "#263e2f48");
      if (bank) {
        line(context, projection(x, y), projection(x + 1, y), "#74a38d", 2);
        if (shade > .25) line(context, projection(x + .1, y - .12), projection(x + .75, y - .12), "#a0c9b272");
      }
      if (y === 12) {
        polygon(context, [projection(x, 13), projection(x + 1, 13), projection(x + 1, 13, -9), projection(x, 13, -9)], "#3a5543");
      }
      for (let speck = 0; speck < 7; speck++) {
        const [px, py] = projection(x + .1 + .8 * random(x, y, speck + 9), y + .1 + .8 * random(y, x, speck + 17));
        ellipse(context, px, py, 1.7, .45, speck % 2 ? "#cbcf9a34" : "#344a3355");
      }
    }
  }
}

function roadAt(x, y) {
  if ((y === 7 && x > 0) || (y === 10 && x > 2 && x < 12)) return "east";
  if ((x === 6 || x === 11) && y >= 2 && y <= 11) return "south";
  return "";
}

function drawRoad(context, x, y, direction) {
  const east = direction === "east";
  tile(context, x + (east ? 0 : .11), y + (east ? .19 : 0), east ? 1 : .76, east ? .62 : 1, "#92957d");
  tile(context, x + (east ? 0 : .18), y + (east ? .27 : 0), east ? 1 : .62, east ? .45 : 1, "#4e6460");
  const start = east ? projection(x + .3, y + .5) : projection(x + .5, y + .31);
  const end = east ? projection(x + .62, y + .5) : projection(x + .5, y + .68);
  line(context, start, end, "#c5bd89");
}

function drawBoat(context, x, y) {
  tile(context, x - .26, y + .12, .46, .22, "#95c0ab82", 1);
  polygon(context, [
    projection(x, y + .03, 2), projection(x + .46, y + .03, 2), projection(x + .58, y + .15, 2),
    projection(x + .45, y + .27, 2), projection(x, y + .27, 2),
  ], "#c0ad7b");
  block(context, x + .15, y + .08, .23, .16, 5, ["#f0d7a2", "#acb79b", "#788b80"], 2);
}

function drawObject(context, x, y, kind) {
  if (kind === "solar") solar(context, x, y);
  else if (kind === "park") park(context, x, y);
  else if (kind === "transport") tram(context, x, y);
  else if (kind === "industry" || kind === "recycling") plant(context, x, y, kind);
  else if (kind === "community" || kind === "efficiency") civic(context, x, y, kind);
  else building(context, x, y, kind);
}

export function drawCity(canvas, game = null) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const buildings = game?.buildings ?? demoProjects;
  const projectTiles = new Map();
  for (const [kind, coordinates] of Object.entries(projectSites)) {
    for (const [x, y] of coordinates.slice(0, buildings[kind] ?? 0)) projectTiles.set(`${x},${y}`, kind);
  }
  const baseTiles = new Map(districts.map(([x, y, type]) => [`${x},${y}`, type]));
  drawGround(context);
  for (let x = 0; x < 15; x++) {
    for (let y = 0; y < 13; y++) {
      const direction = roadAt(x, y);
      if (direction) drawRoad(context, x, y, direction);
    }
  }
  drawBoat(context, 4, 1.3);
  drawBoat(context, 11.6, .3);
  for (let depth = 0; depth < 27; depth++) {
    for (let x = 0; x < 15; x++) {
      const y = depth - x;
      if (y < 0 || y > 12 || terrainAt(x, y) === "water") continue;
      const kind = projectTiles.get(`${x},${y}`) ?? baseTiles.get(`${x},${y}`);
      if (kind) {
        drawObject(context, x, y, kind);
      } else if (!roadAt(x, y)) {
        const shade = random(x, y, 2);
        if (shade > .19) {
          tree(context, x + .28, y + .34, .62 + shade * .63, shade > .51);
          if (shade > .5) tree(context, x + .72, y + .66, .57 + shade * .48, shade > .85);
          if (x < 2 && shade > .72) tree(context, x + .4, y + .82, .6, true);
        }
      }
    }
  }
  if (game && game.pollution > 55) {
    const haze = context.createLinearGradient(690, 90, 840, 458);
    haze.addColorStop(0, "transparent");
    haze.addColorStop(.55, `rgba(140,106,65,${Math.min(.25, (game.pollution - 55) / 175)})`);
    haze.addColorStop(1, "transparent");
    context.fillStyle = haze;
    context.fillRect(625, 65, 475, 500);
  }
  const shadow = context.createRadialGradient(555, 330, 205, 555, 330, 635);
  shadow.addColorStop(0, "#0b201a00");
  shadow.addColorStop(1, "#0b201ab6");
  context.fillStyle = shadow;
  context.fillRect(0, 0, width, height);
}
