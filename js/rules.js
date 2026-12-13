/* ============================================================
   Aquarium Assistant — rules (all checks run on the phone)
   checkStock  : the before-I-buy check for one tank + fish list
   waterAlerts : what a water test result means
   cycleInfo   : where a new tank is in the nitrogen cycle
   dueTasks    : what care is due for a tank
   diagnose    : likely causes for a sick / dead fish
   ============================================================ */
(function () {
'use strict';

const SP = id => window.SPECIES_BY_ID[id];
const DAY = 86400000;
const dayNum = s => Math.floor(new Date(String(s).slice(0, 10) + 'T00:00:00').getTime() / DAY);
const todayNum = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY); };
const ageDays = tank => tank && tank.setupDate ? todayNum() - dayNum(tank.setupDate) : 0;

/* ---------------------------------------------------------- tank age */
// A tank counts as cycled when the owner ticked it, or a test shows ammonia 0, nitrite 0 and some nitrate.
function isCycled(tank, logs) {
  if (!tank) return false;
  if (tank.cycled === true || String(tank.cycled).toUpperCase() === 'TRUE') return true;
  return (logs || []).some(l => l.tankId === tank.id && l.type === 'test' &&
    num(l.ammonia) === 0 && num(l.nitrite) === 0 && num(l.nitrate) > 0);
}
const num = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);

/* ---------------------------------------------------------- before-I-buy */
// stock: [{ speciesId, count }]. Returns { loadPct, verdict, issues, temp, ph }
function checkStock(tank, stock, logs) {
  const litres = Number(tank && tank.litres) || 0;
  const items = (stock || []).filter(x => SP(x.speciesId) && Number(x.count) > 0)
    .map(x => ({ s: SP(x.speciesId), n: Number(x.count) }));
  const issues = [];
  const add = (level, text) => { if (!issues.some(i => i.text === text)) issues.push({ level, text }); };

  if (!litres) add('bad', 'Enter the tank size in litres to check the stocking.');
  // Capacity: ~1.2 cm of adult fish per litre, after weighting each fish by its waste
  // (slim schooling fish count less, goldfish / oscar / pleco count 2-4x).
  const cap = litres * 1.2;
  const load = items.reduce((t, x) => t + x.n * x.s.cm * x.s.load, 0);
  const loadPct = cap ? Math.round(load / cap * 100) : 0;
  if (loadPct > 115) add('bad', `Overstocked: ${loadPct}% of what a ${litres} L tank can carry. Fish will suffer from waste and low oxygen.`);
  else if (loadPct > 85) add('warn', `Nearly full (${loadPct}%). Keep up weekly water changes and add nothing more.`);

  const age = ageDays(tank);
  const cycled = isCycled(tank, logs);
  const heater = tank && (tank.heater === true || String(tank.heater).toUpperCase() === 'TRUE');

  items.forEach(({ s, n }) => {
    if (litres && s.minL > litres) add('bad', `${s.name} needs at least ${s.minL} L (grows to ${s.cm} cm). Your tank is ${litres} L.`);
    if (s.max1 && n > 1) add('bad', `Only one ${s.name} per tank: they fight to the death.`);
    if (s.group > 1 && n < s.group) add('warn', `${s.name} is a group fish: keep at least ${s.group}. With ${n} it stays stressed${s.nipper ? ' and nips others more' : ''}.`);
    if (!heater && !s.cold && s.t[0] >= 22) add('warn', `${s.name} needs ${s.t[0]}-${s.t[1]} °C: use a heater in winter.`);
    if (!cycled && s.sensitive) add('bad', `${s.name} usually dies in a new tank. Add it only after the tank is cycled${age < 56 ? ` (tank is ${age} days old)` : ''}.`);
  });
  if (tank && !cycled && items.length) {
    const fish = items.reduce((t, x) => t + x.n, 0);
    add(fish > 3 ? 'bad' : 'warn', `Tank is not cycled yet (day ${age}). Add at most 2-3 hardy fish first, test water often, and add the rest a few at a time over weeks.`);
  }

  // pairs
  for (let i = 0; i < items.length; i++) for (let j = 0; j < items.length; j++) {
    if (i === j) continue;
    const a = items[i].s, b = items[j].s;
    if (i < j) {
      if (Math.max(a.t[0], b.t[0]) > Math.min(a.t[1], b.t[1])) add('bad', `${a.name} (${a.t[0]}-${a.t[1]} °C) and ${b.name} (${b.t[0]}-${b.t[1]} °C) need different temperatures.`);
      if (Math.max(a.ph[0], b.ph[0]) > Math.min(a.ph[1], b.ph[1])) add('warn', `${a.name} and ${b.name} like different water (pH ${a.ph.join('-')} vs ${b.ph.join('-')}).`);
      const messyCold = x => x.cold && x.load >= 2.5;
      if (messyCold(a) !== messyCold(b) && (messyCold(a) || messyCold(b))) {
        const g = messyCold(a) ? a : b, o = messyCold(a) ? b : a;
        add('warn', `${g.name} is best kept with goldfish only: heavy waste and cooler water stress ${o.name}.`);
      }
    }
    // a attacks / eats / nips b
    if (a.temper === 'aggressive' && b.temper === 'peaceful') add('bad', `${a.name} is aggressive and will attack ${b.name}.`);
    else if (a.temper === 'aggressive' && b.temper === 'semi' && i < j) add('warn', `${a.name} and ${b.name} may fight; give lots of hiding places.`);
    if (a.cm >= 2.5 * b.cm && (a.eatsSmall || a.temper !== 'peaceful' || b.cm <= 3)) add('bad', `${a.name} (${a.cm} cm adult) will likely eat ${b.name} (${b.cm} cm).`);
    else if (a.eatsSmall && a.cm >= 1.6 * b.cm) add('bad', `${a.name} eats any fish that fits in its mouth, including ${b.name}.`);
    if (a.nipper && b.longFin) add('bad', `${a.name} nips fins: ${b.name}'s long fins will be torn.`);
  }

  // shared comfort range
  const t = items.length ? [Math.max(...items.map(x => x.s.t[0])), Math.min(...items.map(x => x.s.t[1]))] : null;
  const ph = items.length ? [Math.max(...items.map(x => x.s.ph[0])), Math.min(...items.map(x => x.s.ph[1]))] : null;

  const verdict = issues.some(i => i.level === 'bad') ? 'bad' : issues.some(i => i.level === 'warn') ? 'warn' : 'ok';
  issues.sort((x, y) => (x.level === 'bad' ? 0 : 1) - (y.level === 'bad' ? 0 : 1));
  return { loadPct, verdict, issues, temp: t && t[0] <= t[1] ? t : null, ph: ph && ph[0] <= ph[1] ? ph : null };
}

/* ---------------------------------------------------------- water test */
function waterAlerts(test, speciesIds) {
  const out = [];
  if (!test) return out;
  const a = num(test.ammonia), n2 = num(test.nitrite), n3 = num(test.nitrate), ph = num(test.ph), t = num(test.tempC);
  if (a != null && a >= 0.5) out.push({ level: 'bad', text: `Ammonia ${a} ppm is toxic. Change 30-50% of the water today (dechlorinated, same temperature), feed very little, repeat until 0.` });
  else if (a != null && a > 0) out.push({ level: 'warn', text: `Ammonia ${a} ppm: should be 0. Do a 25% water change and feed less.` });
  if (n2 != null && n2 >= 0.5) out.push({ level: 'bad', text: `Nitrite ${n2} ppm is toxic. Water change 30-50% now; add 1 tsp aquarium salt per 40 L to protect the gills.` });
  else if (n2 != null && n2 > 0) out.push({ level: 'warn', text: `Nitrite ${n2} ppm: should be 0. The tank is still cycling; change 25% water.` });
  if (n3 != null && n3 > 80) out.push({ level: 'bad', text: `Nitrate ${n3} ppm is very high. Do 25% water changes every 2 days (not one huge change) until under 40.` });
  else if (n3 != null && n3 > 40) out.push({ level: 'warn', text: `Nitrate ${n3} ppm is high. Do a water change and change water more often.` });
  const sp = (speciesIds || []).map(SP).filter(Boolean);
  if (sp.length) {
    const tr = [Math.max(...sp.map(s => s.t[0])), Math.min(...sp.map(s => s.t[1]))];
    const pr = [Math.max(...sp.map(s => s.ph[0])), Math.min(...sp.map(s => s.ph[1]))];
    if (t != null && (t < tr[0] - 1 || t > tr[1] + 1)) out.push({ level: 'warn', text: `Temperature ${t} °C is outside what your fish like (${tr[0]}-${tr[1]} °C).` });
    if (ph != null && pr[0] <= pr[1] && (ph < pr[0] - 0.3 || ph > pr[1] + 0.3)) out.push({ level: 'warn', text: `pH ${ph} is outside what your fish like (${pr[0]}-${pr[1]}). Change it slowly, never more than 0.3 a day.` });
  }
  if (!out.length && (a != null || n2 != null || n3 != null)) out.push({ level: 'ok', text: 'Water looks good.' });
  return out;
}

/* ---------------------------------------------------------- cycling */
function cycleInfo(tank, logs) {
  const day = ageDays(tank);
  const tests = (logs || []).filter(l => l.tankId === tank.id && l.type === 'test').sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const last = tests[0];
  if (isCycled(tank, logs)) return { stage: 4, day, title: 'Cycled', text: 'Good bacteria are established. Add new fish a few at a time (2-4 small fish a week) and keep weekly water changes.' };
  let stage = day < 7 ? 1 : day < 21 ? 2 : 3;
  if (last) {
    if (num(last.nitrite) > 0 || (num(last.nitrate) > 0 && num(last.ammonia) > 0)) stage = Math.max(stage, 2);
    if (num(last.ammonia) === 0 && num(last.nitrite) > 0) stage = 3;
  }
  const steps = {
    1: { title: 'Step 1 · Ammonia building', text: 'No fish yet (or only 2-3 hardy ones such as platy / zebra danio). Run the filter 24 h a day. Add a pinch of fish food every 2 days or bottled bacteria. Test every 2-3 days.' },
    2: { title: 'Step 2 · Nitrite spike', text: 'Ammonia falls and nitrite rises: this is normal. Keep feeding lightly. If fish are in, change 25% water whenever ammonia or nitrite reaches 0.5. Never wash the filter under tap water.' },
    3: { title: 'Step 3 · Almost there', text: 'Waiting for ammonia 0, nitrite 0 and some nitrate on two tests a week apart. Then the tank is cycled: do a 30% water change and add fish slowly.' }
  }[stage];
  return { stage, day, title: steps.title, text: steps.text + (last ? '' : ' Log your first water test to track progress.') };
}

/* ---------------------------------------------------------- care due */
const TASKS = [
  { type: 'waterchange', label: 'Water change', every: t => Number(t.waterChangeDays) || 7, how: 'Change 20-30%. Treat new water with conditioner and match the temperature.' },
  { type: 'test', label: 'Water test', every: (t, c) => c ? 7 : 3, how: 'Test ammonia, nitrite, nitrate and pH.' },
  { type: 'filter', label: 'Rinse filter sponge', every: () => 30, how: 'Squeeze the sponge in old tank water you removed. Never under the tap: chlorine kills the good bacteria.' }
];
// hasFish false: an empty tank that is cycling needs only water tests, no water changes.
function dueTasks(tank, logs, hasFish) {
  const cycled = isCycled(tank, logs);
  const mine = (logs || []).filter(l => l.tankId === tank.id);
  return TASKS.filter(task => hasFish !== false || task.type === 'test').map(task => {
    const last = mine.filter(l => l.type === task.type).map(l => l.date).sort().pop();
    const every = task.every(tank, cycled);
    // never done: count from set-up, or for water changes from the day the first fish went in
    const firstFish = mine.filter(l => l.type === 'added').map(l => l.date).sort()[0];
    const start = task.type !== 'test' && firstFish && firstFish > String(tank.setupDate) ? firstFish : (tank.setupDate || new Date().toISOString());
    const from = last ? dayNum(last) : dayNum(start);
    const dueIn = from + every - todayNum();
    return { type: task.type, label: task.label, how: task.how, every, last: last || '', dueIn };
  }).sort((a, b) => a.dueIn - b.dueIn);
}

/* ---------------------------------------------------------- diagnose */
const SYMPTOMS = [
  ['gasp', 'Gasping at the surface'],
  ['white', 'White salt-like spots'],
  ['fins', 'Torn or ragged fins'],
  ['cotton', 'Cotton / fuzzy patches'],
  ['bloat', 'Bloated / scales sticking out'],
  ['redgill', 'Red or dark gills'],
  ['hide', 'Hiding, clamped fins, not eating'],
  ['bottom', 'Lying at the bottom'],
  ['flash', 'Rubbing / scratching on objects'],
  ['chased', 'Being chased or bitten'],
  ['upside', 'Swimming sideways / upside down'],
  ['outside', 'Found outside the tank'],
  ['none', 'Died with no visible signs']
];
const WHEN = [
  ['newtank', 'Tank was set up less than 6 weeks ago'],
  ['newfish', 'Within 2 weeks of buying / adding fish'],
  ['waterchange', 'Within a day of a water change'],
  ['gradual', 'Slowly, one by one over weeks'],
  ['sudden', 'Suddenly, nothing had changed']
];
const CAUSES = [
  { id: 'ammonia', name: 'Ammonia / nitrite poisoning (new or dirty tank)',
    s: { gasp: 3, redgill: 3, hide: 1, bottom: 2, none: 1 }, w: { newtank: 4, newfish: 2, sudden: 1 },
    fix: ['Change 30-50% of the water today with dechlorinated water at the same temperature.', 'Stop feeding for 2 days, then feed a little once a day.', 'Test daily; repeat water changes until ammonia and nitrite read 0.', 'Add no new fish until the tank is cycled. Bottled bacteria helps.'] },
  { id: 'chlorine', name: 'Chlorine from tap water / temperature shock at water change',
    s: { gasp: 2, bottom: 1, none: 2, redgill: 1 }, w: { waterchange: 6 },
    fix: ['Always treat tap water with a water conditioner (dechlorinator) before it goes in.', 'Match the new water temperature to the tank within 1-2 °C.', 'Change at most 30% at a time.'] },
  { id: 'acclim', name: 'Transport stress / not acclimatised at purchase',
    s: { hide: 1, bottom: 2, none: 2, gasp: 1 }, w: { newfish: 4 },
    fix: ['Float the bag 15-20 minutes, then add small cups of tank water every 5 minutes for 20 minutes.', 'Net the fish in; do not pour shop water into your tank.', 'Lights off for the first few hours, no feeding the first day.'] },
  { id: 'disease', name: 'Disease brought in with new fish',
    s: { white: 2, cotton: 2, fins: 1, hide: 1, flash: 1 }, w: { newfish: 4 },
    fix: ['Keep new fish in a separate bucket / small tank for 2 weeks before adding them.', 'Treat the main tank for the visible disease (see below).', 'Buy from tanks with no dead or sick fish in them.'] },
  { id: 'ich', name: 'White spot (Ich)',
    s: { white: 6, flash: 3, hide: 1 }, w: { newfish: 2, waterchange: 1 },
    fix: ['Raise temperature slowly to 28-30 °C (if your fish handle it).', 'Use a white-spot (ich) medicine for the full course, even after spots go.', 'Remove carbon from the filter while dosing. Copper medicines kill shrimp and snails.'] },
  { id: 'finrot', name: 'Fin rot (bacterial)',
    s: { fins: 3, hide: 1 }, w: { gradual: 2 },
    fix: ['Fix water quality first: water changes until ammonia 0, nitrate under 40.', 'If fins keep shrinking, use an antibacterial fish medicine.', 'Check for fin nippers in the tank.'] },
  { id: 'bully', name: 'Bullying / fin nipping by tankmates',
    s: { chased: 5, fins: 3, hide: 2, none: 1 }, w: { newfish: 1, gradual: 1 },
    fix: ['Move the attacker or the victim to another tank.', 'Run the Before-I-buy check on this tank to see which fish do not mix.', 'Add plants and hiding places; keep group fish in groups of 6+.'] },
  { id: 'fungus', name: 'Fungus / columnaris',
    s: { cotton: 6, fins: 1 }, w: { newfish: 1, gradual: 1 },
    fix: ['Move the sick fish to a separate container if possible.', 'Use an antifungal / antibacterial medicine.', 'Improve water quality and lower the temperature slightly for columnaris.'] },
  { id: 'feeding', name: 'Overfeeding / bloat / dropsy',
    s: { bloat: 6, upside: 3, bottom: 1 }, w: { gradual: 2 },
    fix: ['Feed only what is eaten in 2 minutes, once or twice a day. Skip one day a week.', 'Fast the bloated fish 2-3 days, then feed a skinned boiled pea (goldfish).', 'Scales sticking out like a pinecone (dropsy) is rarely curable: isolate the fish.'] },
  { id: 'oxygen', name: 'Low oxygen / too hot',
    s: { gasp: 4, bottom: 1 }, w: { sudden: 2, gradual: 1 },
    fix: ['Add an air pump or point the filter outlet at the surface.', 'In summer keep the tank out of direct sun; lower temperature if above 30 °C.', 'Too many fish use up oxygen: check stocking.'] },
  { id: 'oldtank', name: 'Old water / high nitrate (water changes skipped)',
    s: { hide: 2, fins: 1, bottom: 1, none: 1 }, w: { gradual: 4 },
    fix: ['Do 20-25% water changes every 2-3 days for two weeks (not one huge change, which shocks fish).', 'Then keep a weekly 25% change. The app reminds you.'] },
  { id: 'overstock', name: 'Too many / too big fish for the tank',
    s: { gasp: 1, chased: 1, none: 1 }, w: { gradual: 2, newfish: 1 },
    fix: ['Rehome some fish or move to a bigger tank.', 'Check the tank\'s stocking in the app.'] },
  { id: 'jump', name: 'Jumped out',
    s: { outside: 10 }, w: {},
    fix: ['Use a lid or cover; close gaps around the filter and wires.', 'Fish jump more when water quality is bad or they are chased: test the water.'] },
  { id: 'swim', name: 'Swim bladder problem',
    s: { upside: 5, bloat: 2 }, w: { gradual: 1 },
    fix: ['Fast 2-3 days, then feed sinking food soaked first.', 'Keep water very clean and slightly warmer.'] }
];

// ans: { symptoms: [], when: '', many: bool }, test: last water test, extra: { loadPct, tankAge }
function diagnose(ans, test, extra) {
  const sym = ans.symptoms || [];
  const scores = CAUSES.map(c => {
    let sc = 0;
    sym.forEach(k => { sc += c.s[k] || 0; });
    if (ans.when) sc += c.w[ans.when] || 0;
    if (ans.many && ['ammonia', 'chlorine', 'oxygen', 'oldtank', 'disease', 'ich'].includes(c.id)) sc += 2;
    return { c, sc, why: [] };
  });
  const bump = (id, n, why) => { const x = scores.find(s => s.c.id === id); x.sc += n; x.why.push(why); };
  if (test) {
    const a = num(test.ammonia), n2 = num(test.nitrite), n3 = num(test.nitrate), t = num(test.tempC);
    if ((a || 0) > 0 || (n2 || 0) > 0) bump('ammonia', 6, `your last test shows ammonia ${a ?? '-'} / nitrite ${n2 ?? '-'}`);
    if ((n3 || 0) > 40) bump('oldtank', 5, `your last test shows nitrate ${n3}`);
    if (t != null && t > 30) bump('oxygen', 3, `water was ${t} °C`);
  }
  if (extra && extra.loadPct > 115) bump('overstock', 5, `the tank is at ${extra.loadPct}% stocking`);
  if (extra && extra.tankAge != null && extra.tankAge < 42) bump('ammonia', 2, `the tank is only ${extra.tankAge} days old`);
  if (extra && extra.conflicts) bump('bully', 3, 'the tank has fish that do not mix');
  return scores.filter(x => x.sc >= 3).sort((a, b) => b.sc - a.sc).slice(0, 3)
    .map((x, i, arr) => ({ id: x.c.id, name: x.c.name, fix: x.c.fix, why: x.why,
      level: i === 0 && x.sc >= 6 ? 'Most likely' : x.sc >= 5 ? 'Likely' : 'Possible' }));
}

window.Rules = { checkStock, waterAlerts, cycleInfo, dueTasks, diagnose, isCycled, ageDays, SYMPTOMS, WHEN };
})();
