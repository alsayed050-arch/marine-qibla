const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const engineContext = { window: {} };
vm.runInNewContext(fs.readFileSync('vendor/suncalc-solar.js', 'utf8'), engineContext, { timeout: 5000 });
const sun = engineContext.window.MarineSunCalc;
assert.ok(sun, 'SunCalc global must load');
assert.equal(sun.version, '2.1.4');
assert.equal(typeof sun.getTimes, 'function');
assert.equal(typeof sun.setTime, 'function');

const html = fs.readFileSync('index.html', 'utf8');
assert.match(html, /<script src="\.\/vendor\/suncalc-solar\.js"><\/script>/);
assert.match(html, /function solarData\(/);
assert.match(html, /mqAsrSet/);
const inline = html.match(/<script>\s*([\s\S]*?)<\/script>/);
assert.ok(inline, 'inline app script must exist');
fs.writeFileSync('/tmp/marine-qibla-inline.js', inline[1]);
const sw = fs.readFileSync('sw.js', 'utf8');
assert.match(sw, /\.\/vendor\/suncalc-solar\.js/);
assert.match(sw, /mqval001-suncalc-candidate-v1/);
assert.ok(fs.existsSync('vendor/SUNCALC-LICENSE.txt'));

const csv = fs.readFileSync('Prayer_Event_Candidate_Results.csv', 'utf8').trim().split(/\r?\n/);
const header = csv.shift().split(',');
const col = Object.fromEntries(header.map((name, i) => [name, i]));
const cases = new Map();
for (const line of csv) {
  const cells = line.split(',');
  const key = [cells[col.location], cells[col.date]].join('|');
  if (!cases.has(key)) cases.set(key, {
    location: cells[col.location],
    date: cells[col.date],
    offset: Number(cells[col.utc_offset_hours])
  });
}
assert.equal(cases.size, 150, 'expected the full 150 location/date cases');

const sites = {
  'Kuala Lumpur': [3.141, 101.687],
  'Cairo': [30.044, 31.236],
  'Sydney': [-33.8688, 151.2093],
  'Tromso': [69.6492, 18.9553],
  'Maritime_NE_dateline': [10, 179.5],
  'Maritime_SE_dateline': [-25, -179.5]
};
const methods = {
  Egypt: { fajr: 19.5, isha: 17.5 },
  MWL: { fajr: 18, isha: 17 },
  UmmAlQura: { fajr: 18.5, isha: 0 },
  Karachi: { fajr: 18, isha: 18 },
  JAKIM: { fajr: 18, isha: 18 }
};
const stats = { cases: 0, methodRuns: 0, eventValues: 0, nullEvents: 0, nextDayIsha: 0, failures: [] };\nconst integratedRows = [];
const appFunction = html.match(/function solarData\(date,lat,lon,offset\)\{[\s\S]*?\n\}\nfunction clockText/);
assert.ok(appFunction, 'actual app solarData function must be extractable');
const appContext = {
  window: {},
  prayerMethods: {
    egypt: { fajr: 19.5, isha: 17.5 },
    mwl: { fajr: 18, isha: 17 },
    umm: { fajr: 18.5, isha: 0 },
    karachi: { fajr: 18, isha: 18 },
    jakim: { fajr: 18, isha: 18 }
  },
  selectedMethod: 'egypt',
  $: id => id === 'prayerMethod'
    ? { value: appContext.selectedMethod }
    : { checked: false }
};
vm.createContext(appContext);
vm.runInContext(fs.readFileSync('vendor/suncalc-solar.js', 'utf8'), appContext, { timeout: 5000 });
assert.ok(appContext.window.MarineSunCalc, 'SunCalc must load in the same realm as app solarData');
vm.runInContext(appFunction[0].replace(/\nfunction clockText$/, '') + '\nthis.solarData = solarData;', appContext, { timeout: 5000 });
for (const c of cases.values()) {
  const coords = sites[c.location];
  assert.ok(coords, 'known site: ' + c.location);
  const [lat, lon] = coords;
  const [y, m, d] = c.date.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  for (const methodName of Object.keys(methods)) {
    appContext.selectedMethod = methodName === 'UmmAlQura' ? 'umm' : methodName.toLowerCase();
    const events = appContext.solarData(date, lat, lon, c.offset);
    assert.ok(events, 'app solarData must return event object');
    for (const [event, value] of Object.entries(events)) {\n      integratedRows.push({ location:c.location, date:c.date, offset:c.offset, method:methodName, event, minutes:value===null?'':Number(value.toFixed(4)) });
      if (value === null) { stats.nullEvents++; continue; }
      if (!Number.isFinite(value) || value < 0 || (event === 'isha' ? value >= 1680 : value >= 1440)) {
        stats.failures.push({ location: c.location, date: c.date, offset: c.offset, method: methodName, event, value });
      } else {
        stats.eventValues++;
        if (event === 'isha' && value >= 1440) stats.nextDayIsha++;
      }
    }
    stats.methodRuns++;
  }
  stats.cases++;
}
assert.deepEqual(stats.failures, [], 'actual app solarData events must be valid for the requested civil day; next-day Isha is allowed');
const out=['location,date,utc_offset_hours,method,event,local_minutes',...integratedRows.map(r=>[r.location,r.date,r.offset,r.method,r.event,r.minutes].join(','))];\nfs.writeFileSync('Candidate_Integrated_SolarData.csv',out.join('\\n')+'\\n');\nconsole.log(JSON.stringify({...stats, integratedRows:integratedRows.length, output:'Candidate_Integrated_SolarData.csv'}, null, 2));
