// Four escalating Thanksgiving escape stages: Autumn Barnyard, Scarecrow Cornfield, Harvest Timber Barn, and Thanksgiving Kitchen.

export const WORLD_HEIGHT = 768;
export const STAGE_THEMES = ['farmyard', 'cornfield', 'barn', 'kitchen'];
const P = (x, y, kind = 'corn') => ({ x, y, kind });
const H = (x, y, kind = 'haystack', r = 42) => ({ x, y, kind, r });
const O = (x, y, w, h, kind) => ({ x, y, w, h, kind });
const G = (x, y, rx, ry) => ({ x, y, rx, ry });
const V = (x, y, dir, cycle, phase, label) => ({ x, y, dir, cycle, phase, label });
const K = (x, y, mode, a, speed, phase) => (mode === 'sweep' ? { x, y, mode, ampY: a, speed, phase } : mode === 'spin' ? { x, y, mode, radius: a, speed, phase } : { x, y, mode, spanX: a, speed, phase });
const F = (x, y, patrolA, patrolB) => ({ x, y, patrolA, patrolB });

export const STAGES = [
  {
    id: 'barnyard', index: 0, code: 'STAGE 1', name: 'Autumn Barnyard', theme: 'farmyard',
    length: 2800, distanceMeters: 280, farmerSpeed: 196, farmerVision: 300,
    description: 'Slip past Farmer Jed through golden haystacks, acorn distractions, and split-rail fences.',
    exitLabel: 'CORNFIELD GATE', spawn: { x: 140, y: 400 },
    hidingSpots: [H(420, 255), H(760, 545), H(1120, 265), H(1580, 540), H(2020, 270), H(2410, 515)],
    obstacles: [O(520, 390, 120, 38, 'fence'), O(960, 390, 46, 156, 'fence'), O(1380, 205, 144, 44, 'wagon'), O(1740, 405, 132, 46, 'pumpkin-cart'), O(2190, 520, 136, 40, 'fence')],
    ovens: [V(1520, 158, 'down', 4.0, 0.4, 'SMOKEHOUSE 380°F'), V(2260, 158, 'down', 3.6, 1.8, 'ROAST PIT 400°F')],
    knives: [K(640, 400, 'sweep', 165, 2.0, 0), K(1365, 410, 'sweep', 185, 2.25, 1.5), K(2070, 395, 'spin', 95, 2.4, 0.7), K(2490, 395, 'sweep', 185, 2.65, 2.1)],
    gravySpills: [G(1050, 530, 56, 28), G(2040, 255, 62, 30)],
    farmers: [F(690, 390, [560, 260], [910, 550]), F(2080, 380, [1880, 250], [2280, 545])],
    pickups: [P(310, 400), P(490, 265), P(680, 280, 'cranberry'), P(860, 510), P(1120, 405), P(1410, 495, 'cranberry'), P(1650, 295), P(1950, 525), P(2140, 280, 'cranberry'), P(2380, 395), P(2580, 400)],
  },
  {
    id: 'cornfield', index: 1, code: 'STAGE 2', name: 'Scarecrow Cornfield', theme: 'cornfield',
    length: 3000, distanceMeters: 300, farmerSpeed: 210, farmerVision: 315,
    description: 'Cut sightlines around tall amber cornrows, decoy patrolling lanterns, and vault spinning sickles.',
    exitLabel: 'RED BARN DOOR', spawn: { x: 140, y: 400 },
    hidingSpots: [H(440, 540), H(880, 260), H(1360, 535), H(1840, 260), H(2320, 535), H(2680, 270)],
    obstacles: [O(620, 345, 68, 170, 'cornrow'), O(1090, 475, 160, 52, 'cornrow'), O(1540, 325, 68, 175, 'cornrow'), O(2020, 430, 155, 52, 'pumpkin-cart'), O(2470, 340, 68, 170, 'cornrow')],
    ovens: [V(1180, 158, 'down', 3.6, 0.3, 'BONFIRE 395°F'), V(2140, 635, 'up', 3.4, 1.4, 'CIDER KILN 410°F')],
    knives: [K(520, 395, 'sweep', 185, 2.3, 0.2), K(1410, 385, 'spin', 98, 2.6, 0.8), K(1720, 410, 'sweep', 195, 2.75, 1.5), K(2240, 390, 'spin', 105, 2.9, 2.0), K(2720, 400, 'sweep', 195, 3.0, 0.4)],
    gravySpills: [G(750, 535, 62, 30), G(1515, 565, 64, 30), G(2560, 500, 62, 30)],
    farmers: [F(760, 365, [690, 250], [1060, 540]), F(1780, 425, [1620, 260], [2040, 545]), F(2620, 395, [2500, 260], [2820, 540])],
    pickups: [P(320, 400), P(540, 265, 'cranberry'), P(860, 400), P(1315, 255), P(1445, 505, 'cranberry'), P(1850, 405), P(2150, 265), P(2430, 540, 'cranberry'), P(2780, 400)],
  },
  {
    id: 'barn', index: 2, code: 'STAGE 3', name: 'Harvest Timber Barn', theme: 'barn',
    length: 3250, distanceMeters: 325, farmerSpeed: 224, farmerVision: 335,
    description: 'Weave through lantern-lit stalls, oak cider barrels, whirling cleavers, and twin brick hearths.',
    exitLabel: 'KITCHEN HATCH', spawn: { x: 140, y: 400 },
    hidingSpots: [H(440, 535, 'barrel', 40), H(870, 260), H(1340, 545, 'barrel', 40), H(1830, 260), H(2320, 535, 'barrel', 40), H(2790, 275)],
    obstacles: [O(630, 365, 56, 170, 'stall'), O(1110, 455, 154, 48, 'wagon'), O(1580, 295, 56, 178, 'stall'), O(2070, 400, 146, 50, 'stall'), O(2560, 340, 56, 172, 'stall')],
    ovens: [V(980, 158, 'down', 3.3, 0.2, 'BRICK HEARTH 400°F'), V(1720, 635, 'up', 3.1, 1.5, 'HEARTH OVEN 415°F'), V(2460, 158, 'down', 3.0, 0.9, 'ROASTER 425°F')],
    knives: [K(520, 395, 'sweep', 190, 2.5, 0), K(1210, 365, 'spin', 105, 2.8, 0.6), K(1760, 405, 'sweep', 200, 2.9, 1.2), K(2220, 375, 'spin', 108, 3.05, 2.1), K(2890, 400, 'sweep', 205, 3.15, 0.4)],
    gravySpills: [G(790, 495, 64, 30), G(1470, 395, 68, 32), G(2680, 505, 64, 30)],
    farmers: [F(750, 350, [680, 250], [1080, 545]), F(1960, 445, [1710, 260], [2280, 545]), F(2820, 405, [2640, 265], [3020, 540])],
    pickups: [P(320, 395), P(540, 260, 'cranberry'), P(840, 395), P(1200, 260), P(1520, 525, 'cranberry'), P(1890, 400), P(2190, 255), P(2520, 535, 'cranberry'), P(2960, 400)],
  },
  {
    id: 'kitchen', index: 3, code: 'STAGE 4', name: 'Thanksgiving Kitchen', theme: 'kitchen',
    length: 3600, distanceMeters: 380, farmerSpeed: 242, farmerVision: 360,
    description: 'The final gauntlet! Outwit Chef Jed, roaring 450°F ovens, and flying carving knives to leap through the Pine Woods Window!',
    exitLabel: 'FREEDOM WINDOW', spawn: { x: 140, y: 400 },
    hidingSpots: [H(470, 265, 'crate', 40), H(960, 545, 'crate', 40), H(1540, 270, 'crate', 40), H(2110, 540, 'crate', 40), H(2560, 275, 'crate', 40), H(3060, 535, 'crate', 40)],
    obstacles: [O(660, 395, 148, 54, 'counter'), O(1250, 315, 155, 54, 'counter'), O(1840, 475, 155, 54, 'counter'), O(2490, 470, 148, 54, 'counter'), O(2890, 295, 150, 54, 'counter')],
    ovens: [V(860, 158, 'down', 2.9, 0.0, 'OVEN 425°F'), V(1480, 635, 'up', 2.8, 1.2, 'BROILER 450°F'), V(2160, 158, 'down', 2.7, 0.5, 'OVEN 425°F'), V(2895, 635, 'up', 2.6, 0.3, 'ROAST OVEN 425°F'), V(3265, 158, 'down', 2.5, 1.4, 'OVEN 450°F')],
    knives: [K(560, 400, 'sweep', 200, 2.8, 0.1), K(1120, 415, 'spin', 108, 3.1, 0.8), K(1690, 375, 'sweep', 205, 3.2, 1.7), K(2180, 430, 'spin', 110, 3.3, 2.4), K(3095, 405, 'sweep', 190, 3.4, 0.6), K(3340, 492, 'throw', 340, 2.4, 0.2)],
    gravySpills: [G(960, 360, 66, 30), G(1980, 335, 70, 32), G(2730, 520, 66, 30)],
    farmers: [F(820, 405, [690, 250], [1150, 545]), F(1920, 325, [1640, 250], [2240, 545]), F(2740, 395, [2620, 260], [3320, 540])],
    pickups: [P(340, 400), P(650, 270, 'cranberry'), P(980, 245), P(1340, 520), P(1690, 255, 'cranberry'), P(2050, 400), P(2480, 560), P(2740, 275, 'cranberry'), P(3205, 455), P(3380, 400)],
  },
];
