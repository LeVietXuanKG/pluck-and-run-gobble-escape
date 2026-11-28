// Four escalating Thanksgiving escape stages: Autumn Barnyard, Scarecrow Cornfield, Harvest Timber Barn, and Thanksgiving Kitchen.

export const WORLD_HEIGHT = 768;

const P = (x, y, kind = 'corn') => ({ x, y, kind });
const H = (x, y, kind = 'haystack', r = 42) => ({ x, y, kind, r });
const O = (x, y, w, h, kind) => ({ x, y, w, h, kind });
const G = (x, y, rx, ry) => ({ x, y, rx, ry });

export const STAGES = [
  {
    id: 'barnyard', index: 0, code: 'STAGE 1', name: 'Autumn Barnyard', theme: 'farmyard',
    length: 2800, distanceMeters: 280, farmerSpeed: 196, farmerVision: 300,
    description: 'Slip past Farmer Jed through golden haystacks, acorn distractions, and split-rail fences.',
    exitLabel: 'CORNFIELD GATE', spawn: { x: 140, y: 400 },
    hidingSpots: [H(420, 255), H(760, 545), H(1120, 265), H(1580, 540), H(2020, 270), H(2410, 515)],
    obstacles: [O(520, 390, 120, 38, 'fence'), O(960, 390, 46, 156, 'fence'), O(1380, 205, 144, 44, 'wagon'), O(1740, 405, 132, 46, 'pumpkin-cart'), O(2190, 520, 136, 40, 'fence')],
    ovens: [
      { x: 1520, y: 158, dir: 'down', cycle: 4.0, phase: 0.4, label: 'SMOKEHOUSE 380°F' },
      { x: 2260, y: 158, dir: 'down', cycle: 3.6, phase: 1.8, label: 'ROAST PIT 400°F' },
    ],
    knives: [
      { x: 640, y: 400, mode: 'sweep', ampY: 165, speed: 2.0, phase: 0 },
      { x: 1365, y: 410, mode: 'sweep', ampY: 185, speed: 2.25, phase: 1.5 },
      { x: 2070, y: 395, mode: 'spin', radius: 95, speed: 2.4, phase: 0.7 },
      { x: 2490, y: 395, mode: 'sweep', ampY: 185, speed: 2.65, phase: 2.1 },
    ],
    gravySpills: [G(1050, 530, 56, 28), G(2040, 255, 62, 30)],
    farmers: [
      { x: 690, y: 390, patrolA: [560, 260], patrolB: [910, 550] },
      { x: 2080, y: 380, patrolA: [1880, 250], patrolB: [2280, 545] },
    ],
    pickups: [P(310, 400), P(490, 265), P(680, 280, 'cranberry'), P(860, 510), P(1120, 405), P(1410, 495, 'cranberry'), P(1650, 295), P(1950, 525), P(2140, 280, 'cranberry'), P(2380, 395), P(2580, 400)],
  },
  {
    id: 'cornfield', index: 1, code: 'STAGE 2', name: 'Scarecrow Cornfield', theme: 'cornfield',
    length: 3000, distanceMeters: 300, farmerSpeed: 210, farmerVision: 315,
    description: 'Cut sightlines around tall amber cornrows, decoy patrolling lanterns, and vault spinning sickles.',
    exitLabel: 'RED BARN DOOR', spawn: { x: 140, y: 400 },
    hidingSpots: [H(440, 540), H(880, 260), H(1360, 535), H(1840, 260), H(2320, 535), H(2680, 270)],
    obstacles: [O(620, 345, 68, 170, 'cornrow'), O(1090, 475, 160, 52, 'cornrow'), O(1540, 325, 68, 175, 'cornrow'), O(2020, 430, 155, 52, 'pumpkin-cart'), O(2470, 340, 68, 170, 'cornrow')],
    ovens: [
      { x: 1180, y: 158, dir: 'down', cycle: 3.6, phase: 0.3, label: 'BONFIRE 395°F' },
      { x: 2140, y: 635, dir: 'up', cycle: 3.4, phase: 1.4, label: 'CIDER KILN 410°F' },
    ],
    knives: [
      { x: 520, y: 395, mode: 'sweep', ampY: 185, speed: 2.3, phase: 0.2 },
      { x: 1240, y: 380, mode: 'spin', radius: 102, speed: 2.6, phase: 0.8 },
      { x: 1720, y: 410, mode: 'sweep', ampY: 195, speed: 2.75, phase: 1.5 },
      { x: 2240, y: 390, mode: 'spin', radius: 105, speed: 2.9, phase: 2.0 },
      { x: 2720, y: 400, mode: 'sweep', ampY: 195, speed: 3.0, phase: 0.4 },
    ],
    gravySpills: [G(820, 495, 62, 30), G(1640, 520, 64, 30), G(2560, 500, 62, 30)],
    farmers: [
      { x: 760, y: 365, patrolA: [690, 250], patrolB: [1060, 540] },
      { x: 1780, y: 425, patrolA: [1620, 260], patrolB: [2040, 545] },
      { x: 2620, y: 395, patrolA: [2500, 260], patrolB: [2820, 540] },
    ],
    pickups: [P(320, 400), P(540, 265, 'cranberry'), P(860, 400), P(1210, 265), P(1510, 530, 'cranberry'), P(1850, 405), P(2150, 265), P(2430, 540, 'cranberry'), P(2780, 400)],
  },
  {
    id: 'barn', index: 2, code: 'STAGE 3', name: 'Harvest Timber Barn', theme: 'barn',
    length: 3250, distanceMeters: 325, farmerSpeed: 224, farmerVision: 335,
    description: 'Weave through lantern-lit stalls, oak cider barrels, whirling cleavers, and twin brick hearths.',
    exitLabel: 'KITCHEN HATCH', spawn: { x: 140, y: 400 },
    hidingSpots: [H(440, 535, 'barrel', 40), H(870, 260), H(1340, 545, 'barrel', 40), H(1830, 260), H(2320, 535, 'barrel', 40), H(2790, 275)],
    obstacles: [O(630, 365, 56, 170, 'stall'), O(1110, 455, 154, 48, 'wagon'), O(1580, 295, 56, 178, 'stall'), O(2070, 400, 146, 50, 'stall'), O(2560, 340, 56, 172, 'stall')],
    ovens: [
      { x: 980, y: 158, dir: 'down', cycle: 3.3, phase: 0.2, label: 'BRICK HEARTH 400°F' },
      { x: 1720, y: 635, dir: 'up', cycle: 3.1, phase: 1.5, label: 'HEARTH OVEN 415°F' },
      { x: 2460, y: 158, dir: 'down', cycle: 3.0, phase: 0.9, label: 'ROASTER 425°F' },
    ],
    knives: [
      { x: 520, y: 395, mode: 'sweep', ampY: 190, speed: 2.5, phase: 0 },
      { x: 1210, y: 365, mode: 'spin', radius: 105, speed: 2.8, phase: 0.6 },
      { x: 1760, y: 405, mode: 'sweep', ampY: 200, speed: 2.9, phase: 1.2 },
      { x: 2220, y: 375, mode: 'spin', radius: 108, speed: 3.05, phase: 2.1 },
      { x: 2890, y: 400, mode: 'sweep', ampY: 205, speed: 3.15, phase: 0.4 },
    ],
    gravySpills: [G(790, 495, 64, 30), G(1470, 395, 68, 32), G(2680, 505, 64, 30)],
    farmers: [
      { x: 750, y: 350, patrolA: [680, 250], patrolB: [1080, 545] },
      { x: 1960, y: 445, patrolA: [1710, 260], patrolB: [2280, 545] },
      { x: 2820, y: 405, patrolA: [2640, 265], patrolB: [3020, 540] },
    ],
    pickups: [P(320, 395), P(540, 260, 'cranberry'), P(840, 395), P(1200, 260), P(1520, 525, 'cranberry'), P(1890, 400), P(2190, 255), P(2520, 535, 'cranberry'), P(2960, 400)],
  },
  {
    id: 'kitchen', index: 3, code: 'STAGE 4', name: 'Thanksgiving Kitchen', theme: 'kitchen',
    length: 3600, distanceMeters: 380, farmerSpeed: 242, farmerVision: 360,
    description: 'The final gauntlet! Outwit Chef Jed, roaring 450°F ovens, and flying carving knives to leap through the Pine Woods Window!',
    exitLabel: 'FREEDOM WINDOW', spawn: { x: 140, y: 400 },
    hidingSpots: [H(470, 265, 'crate', 40), H(960, 545, 'crate', 40), H(1540, 270, 'crate', 40), H(2110, 540, 'crate', 40), H(2560, 275, 'crate', 40), H(3060, 535, 'crate', 40)],
    obstacles: [O(660, 395, 148, 54, 'counter'), O(1250, 315, 155, 54, 'counter'), O(1840, 475, 155, 54, 'counter'), O(2490, 470, 148, 54, 'counter'), O(2890, 295, 150, 54, 'counter')],
    ovens: [
      { x: 860, y: 158, dir: 'down', cycle: 2.9, phase: 0.0, label: 'OVEN 425°F' },
      { x: 1480, y: 635, dir: 'up', cycle: 2.8, phase: 1.2, label: 'BROILER 450°F' },
      { x: 2160, y: 158, dir: 'down', cycle: 2.7, phase: 0.5, label: 'OVEN 425°F' },
      { x: 2930, y: 635, dir: 'up', cycle: 2.6, phase: 0.3, label: 'ROAST OVEN 425°F' },
      { x: 3220, y: 158, dir: 'down', cycle: 2.5, phase: 1.4, label: 'OVEN 450°F' },
    ],
    knives: [
      { x: 560, y: 400, mode: 'sweep', ampY: 200, speed: 2.8, phase: 0.1 },
      { x: 1120, y: 415, mode: 'spin', radius: 108, speed: 3.1, phase: 0.8 },
      { x: 1690, y: 375, mode: 'sweep', ampY: 205, speed: 3.2, phase: 1.7 },
      { x: 2180, y: 430, mode: 'spin', radius: 110, speed: 3.3, phase: 2.4 },
      { x: 2830, y: 405, mode: 'sweep', ampY: 200, speed: 3.4, phase: 0.6 },
      { x: 3280, y: 400, mode: 'throw', spanX: 340, speed: 2.4, phase: 0.2 },
    ],
    gravySpills: [G(960, 360, 66, 30), G(1980, 335, 70, 32), G(3040, 472, 68, 30)],
    farmers: [
      { x: 820, y: 405, patrolA: [690, 250], patrolB: [1150, 545] },
      { x: 1920, y: 325, patrolA: [1640, 250], patrolB: [2240, 545] },
      { x: 2740, y: 395, patrolA: [2620, 260], patrolB: [3320, 540] },
    ],
    pickups: [P(340, 400), P(650, 270, 'cranberry'), P(980, 245), P(1340, 520), P(1690, 255, 'cranberry'), P(2050, 400), P(2480, 560), P(2740, 275, 'cranberry'), P(3140, 375), P(3380, 400)],
  },
];
