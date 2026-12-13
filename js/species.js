/* ============================================================
   Aquarium Assistant — freshwater species commonly sold in Indian fish shops
   ------------------------------------------------------------
   cm     adult body length            minL   smallest sensible tank (litres)
   group  smallest group to keep       t / ph comfortable temperature (°C) / pH range
   temper peaceful | semi | aggressive zone   top | mid | bottom | all
   load   waste factor (1 = normal, 2 = messy e.g. goldfish, oscar)
   nipper bites long fins              longFin has long, slow fins (target for nippers)
   sensitive  needs a mature (cycled 2+ months) tank
   cold   happy without a heater       max1   only one per tank (e.g. male betta)
   eatsSmall  will eat any fish that fits in its mouth, whatever the size ratio
   Values are hobby-guide averages: good for a warning, not a guarantee.
   ============================================================ */
window.SPECIES = [
  // ---------- livebearers ----------
  { id: 'guppy', name: 'Guppy', alt: 'Million fish', cm: 5, minL: 40, group: 3, t: [22, 28], ph: [6.8, 8.0], temper: 'peaceful', zone: 'top', load: 1, longFin: true, care: 'easy',
    tip: 'Keep 1 male to 2-3 females or they breed nonstop. Very hardy once the tank is cycled.' },
  { id: 'molly', name: 'Molly', alt: 'Black / balloon / dalmatian molly', cm: 8, minL: 75, group: 3, t: [24, 28], ph: [7.2, 8.5], temper: 'peaceful', zone: 'mid', load: 1.2, care: 'easy',
    tip: 'Likes hard, slightly alkaline water. A pinch of aquarium salt helps. Gives birth often.' },
  { id: 'platy', name: 'Platy', alt: 'Red / mickey mouse platy', cm: 6, minL: 40, group: 3, t: [20, 26], ph: [7.0, 8.2], temper: 'peaceful', zone: 'mid', load: 1, care: 'easy',
    tip: 'One of the best first fish. More females than males.' },
  { id: 'swordtail', name: 'Swordtail', cm: 12, minL: 90, group: 3, t: [22, 27], ph: [7.0, 8.2], temper: 'peaceful', zone: 'mid', load: 1.2, care: 'easy',
    tip: 'Active swimmer and a jumper; keep a lid. Males can bully each other.' },
  { id: 'endler', name: 'Endler guppy', cm: 3, minL: 30, group: 5, t: [22, 28], ph: [7.0, 8.2], temper: 'peaceful', zone: 'top', load: 0.7, care: 'easy',
    tip: 'Tiny relative of the guppy. Good for small tanks.' },

  // ---------- tetras, danios, rasboras, barbs ----------
  { id: 'neon', name: 'Neon tetra', cm: 4, minL: 50, group: 6, t: [22, 26], ph: [5.5, 7.2], temper: 'peaceful', zone: 'mid', load: 0.7, sensitive: true, care: 'medium',
    tip: 'Dies easily in a new tank. Add only after the tank has run 6-8 weeks, in a group of 6 or more.' },
  { id: 'cardinal', name: 'Cardinal tetra', cm: 4, minL: 60, group: 6, t: [24, 29], ph: [5.0, 7.0], temper: 'peaceful', zone: 'mid', load: 0.7, sensitive: true, care: 'hard',
    tip: 'Needs soft, slightly acidic, very clean water and a mature tank.' },
  { id: 'blacktetra', name: 'Black skirt tetra', alt: 'Black widow tetra', cm: 6, minL: 60, group: 6, t: [21, 27], ph: [6.0, 7.8], temper: 'semi', zone: 'mid', load: 1, nipper: true, care: 'easy',
    tip: 'Hardy but nips long fins (guppy, betta, angelfish) especially in small groups.' },
  { id: 'serpae', name: 'Serpae tetra', cm: 4.5, minL: 75, group: 6, t: [22, 27], ph: [6.0, 7.5], temper: 'semi', zone: 'mid', load: 0.8, nipper: true, care: 'easy',
    tip: 'Fin nipper. Keep in a big group, away from long-finned fish.' },
  { id: 'zebra', name: 'Zebra danio', cm: 5, minL: 50, group: 6, t: [18, 26], ph: [6.5, 8.0], temper: 'peaceful', zone: 'top', load: 0.8, cold: true, care: 'easy',
    tip: 'Very hardy, fast swimmer, can live without a heater in Indian room temperatures.' },
  { id: 'harlequin', name: 'Harlequin rasbora', cm: 4.5, minL: 50, group: 6, t: [22, 27], ph: [6.0, 7.5], temper: 'peaceful', zone: 'mid', load: 0.7, care: 'easy',
    tip: 'Calm schooling fish. Good with almost any small peaceful fish.' },
  { id: 'whitecloud', name: 'White cloud minnow', cm: 4, minL: 40, group: 6, t: [16, 24], ph: [6.5, 8.0], temper: 'peaceful', zone: 'top', load: 0.7, cold: true, care: 'easy',
    tip: 'Coldwater fish. Suffers above 26 °C, so avoid with heaters set high.' },
  { id: 'tigerbarb', name: 'Tiger barb', cm: 6, minL: 75, group: 6, t: [22, 27], ph: [6.0, 7.8], temper: 'semi', zone: 'mid', load: 1, nipper: true, care: 'easy',
    tip: 'Famous fin nipper. In groups under 6 they bully everyone. Never with guppies, bettas, angelfish, gourami.' },
  { id: 'rosybarb', name: 'Rosy barb', cm: 10, minL: 110, group: 5, t: [18, 25], ph: [6.5, 7.8], temper: 'semi', zone: 'mid', load: 1.2, cold: true, care: 'easy',
    tip: 'Hardy and active; may nip long fins. Fine without a heater.' },
  { id: 'goldbarb', name: 'Gold barb', cm: 7, minL: 75, group: 6, t: [18, 25], ph: [6.0, 8.0], temper: 'peaceful', zone: 'mid', load: 1, cold: true, care: 'easy',
    tip: 'A calmer barb. Good community fish.' },
  { id: 'tinfoil', name: 'Tinfoil barb', cm: 30, minL: 500, group: 5, t: [22, 26], ph: [6.5, 7.5], temper: 'semi', zone: 'mid', load: 2, care: 'medium',
    tip: 'Sold small but grows to 30 cm. Needs a very large tank. Eats small fish when grown.' },
  { id: 'balashark', name: 'Silver shark', alt: 'Bala shark', cm: 30, minL: 500, group: 4, t: [22, 28], ph: [6.5, 8.0], temper: 'peaceful', zone: 'mid', load: 2, care: 'medium',
    tip: 'Sold at 5 cm, grows to 30 cm, nervous jumper. Not for normal home tanks.' },

  // ---------- gourami, betta ----------
  { id: 'betta', name: 'Betta (Siamese fighter)', alt: 'Fighter fish', cm: 6, minL: 20, group: 1, t: [24, 30], ph: [6.0, 7.5], temper: 'semi', zone: 'top', load: 0.8, longFin: true, max1: true, care: 'easy',
    tip: 'Only one male per tank. Needs a heater in winter and a lid. Not in a bowl: 20 L or more.' },
  { id: 'dwarfgourami', name: 'Dwarf gourami', cm: 8, minL: 60, group: 1, t: [24, 28], ph: [6.0, 7.5], temper: 'peaceful', zone: 'top', load: 1, longFin: true, care: 'medium',
    tip: 'Shop stock often carries disease; quarantine. One male per tank.' },
  { id: 'pearlgourami', name: 'Pearl gourami', cm: 11, minL: 110, group: 1, t: [24, 28], ph: [6.0, 7.8], temper: 'peaceful', zone: 'top', load: 1.2, longFin: true, care: 'easy',
    tip: 'Calm and hardy. Avoid fin nippers.' },
  { id: 'kissinggourami', name: 'Kissing gourami', cm: 20, minL: 200, group: 1, t: [22, 28], ph: [6.5, 8.0], temper: 'semi', zone: 'mid', load: 1.5, care: 'easy',
    tip: 'Grows bigger than people expect and can harass smaller fish.' },

  // ---------- cichlids ----------
  { id: 'angelfish', name: 'Angelfish', cm: 15, minL: 120, group: 1, t: [24, 29], ph: [6.0, 7.5], temper: 'semi', zone: 'mid', load: 1.3, longFin: true, care: 'medium',
    tip: 'Grows tall: needs a tall tank. Will eat neon tetras and baby guppies once adult.' },
  { id: 'ram', name: 'German blue ram', cm: 6, minL: 60, group: 1, t: [27, 30], ph: [5.0, 7.0], temper: 'peaceful', zone: 'bottom', load: 0.8, sensitive: true, care: 'hard',
    tip: 'Needs warm, soft, very clean water and a mature tank. Not a beginner fish.' },
  { id: 'convict', name: 'Convict cichlid', cm: 12, minL: 110, group: 1, t: [22, 28], ph: [6.8, 8.0], temper: 'aggressive', zone: 'bottom', load: 1.5, care: 'easy',
    tip: 'Tough but aggressive, especially when breeding. Keep away from small community fish.' },
  { id: 'mbuna', name: 'African cichlid (mbuna)', alt: 'Yellow lab, electric blue', cm: 12, minL: 200, group: 6, t: [24, 28], ph: [7.6, 8.6], temper: 'aggressive', zone: 'all', load: 1.5, care: 'medium',
    tip: 'Needs hard alkaline water and rocks. Keep only with other African cichlids, overstocked on purpose to spread aggression.' },
  { id: 'oscar', name: 'Oscar', cm: 30, minL: 300, group: 1, t: [23, 28], ph: [6.0, 7.8], temper: 'aggressive', zone: 'all', load: 2.5, eatsSmall: true, care: 'medium',
    tip: 'Sold at 4 cm, grows to 30 cm in a year. Very messy. Eats any fish that fits in its mouth.' },
  { id: 'flowerhorn', name: 'Flowerhorn', cm: 30, minL: 250, group: 1, t: [26, 30], ph: [7.0, 8.0], temper: 'aggressive', zone: 'all', load: 2.5, max1: true, eatsSmall: true, care: 'medium',
    tip: 'Keep alone. Attacks tankmates and even hands. Very messy.' },
  { id: 'parrot', name: 'Blood parrot', cm: 20, minL: 200, group: 1, t: [24, 28], ph: [6.5, 7.5], temper: 'semi', zone: 'mid', load: 1.8, care: 'easy',
    tip: 'Hybrid cichlid. Can eat small fish (neons, guppies). Good with other mid-size fish.' },
  { id: 'severum', name: 'Severum', cm: 20, minL: 250, group: 1, t: [24, 29], ph: [6.0, 7.5], temper: 'semi', zone: 'mid', load: 1.8, care: 'medium',
    tip: 'Calmer large cichlid. Eats small fish.' },
  { id: 'discus', name: 'Discus', cm: 18, minL: 250, group: 5, t: [28, 31], ph: [5.5, 7.0], temper: 'peaceful', zone: 'mid', load: 1.5, sensitive: true, care: 'hard',
    tip: 'Needs 28-31 °C, soft water and large frequent water changes. Not a beginner fish.' },

  // ---------- bottom dwellers & cleaners ----------
  { id: 'cory', name: 'Corydoras', alt: 'Cory catfish', cm: 6, minL: 60, group: 6, t: [22, 27], ph: [6.0, 7.8], temper: 'peaceful', zone: 'bottom', load: 0.8, sensitive: true, care: 'easy',
    tip: 'Keep in groups on sand or smooth gravel; sharp gravel damages their whiskers. Feed sinking pellets.' },
  { id: 'bristlenose', name: 'Bristlenose pleco', cm: 13, minL: 100, group: 1, t: [22, 27], ph: [6.5, 7.5], temper: 'peaceful', zone: 'bottom', load: 1.5, care: 'easy',
    tip: 'The pleco that stays small. Needs driftwood and sinking algae wafers; does not live on algae alone.' },
  { id: 'pleco', name: 'Common pleco', alt: 'Sucker fish', cm: 45, minL: 400, group: 1, t: [22, 28], ph: [6.5, 7.8], temper: 'semi', zone: 'bottom', load: 3, care: 'medium',
    tip: 'Sold as a "tank cleaner" but grows to 45 cm and makes more waste than it cleans.' },
  { id: 'otto', name: 'Otocinclus', cm: 4, minL: 50, group: 4, t: [22, 27], ph: [6.0, 7.5], temper: 'peaceful', zone: 'bottom', load: 0.5, sensitive: true, care: 'hard',
    tip: 'Starves in new tanks without algae. Add only to an established, planted tank.' },
  { id: 'kuhli', name: 'Kuhli loach', cm: 10, minL: 75, group: 5, t: [24, 30], ph: [5.5, 7.0], temper: 'peaceful', zone: 'bottom', load: 0.6, care: 'medium',
    tip: 'Shy, hides in sand. Needs a group.' },
  { id: 'clownloach', name: 'Clown loach', cm: 25, minL: 400, group: 5, t: [25, 30], ph: [6.0, 7.5], temper: 'peaceful', zone: 'bottom', load: 2, care: 'medium',
    tip: 'Grows big and must be in a group. First fish to get white spot (ich).' },
  { id: 'redtail', name: 'Red tail shark', cm: 15, minL: 200, group: 1, t: [22, 27], ph: [6.5, 7.5], temper: 'aggressive', zone: 'bottom', load: 1.2, max1: true, care: 'medium',
    tip: 'Territorial: chases other bottom fish. Only one per tank.' },
  { id: 'cae', name: 'Chinese algae eater', cm: 25, minL: 200, group: 1, t: [20, 26], ph: [6.5, 7.8], temper: 'aggressive', zone: 'bottom', load: 1.5, care: 'easy',
    tip: 'Gets aggressive with age and sucks the slime coat off slow fish.' },

  // ---------- coldwater ----------
  { id: 'goldfish', name: 'Fancy goldfish', alt: 'Oranda, ryukin, black moor', cm: 18, minL: 110, group: 1, t: [18, 24], ph: [7.0, 8.0], temper: 'peaceful', zone: 'all', load: 2.5, cold: true, longFin: true, care: 'medium',
    tip: 'Not for bowls. Very messy: needs a strong filter and big weekly water changes. Do not mix with tropical fish.' },
  { id: 'commongoldfish', name: 'Common goldfish / comet', cm: 30, minL: 300, group: 1, t: [10, 24], ph: [7.0, 8.0], temper: 'peaceful', zone: 'all', load: 3, cold: true, care: 'easy',
    tip: 'Grows to 30 cm. A pond fish more than a tank fish.' },
  { id: 'koi', name: 'Koi', cm: 60, minL: 1000, group: 3, t: [10, 25], ph: [7.0, 8.5], temper: 'peaceful', zone: 'all', load: 4, cold: true, care: 'medium',
    tip: 'Pond fish. Will outgrow any normal aquarium.' },

  // ---------- big & specialist ----------
  { id: 'arowana', name: 'Arowana', cm: 90, minL: 1000, group: 1, t: [24, 30], ph: [6.0, 7.5], temper: 'aggressive', zone: 'top', load: 4, eatsSmall: true, max1: true, care: 'hard',
    tip: 'Grows to 90 cm and jumps. Needs a huge tank and a heavy lid.' },
  { id: 'glassfish', name: 'Indian glassfish', alt: 'Painted glassfish (often dyed)', cm: 5, minL: 60, group: 6, t: [20, 28], ph: [7.0, 8.0], temper: 'peaceful', zone: 'mid', load: 0.7, care: 'medium',
    tip: 'Avoid dyed/painted ones; the dye injection often kills them. Likes a pinch of salt.' },

  // ---------- invertebrates ----------
  { id: 'cherryshrimp', name: 'Cherry shrimp', cm: 2.5, minL: 20, group: 6, t: [18, 28], ph: [6.5, 8.0], temper: 'peaceful', zone: 'bottom', load: 0.2, sensitive: true, cold: true, care: 'easy',
    tip: 'Eaten by most fish bigger than a guppy. Never use copper-based medicines.' },
  { id: 'mysterysnail', name: 'Mystery / apple snail', cm: 5, minL: 20, group: 1, t: [18, 28], ph: [7.0, 8.2], temper: 'peaceful', zone: 'bottom', load: 0.8, cold: true, care: 'easy',
    tip: 'Copper medicines kill snails. A dead snail fouls water fast: remove it.' }
];

window.SPECIES_BY_ID = Object.fromEntries(window.SPECIES.map(s => [s.id, s]));
