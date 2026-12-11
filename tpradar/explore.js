'use strict';
// Draft front page: globe of monitored jurisdictions and treaties, a tabbed
// jurisdiction view and a filterable search dialog (Cmd/Ctrl+F).

(async () => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const LIB = './library.html';
  const ROOT = './';

  // Rough country centres for treaty lines and small-country markers (lon, lat).
  const ANCHORS = {AE:[54.3,24],AR:[-64,-34],AT:[14.5,47.5],AU:[134,-25],BE:[4.5,50.6],BR:[-51,-10],CA:[-100,56],CH:[8.2,46.8],CL:[-71,-33.5],CN:[104,35],CO:[-74,4],DE:[10.4,51.2],DK:[9.5,56],ES:[-3.7,40.2],FR:[2.4,46.6],GB:[-1.8,52.8],GR:[22.5,39.3],HK:[114.17,22.32],ID:[113,-2.5],IE:[-8,53.3],IL:[35,31.4],IT:[12.5,42.8],JP:[138,36.5],KE:[37.9,.2],KR:[127.8,36.4],LU:[6.13,49.8],MX:[-102,23.6],MY:[102,4.2],NL:[5.3,52.2],NZ:[172,-41.5],PL:[19.4,52],PT:[-8.2,39.6],SA:[45,24],SE:[16,62],SG:[103.82,1.35],TH:[101,15],TR:[35,39],TW:[121,23.7],UA:[31.2,49],US:[-98,39.5],VN:[106,16],XK:[20.9,42.6],ZA:[24.7,-29],FJ:[178,-17.8],IM:[-4.5,54.2],IN:[79,22],JE:[-2.1,49.2],KI:[173,1.4],LK:[80.7,7.6],PG:[145,-6.5],PH:[122,12.5],RU:[90,60],VG:[-64.6,18.4],AM:[45,40.2],BB:[-59.55,13.17],BD:[90.3,23.8],BH:[50.55,26.07],BN:[114.7,4.5],BY:[28,53.7],EE:[25.5,58.7],GE:[43.4,42.2],GG:[-2.58,49.45],JO:[36.8,31.2],KG:[74.6,41.3],KH:[105,12.6],KW:[47.6,29.3],LI:[9.55,47.16],LV:[24.9,56.9],MO:[113.55,22.16],MT:[14.4,35.9],MU:[57.55,-20.3],MV:[73.5,3.2],PK:[69.4,30],QA:[51.2,25.3],RS:[21,44],RW:[29.9,-2],CR:[-84,10],EC:[-78.5,-1.5],IS:[-19,65],JM:[-77.3,18.1],LT:[24,55.3],PA:[-80,8.7],GT:[-90.3,15.7],CZ:[15.4,49.8],FI:[26,64],HU:[19.4,47.2],NO:[9,61.5],PE:[-75,-10],RO:[25,46],SK:[19.5,48.7],HR:[16,45.4],UY:[-56,-33],WS:[-172.1,-13.8],BG:[25.3,42.7],BW:[24,-22.3],CD:[23.6,-2.9],CM:[12.7,5.7],CY:[33.2,35],ET:[39.6,8.6],GH:[-1.2,7.9],LS:[28.3,-29.6],MZ:[35.5,-18],NG:[8,9.5],OM:[56,21],SC:[55.45,-4.65],SZ:[31.5,-26.5],TZ:[35,-6.3],ZW:[29.8,-19],TJ:[71,38.8],SD:[30,15.5],IR:[53.7,32.4],SI:[14.9,46.1],SY:[38.5,35],MA:[-6.5,31.8],LB:[35.9,33.9],BA:[17.8,44.1],YE:[47.6,15.6],SO:[45.9,5.2],TD:[18.7,15.4],CI:[-5.5,7.5],IQ:[43.7,33.2],SL:[-11.8,8.5],SN:[-14.5,14.5],GM:[-15.4,13.4],VE:[-66,7],AL:[20,41],AZ:[47.5,40.3],BO:[-64.7,-16.7],DZ:[2.6,28],EG:[30,26.8],KZ:[67,48],LR:[-9.4,6.4],MD:[28.5,47.2],ME:[19.3,42.8],MK:[21.7,41.6],MN:[103.8,46.9],NA:[18.5,-22],TM:[59.5,39],TN:[9.6,34],TT:[-61.2,10.5],UZ:[64.5,41.8],ZM:[27.8,-13.5]};
  // ISO 3166 numeric codes used by the world atlas, for the jurisdictions we know.
  const NUMERIC = {AD:20,AE:784,AL:8,AM:51,AO:24,AR:32,AT:40,AU:36,AZ:31,BA:70,BB:52,BD:50,BE:56,BG:100,BH:48,BJ:204,BR:76,BY:112,CA:124,CH:756,CL:152,CN:156,CO:170,CR:188,CV:132,CY:196,CZ:203,DE:276,DK:208,DO:214,DZ:12,EE:233,EG:818,ES:724,ET:231,FI:246,FR:250,GB:826,GE:268,GH:288,GR:300,GT:320,HK:344,HN:340,HR:191,HU:348,ID:360,IE:372,IL:376,IN:356,IQ:368,IS:352,IT:380,JM:388,JO:400,JP:392,KE:404,KG:417,KR:410,KW:414,KZ:398,LI:438,LK:144,LR:430,LT:440,LU:442,LV:428,MA:504,MD:498,ME:499,MK:807,MT:470,MV:462,MW:454,MX:484,MY:458,NG:566,NL:528,NO:578,NZ:554,OM:512,PA:591,PE:604,PG:598,PH:608,PK:586,PL:616,PT:620,PY:600,QA:634,RO:642,RS:688,RU:643,SA:682,SC:690,SE:752,SG:702,SI:705,SK:703,SN:686,SR:740,TH:764,TN:788,TR:792,TW:158,UA:804,UG:800,US:840,UY:858,UZ:860,VE:862,VN:704,ZA:710,ZM:894,ZW:716,CG:178,CI:384,EC:218,GA:266,LB:422,LY:434,MN:496,MU:480,MZ:508,SM:674,SY:760,TJ:762,TT:780,TZ:834,BW:72,MC:492,RW:646,FJ:242,IM:833,JE:832,KI:296,VG:92,BN:96,GG:831,KH:116,MO:446,TM:795,WS:882,LA:418,MM:104,CD:180,CM:120,LS:426,SZ:748,SD:729,IR:364,YE:887,SO:706,TD:148,SL:694,GM:270,BO:68,NA:516};
  const ORGS = {
    OECD: {name: 'OECD', blurb: 'Transfer Pricing Guidelines, BEPS and Pillar One/Two guidance'},
    UN: {name: 'United Nations', blurb: 'UN Practical Manual on Transfer Pricing and Tax Committee guidance'},
    EU: {name: 'European Union', blurb: 'Arbitration Convention, Dispute Resolution Directive, CbC reporting and EU Joint Transfer Pricing Forum guidance'},
  };
  const STATUS = {in_force: 'In force', signed_not_in_force: 'Signed, not in force', terminated: 'Terminated', superseded: 'Superseded', suspended: 'Suspended', historical_status_unverified: 'Historical'};

  const regionNames = new Intl.DisplayNames(['en'], {type: 'region'});
  const nameOf = code => ORGS[code]?.name || ({XK: 'Kosovo', HK: 'Hong Kong', MO: 'Macao', TW: 'Taiwan'})[code] || regionNames.of(code) || code;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $('search-kbd').textContent = isMac ? '⌘K' : 'Ctrl K';
  $('open-search').title = 'Search (' + (isMac ? '⌘K' : 'Ctrl+K') + ' or /)';

  const [index, network, world] = await Promise.all([
    fetch(ROOT + 'data/index.json').then(r => r.json()),
    Promise.resolve(JSON.parse(document.getElementById('tp-network').textContent)),
    fetch(ROOT + 'vendor/world-atlas-2.0.2-countries-50m.json').then(r => r.json()),
  ]);

  // ---------- Data ----------
  const docs = index.documents;
  const subjects = new Map(index.subjects.map(s => [s.id, s.label]));
  const docsBy = new Map();
  for (const d of docs) {
    if (!docsBy.has(d.country)) docsBy.set(d.country, []);
    docsBy.get(d.country).push(d);
  }
  const monitored = new Set([...docsBy.keys()].filter(c => !ORGS[c]));
  const profiles = network.profiles;
  const pairsOf = new Map();
  for (const p of network.pairs) {
    for (const c of [p.a, p.b]) {
      if (!pairsOf.has(c)) pairsOf.set(c, []);
      pairsOf.get(c).push(p);
    }
  }
  const pairState = p => {
    const st = new Set(p.treaties.map(t => t.status));
    if (st.has('in_force')) return 'force';
    if (st.has('signed_not_in_force')) return 'signed';
    return 'historical';
  };
  const docDate = d => d.published || d.dated || d.effective || d.revisionPublished || d.appliesFrom || '';
  const docYear = d => { const y = parseInt(docDate(d).slice(0, 4), 10); return Number.isFinite(y) ? y : null; };

  const stats = [
    ['Jurisdictions monitored', monitored.size],
    ['Documents', docs.length.toLocaleString('en')],
    ['Treaty pairs', network.pairs.length],
    ['OECD TP profiles', Object.keys(profiles).length],
  ];
  for (const [label, value] of stats) {
    const div = el('div');
    div.append(el('dt', null, label), el('dd', null, value));
    $('stats').append(div);
  }

  // ---------- Countries on the globe ----------
  const numToCode = new Map(Object.entries(NUMERIC).map(([c, n]) => [String(n).padStart(3, '0'), c]));
  const features = topojson.feature(world, world.objects.countries).features;
  for (const f of features) {
    f.code = numToCode.get(String(f.id)) || (f.properties.name === 'Kosovo' ? 'XK' : null);
    f.kind = f.code && monitored.has(f.code) ? 'monitored' : f.code && profiles[f.code] ? 'profile' : 'other';
    f.bounds = d3.geoBounds(f);
    f.small = d3.geoArea(f) < 2e-4;
  }
  const byCode = new Map(features.filter(f => f.code).map(f => [f.code, f]));
  const selectable = code => monitored.has(code) || !!profiles[code] || !!ORGS[code];
  const anchor = code => ANCHORS[code] || (byCode.get(code) ? d3.geoCentroid(byCode.get(code)) : null);
  const markers = [...new Set([...monitored, ...Object.keys(profiles)])]
    .filter(c => !byCode.has(c) || byCode.get(c).small)
    .map(c => ({code: c, at: anchor(c)})).filter(m => m.at);

  // Country picker (keyboard and small screens)
  const pickable = [...new Set([...monitored, ...Object.keys(profiles)])]
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'en'));
  for (const c of pickable) {
    $('country-select').add(new Option(nameOf(c) + (monitored.has(c) ? '' : ' (OECD profile only)'), c));
  }
  $('country-select').addEventListener('change', e => e.target.value && select(e.target.value, {scroll: true}));

  // Organisations
  for (const [code, org] of Object.entries(ORGS)) {
    const b = el('button', 'org');
    b.type = 'button';
    b.dataset.code = code;
    b.setAttribute('aria-pressed', 'false');
    b.append(el('strong', null, org.name), el('span', null, `${(docsBy.get(code) || []).length} documents · ${org.blurb}`));
    b.addEventListener('click', () => select(code, {scroll: true}));
    $('org-list').append(b);
  }

  // ---------- Globe ----------
  const canvas = $('globe');
  const ctx = canvas.getContext('2d');
  const projection = d3.geoOrthographic().clipAngle(90).precision(0.4);
  const path = d3.geoPath(projection, ctx);
  const graticule = d3.geoGraticule10();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, baseScale = 1, zoom = 1, hovered = null, selected = null, spinning = !reduceMotion.matches;
  let lastInteraction = -Infinity;
  function pauseSpin() { spinning = false; lastInteraction = performance.now(); }
  let rotation = [-10, -25, 0];
  const showHistorical = () => $('show-historical').checked;
  const showLines = () => $('show-lines').checked;
  $('show-historical').addEventListener('change', draw);
  // Treaty lines are on by default; the choice is remembered on this device.
  try { if (localStorage.getItem('tpradar.treatyLines') === 'off') $('show-lines').checked = false; } catch {}
  const syncLines = () => { $('historical-toggle').classList.toggle('off', !showLines()); $('show-historical').disabled = !showLines(); };
  syncLines();
  $('show-lines').addEventListener('change', () => {
    try { localStorage.setItem('tpradar.treatyLines', showLines() ? 'on' : 'off'); } catch {}
    syncLines(); draw();
  });

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = r.width;
    canvas.width = r.width * dpr;
    canvas.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseScale = r.width / 2 - 8;
    draw();
  }

  function draw() {
    if (!width) return;
    projection.translate([width / 2, width / 2]).scale(baseScale * zoom).rotate(rotation);
    ctx.clearRect(0, 0, width, width);
    // ocean
    ctx.beginPath(); path({type: 'Sphere'});
    const g = ctx.createRadialGradient(width * .42, width * .38, 0, width / 2, width / 2, baseScale * zoom);
    g.addColorStop(0, '#1f5559'); g.addColorStop(1, '#0c2a2d');
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); path(graticule); ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = .6; ctx.stroke();
    // land
    const fills = {monitored: '#7fd3b8', profile: '#3f7d77', other: '#24504f'};
    for (const f of features) {
      ctx.beginPath(); path(f);
      let fill = fills[f.kind];
      if (selected && f.code === selected) fill = '#ffffff';
      else if (hovered && f.code === hovered && selectable(f.code)) fill = f.kind === 'monitored' ? '#b4ecd9' : '#5fa69d';
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = '#0f3033'; ctx.lineWidth = .5; ctx.stroke();
    }
    // treaty lines
    const focus = selected && !ORGS[selected] ? selected : hovered && selectable(hovered) ? hovered : null;
    for (const p of showLines() ? network.pairs : []) {
      const state = pairState(p);
      if (state === 'historical' && !showHistorical()) continue;
      const a = anchor(p.a), b = anchor(p.b);
      if (!a || !b) continue;
      const involved = focus && (p.a === focus || p.b === focus);
      const mli = p.treaties.some(t => t.mli);
      ctx.beginPath(); path({type: 'LineString', coordinates: [a, b]});
      ctx.setLineDash(state === 'signed' ? [3, 3] : state === 'historical' ? [1, 2.5] : []);
      const color = mli ? '#ff8f70' : state === 'force' ? '#f3c969' : '#e8e3d3';
      ctx.globalAlpha = focus ? (involved ? .9 : .06) : .42;
      ctx.strokeStyle = color; ctx.lineWidth = involved ? 1.1 : .6;
      ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    // small-country markers
    for (const m of markers) {
      if (!visible(m.at)) continue;
      const [x, y] = projection(m.at);
      ctx.beginPath(); ctx.arc(x, y, m.code === selected ? 5.5 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = m.code === selected ? '#fff' : monitored.has(m.code) ? '#7fd3b8' : '#3f7d77';
      ctx.fill(); ctx.strokeStyle = '#0f3033'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // rim
    ctx.beginPath(); path({type: 'Sphere'}); ctx.strokeStyle = '#7fd3b855'; ctx.lineWidth = 1.2; ctx.stroke();
    drawFestive();
  }

  const visible = ll => d3.geoDistance(ll, [-rotation[0], -rotation[1]]) < Math.PI / 2 - .02;

  function hit(x, y) {
    // A marker wins only when the pointer is right on it; otherwise the country underneath.
    let near = null, best = 6;
    for (const m of markers) {
      if (!visible(m.at)) continue;
      const [mx, my] = projection(m.at);
      const dist = Math.hypot(mx - x, my - y);
      if (dist < best) { best = dist; near = m.code; }
    }
    if (near) return near;
    const ll = projection.invert([x, y]);
    if (!ll || !visible(ll)) return null;
    for (const f of features) {
      if (!f.code) continue;
      const [[w, s], [e, n]] = f.bounds;
      const inLon = w <= e ? ll[0] >= w && ll[0] <= e : ll[0] >= w || ll[0] <= e;
      if (!inLon || ll[1] < s || ll[1] > n) continue;
      if (d3.geoContains(f, ll)) return f.code;
    }
    return null;
  }

  function tooltip(code, x, y) {
    const tip = $('tooltip');
    if (!code) { tip.hidden = true; return; }
    const n = (docsBy.get(code) || []).length;
    const t = (pairsOf.get(code) || []).length;
    tip.replaceChildren(el('strong', null, nameOf(code)));
    const line = monitored.has(code)
      ? `${n.toLocaleString('en')} documents · ${t} treaty partner${t === 1 ? '' : 's'}${profiles[code] ? ' · OECD profile' : ''}`
      : profiles[code] ? 'OECD transfer pricing profile only (not yet monitored)' : 'Not covered yet';
    tip.append(document.createTextNode(line));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.hidden = false;
  }

  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    pauseSpin();
    drag = {x: e.clientX, y: e.clientY, r: [...rotation], moved: false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 4) { drag.moved = true; canvas.classList.add('dragging'); }
      if (drag.moved) {
        const k = 180 / (Math.PI * baseScale * zoom);
        rotation = [drag.r[0] + dx * k, Math.max(-75, Math.min(75, drag.r[1] - dy * k)), 0];
        $('tooltip').hidden = true;
        draw();
        return;
      }
    }
    const code = hit(x, y);
    canvas.style.cursor = code && selectable(code) ? 'pointer' : '';
    if (code !== hovered) { hovered = code; draw(); }
    tooltip(code, x, y);
  });
  canvas.addEventListener('pointerup', e => {
    canvas.classList.remove('dragging');
    if (drag && !drag.moved) {
      const r = canvas.getBoundingClientRect();
      const code = hit(e.clientX - r.left, e.clientY - r.top);
      if (code && selectable(code)) select(code, {scroll: true});
    }
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('dragging'); });
  canvas.addEventListener('pointerleave', () => { hovered = null; $('tooltip').hidden = true; draw(); });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    pauseSpin();
    zoom = Math.max(.85, Math.min(5, zoom * Math.exp(-e.deltaY * .0015)));
    draw();
  }, {passive: false});

  let turnTimer = null;
  function turnTo(code) {
    const at = anchor(code);
    if (!at) return;
    const from = [...rotation], to = [-at[0], Math.max(-60, Math.min(60, -at[1])), 0];
    const interp = d3.interpolate(from, to);
    const z0 = zoom, z1 = Math.max(zoom, 1.15);
    turnTimer?.stop();
    turnTimer = d3.timer(elapsed => {
      const t = d3.easeCubicInOut(Math.min(1, elapsed / 900));
      rotation = interp(t); zoom = z0 + (z1 - z0) * t; draw();
      if (t === 1) turnTimer.stop();
    });
  }

  new ResizeObserver(resize).observe(canvas);
  // Slow auto-rotation. Any interaction pauses it; it resumes after a few quiet seconds.
  // Paused while dragging, while turning to a country and while pointing at a country.
  let lastTick = null;
  d3.timer(now => {
    const t = performance.now();
    const dt = lastTick == null ? 0 : Math.min(t - lastTick, 100);
    lastTick = t;
    if (!spinning && !drag && t - lastInteraction > 3500 && !reduceMotion.matches) spinning = true;
    if (spinning && !drag && !hovered && !document.hidden) { rotation[0] += dt * .006; draw(); }
  });

  // ---------- Seasonal touches ----------
  // Santa crosses the globe on 24 December, from 6:00 in New Zealand (17:00 UTC on 23 December)
  // until midnight in Hawaii (10:00 UTC on 25 December). Fireworks play once per browser on
  // 31 December and 1 January (visitor's local date). Preview any day with ?festive=santa or
  // ?festive=fireworks. Neither runs for visitors who ask for reduced motion.
  const festiveParam = new URLSearchParams(location.search).get('festive');
  const nowDate = new Date();
  const santaYear = nowDate.getUTCMonth() === 0 ? nowDate.getUTCFullYear() - 1 : nowDate.getUTCFullYear();
  const santaOn = festiveParam === 'santa' || (!festiveParam &&
    nowDate >= Date.UTC(santaYear, 11, 23, 17) && nowDate < Date.UTC(santaYear, 11, 25, 10));
  const localDay = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
  const newYear = (nowDate.getMonth() === 11 && nowDate.getDate() === 31) || (nowDate.getMonth() === 0 && nowDate.getDate() === 1);
  let fireworksOn = festiveParam === 'fireworks';
  if (!festiveParam && newYear) {
    try {
      const key = 'tpradar.fireworks.' + localDay;
      if (!localStorage.getItem(key)) { fireworksOn = true; localStorage.setItem(key, '1'); }
    } catch { fireworksOn = true; }
  }
  if (reduceMotion.matches) { fireworksOn = false; }
  const santaMoves = santaOn && !reduceMotion.matches;
  if (santaOn) document.querySelector('.globe-hint').textContent = 'Santa is crossing the globe tonight · drag to turn · click a country';
  if (fireworksOn || (newYear && !festiveParam) || festiveParam === 'fireworks') {
    document.querySelector('.globe-hint').textContent = 'Happy New Year from TP Radar · drag to turn · click a country';
  }

  let festiveOffset = 0;
  const festiveNow = () => performance.now() + festiveOffset;
  const SANTA_PERIOD = 16000; // ms for one pass across the visible side of the globe
  let festiveStart = performance.now();

  function lonLatAhead(phase) {
    // Path relative to the view: enter at the eastern horizon, cross, leave at the western one.
    const centre = [-rotation[0], -rotation[1]];
    const sweep = 105 - phase * 210;
    const lat = Math.max(-60, Math.min(70, centre[1] + 20 + 6 * Math.sin(phase * Math.PI * 2)));
    return [centre[0] + sweep, lat];
  }

  function drawReindeer(x, y, s, lead) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#9a6a3f'; ctx.strokeStyle = '#6e4626'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.2, 0, 0, 2 * Math.PI); ctx.fill();          // body
    ctx.beginPath(); ctx.moveTo(-5, 2); ctx.lineTo(-8, 7); ctx.moveTo(-3, 2); ctx.lineTo(-2, 7);
    ctx.moveTo(4, 2); ctx.lineTo(6, 7); ctx.moveTo(5.5, 2); ctx.lineTo(9, 6); ctx.stroke(); // legs mid-leap
    ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(-9, -5); ctx.lineWidth = 2.2; ctx.strokeStyle = '#9a6a3f'; ctx.stroke(); // neck
    ctx.beginPath(); ctx.ellipse(-10.2, -6, 2.6, 1.8, -.3, 0, 2 * Math.PI); ctx.fill(); // head
    ctx.strokeStyle = '#e8d8b8'; ctx.lineWidth = .9; ctx.beginPath();                // antlers
    ctx.moveTo(-9.5, -7.5); ctx.lineTo(-8, -11); ctx.lineTo(-6.5, -12); ctx.moveTo(-8, -11); ctx.lineTo(-9.5, -12.5);
    ctx.moveTo(-10.5, -7.5); ctx.lineTo(-11, -11); ctx.stroke();
    ctx.beginPath(); ctx.arc(-12.6, -5.6, lead ? 1.3 : .8, 0, 2 * Math.PI);
    ctx.fillStyle = lead ? '#ff3b30' : '#3a2617'; ctx.fill();
    if (lead) { ctx.beginPath(); ctx.arc(-12.6, -5.6, 3, 0, 2 * Math.PI); ctx.fillStyle = '#ff3b3033'; ctx.fill(); }
    ctx.restore();
  }

  function drawSleigh(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c8282e'; ctx.beginPath();                                       // sleigh body
    ctx.moveTo(-9, -4); ctx.lineTo(8, -4); ctx.quadraticCurveTo(12, -4, 12, -9); ctx.lineTo(14, -9);
    ctx.quadraticCurveTo(14, 3, 4, 3); ctx.lineTo(-7, 3); ctx.quadraticCurveTo(-10, 3, -9, -4); ctx.fill();
    ctx.strokeStyle = '#f3c969'; ctx.lineWidth = 1.2; ctx.beginPath();                // runner
    ctx.moveTo(-12, 6.5); ctx.quadraticCurveTo(-13, 4, -10.5, 4.2); ctx.moveTo(-12, 6.5); ctx.lineTo(10, 6.5);
    ctx.quadraticCurveTo(15, 6.5, 15, 2); ctx.moveTo(-6, 3); ctx.lineTo(-6, 6.5); ctx.moveTo(7, 3); ctx.lineTo(7, 6.5); ctx.stroke();
    ctx.fillStyle = '#7a5a2a'; ctx.beginPath(); ctx.ellipse(7.5, -8, 4, 4.5, 0, 0, 2 * Math.PI); ctx.fill(); // sack
    ctx.fillStyle = '#d7262d'; ctx.beginPath(); ctx.ellipse(-2.5, -7, 3.6, 4.2, 0, 0, 2 * Math.PI); ctx.fill(); // Santa's coat
    ctx.fillStyle = '#f2d2b6'; ctx.beginPath(); ctx.arc(-3, -12.6, 2.3, 0, 2 * Math.PI); ctx.fill(); // face
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-3.6, -10.8, 2.4, 2, 0, 0, Math.PI); ctx.fill(); // beard
    ctx.fillStyle = '#d7262d'; ctx.beginPath(); ctx.moveTo(-5.4, -13.6); ctx.lineTo(-0.6, -13.6); ctx.lineTo(1.8, -17.5); ctx.fill(); // hat
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(2, -17.6, 1, 0, 2 * Math.PI); ctx.fill();
    ctx.fillRect(-5.6, -14.4, 5.2, 1.2);
    ctx.restore();
  }

  let lastPass = -1;
  function drawSanta(t) {
    const phase = ((t - festiveStart) % SANTA_PERIOD) / SANTA_PERIOD;
    const pass = Math.floor((t - festiveStart) / SANTA_PERIOD);
    if (phase > .3 && pass !== lastPass) { lastPass = pass; if (pass % 2 === 0) hoHoHo(); }
    const here = lonLatAhead(phase), ahead = lonLatAhead(Math.min(1, phase + .004));
    if (!visible(here)) return;
    const [x, y] = projection(here), [ax, ay] = projection(ahead);
    const angle = Math.atan2(ay - y, ax - x) + Math.PI;   // drawn facing left (west)
    const s = Math.max(1.05, Math.min(2.3, width / 270)) * Math.sqrt(zoom);
    // sparkle trail
    for (let i = 1; i <= 14; i++) {
      const back = lonLatAhead(Math.max(0, phase - i * .006));
      if (!visible(back)) continue;
      const [bx, by] = projection(back);
      ctx.globalAlpha = (1 - i / 15) * .75;
      ctx.fillStyle = i % 3 ? '#f3c969' : '#ffffff';
      ctx.beginPath(); ctx.arc(bx + Math.sin(t / 90 + i) * 1.5, by + 4 * s + Math.cos(t / 110 + i) * 1.5, (1.6 - i * .07) * s, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Keep the team nearly level: follow the path's slope, at most 18 degrees.
    let tilt = angle > Math.PI / 2 && angle < 3 * Math.PI / 2 ? angle - Math.PI : angle;
    tilt = Math.max(-.32, Math.min(.32, Math.atan2(Math.sin(tilt), Math.cos(tilt))));
    ctx.save(); ctx.translate(x, y - 10 * s); ctx.rotate(tilt);
    if (Math.cos(angle) < 0) ctx.scale(-1, 1);              // fly the other way if the path turns
    const glow = ctx.createRadialGradient(-36 * s, -4 * s, 0, -36 * s, -4 * s, 58 * s);   // soft night-sky halo
    glow.addColorStop(0, 'rgba(8,24,27,.6)'); glow.addColorStop(1, 'rgba(8,24,27,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(-36 * s, -4 * s, 60 * s, 26 * s, 0, 0, 2 * Math.PI); ctx.fill();
    const bob = k => Math.sin(t / 140 + k) * 1.4 * s;
    ctx.strokeStyle = '#e8d8b8'; ctx.lineWidth = .7; ctx.beginPath();          // reins
    ctx.moveTo(-6 * s, -6 * s); ctx.lineTo(-62 * s, -4 * s + bob(3)); ctx.stroke();
    for (const [k, dx] of [[0, -20], [1, -38], [2, -56], [3, -74]]) drawReindeer(dx * s, -3 * s + bob(k), s, k === 3);
    drawSleigh(0, 0, s);
    ctx.restore();
  }

  // Fireworks: bursts over jurisdictions on the visible side, for about ten seconds.
  const bursts = [];
  const FIRE_COLOURS = ['#f3c969', '#ff8f70', '#7fd3b8', '#ffffff', '#ffd1e8', '#9fd7ff'];
  let fireworksUntil = fireworksOn ? festiveNow() + 11000 : 0;
  let nextBurst = 0;
  function spawnBurst(t) {
    const centre = [-rotation[0], -rotation[1]];
    const candidates = [...docsBy.keys()].map(anchor).filter(a => a && d3.geoDistance(a, centre) < 1.1);
    const at = candidates.length ? candidates[Math.floor(Math.random() * candidates.length)]
      : [centre[0] + (Math.random() - .5) * 80, centre[1] + (Math.random() - .5) * 60];
    const colour = FIRE_COLOURS[Math.floor(Math.random() * FIRE_COLOURS.length)];
    const count = 44 + Math.floor(Math.random() * 24);
    const speed = (.06 + Math.random() * .05) * Math.max(.8, width / 420);
    bursts.push({at, born: t, colour, sparks: Array.from({length: count}, (_, i) => {
      const a = (i / count) * 2 * Math.PI + Math.random() * .2;
      return {vx: Math.cos(a) * speed * (.7 + Math.random() * .5), vy: Math.sin(a) * speed * (.7 + Math.random() * .5)};
    })});
  }
  function drawFireworks(t) {
    if (t < fireworksUntil - 1500 && t >= nextBurst) { spawnBurst(t); nextBurst = t + 140 + Math.random() * 300; }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i], age = t - b.born;
      if (age > 1800 || !visible(b.at)) { if (age > 1800) bursts.splice(i, 1); continue; }
      const [x, y] = projection(b.at);
      const rise = Math.min(1, age / 350);
      const cy = y - 28 * rise;
      if (age < 350) {                                       // rocket climbing
        ctx.globalAlpha = .9; ctx.fillStyle = '#fff3c4';
        ctx.beginPath(); ctx.arc(x, y - 28 * rise, 2, 0, 2 * Math.PI); ctx.fill();
        ctx.globalAlpha = .4; ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 28 * rise); ctx.stroke();
        continue;
      }
      if (!b.banged) { b.banged = true; bang((x / width) * 2 - 1); }
      const k = age - 350, fade = Math.max(0, 1 - k / 1450);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = b.colour;
      for (const sp of b.sparks) {
        const px = x + sp.vx * k, py = cy + sp.vy * k + .000014 * k * k;
        ctx.globalAlpha = fade;
        ctx.beginPath(); ctx.arc(px, py, 2.6 * fade + .6, 0, 2 * Math.PI); ctx.fill();
        ctx.globalAlpha = fade * .35;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - sp.vx * 90, py - sp.vy * 90); ctx.strokeStyle = b.colour; ctx.lineWidth = 1.2; ctx.stroke();
      }
      if (k < 160) { ctx.globalAlpha = 1 - k / 160; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, cy, 9, 0, 2 * Math.PI); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // Sound: browsers only allow it after the visitor clicks, so it sits behind a button on the globe.
  let audio = null, soundOn = false;
  try { soundOn = localStorage.getItem('tpradar.festiveSound') === 'on'; } catch {}
  function audioContext() {
    if (!audio) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); }
    if (audio?.state === 'suspended') audio.resume();
    return audio;
  }
  // Santa's voice is a recorded clip (supplied by Thomas).
  let santaClip = null;
  function hoHoHo() {
    if (!soundOn) return;
    if (!santaClip) { santaClip = new Audio('./assets/sounds/santa.mp3?v=3'); santaClip.preload = 'auto'; santaClip.volume = .85; }
    santaClip.currentTime = 0;
    santaClip.play().catch(chuckle);
  }
  function chuckle() {
    const ac = audioContext(); if (!ac) return;            // fallback: three deep chuckles
    for (let i = 0; i < 3; i++) {
      const t0 = ac.currentTime + i * .42, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(95, t0 + .3);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.18, t0 + .03); g.gain.exponentialRampToValueAtTime(.001, t0 + .34);
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      o.connect(f).connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + .36);
    }
  }
  let noise = null;
  function bang(pan) {
    if (!soundOn) return;
    const ac = audioContext(); if (!ac) return;
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const t0 = ac.currentTime, out = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    if (out.pan) out.pan.value = Math.max(-1, Math.min(1, pan));
    out.connect(ac.destination);
    // the boom
    const src = ac.createBufferSource(); src.buffer = noise;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t0); lp.frequency.exponentialRampToValueAtTime(300, t0 + .7);
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.55, t0 + .012); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.1);
    src.connect(lp).connect(g).connect(out); src.start(t0, Math.random()); src.stop(t0 + 1.2);
    const thump = ac.createOscillator(), tg = ac.createGain();
    thump.frequency.setValueAtTime(110, t0); thump.frequency.exponentialRampToValueAtTime(40, t0 + .35);
    tg.gain.setValueAtTime(.4, t0); tg.gain.exponentialRampToValueAtTime(.001, t0 + .4);
    thump.connect(tg).connect(out); thump.start(t0); thump.stop(t0 + .42);
    // crackle afterwards
    for (let i = 0; i < 14; i++) {
      const c0 = t0 + .25 + Math.random() * .9, c = ac.createBufferSource(), cg = ac.createGain(), hp = ac.createBiquadFilter();
      c.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 3000;
      cg.gain.setValueAtTime(.12 * Math.random() + .04, c0); cg.gain.exponentialRampToValueAtTime(.001, c0 + .03);
      c.connect(hp).connect(cg).connect(out); c.start(c0, Math.random()); c.stop(c0 + .04);
    }
  }
  if (santaMoves || fireworksOn) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'festive-sound';
    const label = () => {
      button.setAttribute('aria-pressed', String(soundOn));
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>' +
        (soundOn ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="m17 9 5 6m0-6-5 6"/>') +
        '</svg><span>' + (soundOn ? 'Sound on' : 'Sound off') + '</span>';
    };
    label();
    button.addEventListener('click', () => {
      soundOn = !soundOn;
      try { localStorage.setItem('tpradar.festiveSound', soundOn ? 'on' : 'off'); } catch {}
      label();
      if (soundOn) { audioContext(); if (santaMoves) hoHoHo(); else bang(0); }
      else santaClip?.pause();
    });
    document.querySelector('.globe-wrap').append(button);
    // A remembered "on" still needs one click somewhere before the browser lets sound play.
    if (soundOn) document.addEventListener('pointerdown', () => audioContext(), {once: true});
  }

  // Preview helper (only with ?festive=…): step the animation by hand, e.g. tpFestiveStep(2000).
  if (festiveParam) window.tpFestiveStep = ms => { for (let i = 0; i < ms; i += 40) { festiveOffset += 40; draw(); } };
  function drawFestive() {
    const t = festiveNow();
    if (santaMoves) drawSanta(t);
    if (fireworksOn && (t < fireworksUntil || bursts.length)) drawFireworks(t);
  }
  if (santaMoves || fireworksOn) {
    const festiveTimer = d3.timer(() => {
      if (document.hidden) return;
      draw();
      if (!santaMoves && festiveNow() > fireworksUntil && !bursts.length) festiveTimer.stop();
    });
  }

  // ---------- Detail view ----------
  const tabs = ['law', 'authority', 'tp', 'deadlines'];
  let currentTab = 'law';

  function setTab(name, {push = true} = {}) {
    currentTab = name;
    for (const t of tabs) {
      $('tab-' + t).setAttribute('aria-selected', String(t === name));
      $('tab-' + t).tabIndex = t === name ? 0 : -1;
      $('panel-' + t).hidden = t !== name;
    }
    if (name === 'deadlines') renderDeadlines(selected);
    if (name === 'authority') renderAuthority(selected);
    if (push) writeUrl();
  }
  for (const t of tabs) $('tab-' + t).addEventListener('click', () => setTab(t));
  document.querySelector('.tabs').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const shown = tabs.filter(t => !$('tab-' + t).hidden);
    const i = shown.indexOf(currentTab) + (e.key === 'ArrowRight' ? 1 : -1);
    const next = shown[(i + shown.length) % shown.length];
    setTab(next); $('tab-' + next).focus();
  });

  function select(code, {scroll = false, tab = null, push = true} = {}) {
    selected = code;
    pauseSpin();
    for (const b of document.querySelectorAll('.org')) b.setAttribute('aria-pressed', String(b.dataset.code === code));
    $('country-select').value = ORGS[code] ? '' : code;
    if (!ORGS[code]) turnTo(code); else draw();
    const isOrg = !!ORGS[code];
    const isMonitored = monitored.has(code);
    $('detail-kind').textContent = isOrg ? 'International organisation' : isMonitored ? 'Jurisdiction' : 'Jurisdiction · OECD profile only';
    $('detail-title').replaceChildren(...flagFor(code), nameOf(code));
    const n = (docsBy.get(code) || []).length, t = (pairsOf.get(code) || []).length;
    $('detail-sub').textContent = isOrg ? `${n} documents` : isMonitored
      ? `${n.toLocaleString('en')} documents · ${t} treaty partner${t === 1 ? '' : 's'} in TP Radar`
      : 'Not yet monitored: laws and guidance are not in TP Radar.';
    $('count-law').textContent = n ? `(${n.toLocaleString('en')})` : '';
    $('tab-tp').hidden = isOrg;
    $('tab-deadlines').hidden = isOrg || !isMonitored;
    $('tab-authority').hidden = isOrg || !isMonitored;
    $('panel-authority').replaceChildren();
    renderLaw(code);
    renderProfile(code);
    $('panel-deadlines').replaceChildren();
    $('detail').hidden = false;
    setTab(tab || (isMonitored || isOrg ? 'law' : 'tp'), {push: false});
    if (push) writeUrl();
    if (scroll) {
      $('detail').scrollIntoView({behavior: 'smooth', block: 'start'});
      $('detail-title').focus({preventScroll: true});
    }
  }

  $('close-detail').addEventListener('click', () => {
    selected = null; $('detail').hidden = true; $('country-select').value = '';
    for (const b of document.querySelectorAll('.org')) b.setAttribute('aria-pressed', 'false');
    writeUrl(); draw();
    document.querySelector('.atlas').scrollIntoView({behavior: 'smooth'});
  });

  function writeUrl() {
    const url = new URL(location.href);
    url.search = '';
    if (selected) { url.searchParams.set('c', selected); if (currentTab !== 'law') url.searchParams.set('tab', currentTab); }
    history.pushState(null, '', url);
  }
  function readUrl() {
    const p = new URLSearchParams(location.search);
    const c = p.get('c')?.toUpperCase();
    if (c && selectable(c)) select(c, {tab: tabs.includes(p.get('tab')) ? p.get('tab') : null, push: false});
    else { selected = null; $('detail').hidden = true; draw(); }
  }
  window.addEventListener('popstate', readUrl);

  function docItem(d) {
    const li = el('li');
    const a = el('a', null, d.title || d.citation);
    a.href = `${LIB}?doc=${encodeURIComponent(d.id)}`;
    li.append(a, el('span', 'date', docDate(d) || ''));
    const meta = [d.type, d.citation !== d.title ? d.citation : '', d.publisher].filter(Boolean).join(' · ');
    li.append(el('div', 'meta', meta));
    return li;
  }

  function renderLaw(code) {
    const panel = $('panel-law');
    panel.replaceChildren();
    const list = (docsBy.get(code) || []).filter(d => d.type !== 'Treaty');
    const pairs = pairsOf.get(code) || [];
    if (!list.length && !pairs.length) {
      panel.append(el('p', 'note', `TP Radar does not monitor ${nameOf(code)} yet. The Transfer pricing profile tab links to its OECD profile.`));
      return;
    }
    const tools = el('div', 'panel-tools');
    const filter = el('input');
    filter.type = 'search'; filter.placeholder = `Filter ${nameOf(code)} documents`;
    filter.setAttribute('aria-label', 'Filter documents');
    const all = el('a', null, 'Open in the library →');
    all.href = `${LIB}?country=${code}`;
    tools.append(filter, all);
    panel.append(tools);
    const body = el('div');
    panel.append(body);

    const groupOrder = ['Statute', 'Regulation', 'Guidance'];
    function paint() {
      const terms = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
      const match = d => terms.every(t => [d.title, d.citation, d.type, d.summary].join(' ').toLowerCase().includes(t));
      const groups = new Map();
      for (const d of list.filter(match)) {
        const g = d.type === 'Statute' || d.type === 'Regulation' ? d.type : d.group || d.type;
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(d);
      }
      const names = [...groups.keys()].sort((a, b) => ((groupOrder.indexOf(a) + 1) || 99) - ((groupOrder.indexOf(b) + 1) || 99) || a.localeCompare(b));
      body.replaceChildren();
      for (const g of names) {
        const items = groups.get(g).sort((a, b) => docDate(b).localeCompare(docDate(a)));
        const sec = el('section', 'group');
        const h = el('h3', null, g === 'Statute' ? 'Laws' : g === 'Regulation' ? 'Regulations' : g);
        h.append(el('span', 'count', `(${items.length})`));
        const ul = el('ul', 'doc-list');
        const limit = terms.length ? 25 : 6;
        items.slice(0, limit).forEach(d => ul.append(docItem(d)));
        sec.append(h, ul);
        if (items.length > limit) {
          const more = el('button', 'text-btn more', `Show all ${items.length}`);
          more.type = 'button';
          more.addEventListener('click', () => { items.slice(limit).forEach(d => ul.append(docItem(d))); more.remove(); });
          sec.append(more);
        }
        body.append(sec);
      }
      const shownPairs = pairs.filter(p => !terms.length || terms.every(t => (nameOf(p.a === code ? p.b : p.a) + ' ' + p.treaties.map(x => x.title).join(' ')).toLowerCase().includes(t)));
      if (shownPairs.length) {
        const sec = el('section', 'group');
        const h = el('h3', null, 'Tax treaties');
        h.append(el('span', 'count', `(${shownPairs.length} partner${shownPairs.length === 1 ? '' : 's'})`));
        const ul = el('ul', 'doc-list');
        for (const p of shownPairs.sort((a, b) => nameOf(a.a === code ? a.b : a.a).localeCompare(nameOf(b.a === code ? b.b : b.a)))) {
          for (const t of p.treaties) {
            const li = el('li');
            const label = t.title;
            const a = t.page ? el('a', null, label) : el('span', null, label);
            if (t.page) a.href = ROOT + t.page;
            const badges = el('span');
            badges.append(el('span', 'badge ' + t.status, STATUS[t.status] || t.status));
            if (t.mli) { badges.append(' '); badges.append(el('span', 'badge mli', 'MLI')); }
            li.append(a, badges, el('div', 'meta', `Partner: ${nameOf(p.a === code ? p.b : p.a)}${t.signed ? ' · signed ' + t.signed : ''}${t.inForce ? ' · in force ' + t.inForce : ''}`));
            ul.append(li);
          }
        }
        sec.append(h, ul);
        body.append(sec);
      }
      if (!body.children.length) body.append(el('p', 'note', 'No documents match this filter.'));
    }
    filter.addEventListener('input', paint);
    paint();
  }

  // Country flags (flag-icons, MIT licence); hidden if a flag is missing.
  function flagFor(code) {
    if (code === 'OECD') return [];
    const img = el('img', 'flag');
    img.src = ROOT + 'assets/flags/' + code.toLowerCase() + '.svg';
    img.alt = ''; img.width = 40; img.height = 30;
    img.addEventListener('error', () => img.remove());
    return [img];
  }

  // Tax authority organisation notes, loaded on first use.
  let authorities = null;
  async function renderAuthority(code) {
    const panel = $('panel-authority');
    if (panel.dataset.code === code && panel.childElementCount) return;
    panel.dataset.code = code;
    authorities ||= fetch(ROOT + 'data/authorities.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const note = (await authorities)[code];
    if (selected !== code) return;
    panel.replaceChildren();
    if (!note) { panel.append(el('p', 'empty', 'No tax authority note yet for this jurisdiction.')); appendDisputeStats(panel, code); return; }
    const link = (href, text) => { const a = el('a', null, text); a.href = href; a.rel = 'noopener'; a.target = '_blank'; return a; };
    const wrap = el('div', 'authority');
    wrap.append(el('p', 'authority-summary', note.summary));
    const dl = el('dl', 'authority-facts');
    const row = (label, ...content) => {
      dl.append(el('dt', null, label));
      const dd = el('dd'); dd.append(...content.filter(Boolean)); dl.append(dd);
    };
    const more = item => item?.url ? [' ', link(item.url, 'Official page →')] : [];
    const a = note.authority;
    row('Tax authority', a.url ? link(a.url, a.name) : a.name, a.local_name ? el('span', 'local', ' · ' + a.local_name) : null);
    row('Large business audits', note.large_business_audit.text, ...more(note.large_business_audit));
    row('Transfer pricing unit', note.tp_unit.text, ...more(note.tp_unit));
    row('Competent authority (MAP)', note.competent_authority.text, ...more(note.competent_authority));
    row('Advance pricing agreements', note.apa.available ? el('strong', null, note.apa.available[0].toUpperCase() + note.apa.available.slice(1) + '. ') : null, note.apa.text, ...more(note.apa));
    for (const item of note.other || []) row(item.label, item.text, ...more(item));
    wrap.append(dl);
    const sources = el('details', 'authority-sources');
    sources.append(el('summary', null, `Sources (${note.sources.length})`));
    const ul = el('ul');
    for (const url of note.sources) { const li = el('li'); li.append(link(url, url.replace(/^https?:\/\/(www\.)?/, ''))); ul.append(li); }
    sources.append(ul);
    wrap.append(sources);
    const when = new Date(note.researched + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
    wrap.append(el('p', 'authority-note', `Compiled from official sources (tax authority and ministry websites, OECD MAP and transfer pricing profiles) as of ${when}.` +
      (note.confidence === 'high' ? '' : ' Some points rest on secondary sources or could not be confirmed.') +
      ' Organisation, contacts and fees change: check the official pages before relying on this.'));
    panel.append(wrap);
    appendDisputeStats(panel, code);
  }

  // Latest OECD APA/MAP figures for the selected jurisdiction, with a link to the statistics page.
  let disputeStats = null;
  async function appendDisputeStats(panel, code) {
    disputeStats ||= fetch(ROOT + 'data/dispute-stats.json').then(r => r.ok ? r.json() : null).catch(() => null);
    const stats = await disputeStats;
    const j = stats?.jurisdictions?.[code];
    if (!j || selected !== code || panel.dataset.code !== code) return;
    const latest = obj => obj && stats.years.filter(y => obj[y]).at(-1);
    const n = v => v == null ? '–' : v.toLocaleString('en-GB');
    const lines = [];
    const all = j.map?.all, mapYear = latest(all);
    if (mapYear) {
      const [, started, closed, end, months] = all[mapYear];
      const tp = j.map?.tp?.[mapYear]?.[3];
      lines.push(`MAP ${mapYear}: ${n(started)} cases started, ${n(closed)} closed, ${n(end)} pending at year end` +
        (tp != null ? ` (${n(tp)} transfer pricing)` : '') + (months != null ? `; closed on average in ${n(months)} months.` : '.'));
    }
    const apaYear = latest(j.apa);
    if (apaYear) {
      const [, filed, concluded, end] = j.apa[apaYear];
      lines.push(`Bilateral and multilateral APAs ${apaYear}: ${n(filed)} requested, ${n(concluded)} concluded, ${n(end)} pending.`);
    }
    if (!lines.length) return;
    const box = el('div', 'authority-stats');
    box.append(el('h3', null, 'APA & MAP statistics'));
    for (const line of lines) box.append(el('p', null, line));
    const more = el('a', null, 'All years, outcomes and treaty partners →');
    more.href = ROOT + 'dispute-stats.html?c=' + code;
    const p = el('p', 'authority-note', 'Source: OECD MAP and APA statistics. ');
    p.append(more);
    box.append(p);
    panel.append(box);
  }

  function renderProfile(code) {
    const panel = $('panel-tp');
    panel.replaceChildren();
    const cards = el('div', 'cards');
    const prof = profiles[code];
    const c1 = el('article', 'card');
    c1.append(el('h3', null, 'OECD transfer pricing country profile'));
    if (prof) {
      c1.append(el('p', null, prof.period ? `Edition ${prof.period}, as submitted by ${nameOf(code)} to the OECD.` : `As submitted by ${nameOf(code)} to the OECD.`));
      const a = el('a', null, 'Open the official profile (PDF) →');
      a.href = prof.url; a.rel = 'noopener'; a.target = '_blank';
      const p = el('p');
      p.append(a);
      c1.append(p);
      c1.append(el('p', 'note', 'The profile is the country’s own statement to the OECD. TP Radar links to it rather than reproducing it.'));
    } else {
      c1.append(el('p', 'note', 'The OECD has not published a transfer pricing profile for this jurisdiction.'));
    }
    cards.append(c1);

    const counts = new Map();
    for (const d of docsBy.get(code) || []) for (const s of d.subjects || d.topics || []) counts.set(s, (counts.get(s) || 0) + 1);
    if (counts.size) {
      const c3 = el('article', 'card');
      c3.append(el('h3', null, 'Transfer pricing subjects in the library'));
      const chips = el('div', 'subject-chips');
      for (const [s, n] of [...counts].sort((a, b) => b[1] - a[1])) {
        const a = el('a', null, `${subjects.get(s) || s} · ${n}`);
        a.href = `${LIB}?country=${code}&topic=${encodeURIComponent(s)}`;
        chips.append(a);
      }
      c3.append(chips);
      cards.append(c3);
    }
    panel.append(cards);
  }

  function renderDeadlines(code) {
    const panel = $('panel-deadlines');
    if (!code || panel.dataset.code === code && panel.children.length) return;
    panel.dataset.code = code;
    panel.replaceChildren();
    // The checker's embedded mode (?embed=1) hides its own page frame and reports its height.
    const frame = el('iframe', 'deadline-frame');
    frame.title = `Documentation deadlines for ${nameOf(code)}`;
    frame.src = `${ROOT}deadlines.html?country=${encodeURIComponent(code)}&embed=1`;
    panel.append(frame);
    const full = el('p', 'note');
    const link = el('a', null, 'Open the deadline checker on its own page →');
    link.href = `${ROOT}deadlines.html?country=${encodeURIComponent(code)}`;
    full.append(link);
    panel.append(full);
  }
  window.addEventListener('message', e => {
    const frame = document.querySelector('.deadline-frame');
    if (e.origin !== location.origin || !frame || e.source !== frame.contentWindow) return;
    const h = Number(e.data?.tpradarEmbedHeight);
    if (h > 0) frame.style.height = Math.ceil(h) + 'px';
  });

  // ---------- Search dialog ----------
  const dlg = $('search');
  const sState = {countries: new Set()};
  const countryCodes = [...docsBy.keys()].sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'en'));
  for (const c of countryCodes) $('s-country-add').add(new Option(nameOf(c), c));
  for (const s of index.subjects) $('s-topic').add(new Option(s.label, s.id));
  for (const t of [...new Set(docs.map(d => d.type))].sort()) $('s-type').add(new Option(t, t));

  function paintChips() {
    const box = $('s-countries');
    box.replaceChildren();
    for (const c of sState.countries) {
      const chip = el('span', 'chip', nameOf(c));
      const x = el('button', null, '×');
      x.type = 'button'; x.setAttribute('aria-label', `Remove ${nameOf(c)}`);
      x.addEventListener('click', () => { sState.countries.delete(c); paintChips(); runSearch(); });
      chip.append(x);
      box.append(chip);
    }
  }
  $('s-country-add').addEventListener('change', e => {
    if (e.target.value) sState.countries.add(e.target.value);
    e.target.value = ''; paintChips(); runSearch();
  });
  $('s-ymode').addEventListener('change', () => {
    const m = $('s-ymode').value;
    $('s-y1').hidden = !m; $('s-y2').hidden = m !== 'between'; $('s-and').hidden = m !== 'between';
    runSearch();
  });
  for (const id of ['s-q', 's-topic', 's-type', 's-y1', 's-y2']) $(id).addEventListener('input', runSearch);
  $('s-reset').addEventListener('click', () => {
    sState.countries.clear(); paintChips();
    for (const id of ['s-q', 's-topic', 's-type', 's-ymode', 's-y1', 's-y2']) $(id).value = '';
    $('s-ymode').dispatchEvent(new Event('change'));
  });

  const terms = q => [...q.matchAll(/"([^"]+)"|(\S+)/g)].map(m => (m[1] || m[2]).toLowerCase());
  function mark(text, ts) {
    const frag = document.createDocumentFragment();
    if (!ts.length) { frag.append(text); return frag; }
    const re = new RegExp('(' + ts.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    text.split(re).forEach((part, i) => frag.append(i % 2 ? Object.assign(el('mark'), {textContent: part}) : part));
    return frag;
  }

  // Full-text word index per jurisdiction (original text and English translation), as in the library.
  const indexCache = new Map();
  const loadIndex = code => {
    const path = index.searchIndexes?.[code];
    if (!path) return Promise.resolve(null);
    if (!indexCache.has(code)) indexCache.set(code, fetch(ROOT + 'data/' + path).then(r => r.ok ? r.json() : null).catch(() => null)
      .then(ix => ix && {ix, slots: new Map(ix.documents.map((id, i) => [id, 2 * i]))}));
    return indexCache.get(code);
  };
  var searchRun = 0, searchTimer = null;
  function runSearch() { clearTimeout(searchTimer); searchTimer = setTimeout(doSearch, 180); }

  async function doSearch() {
    const run = ++searchRun;
    const raw = terms($('s-q').value);
    const ts = raw.map(t => searchIndex.fold(t));
    const topic = $('s-topic').value, type = $('s-type').value, mode = $('s-ymode').value;
    const y1 = parseInt($('s-y1').value, 10), y2 = parseInt($('s-y2').value, 10);
    let hits = docs.filter(d => {
      if (sState.countries.size && !sState.countries.has(d.country) && !(d.treatyParties || []).some(c => sState.countries.has(c))) return false;
      if (topic && !(d.subjects || d.topics || []).includes(topic)) return false;
      if (type && d.type !== type) return false;
      if (mode) {
        const y = docYear(d);
        if (y == null) return false;
        if (mode === 'after' && Number.isFinite(y1) && y < y1) return false;
        if (mode === 'before' && Number.isFinite(y1) && y > y1) return false;
        if (mode === 'between' && Number.isFinite(y1) && Number.isFinite(y2) && (y < Math.min(y1, y2) || y > Math.max(y1, y2))) return false;
      }
      return true;
    });
    let english = new Set();
    if (ts.length) {
      $('s-count').textContent = 'Searching the full text…';
      const codes = [...new Set(hits.map(d => d.country))];
      const loaded = new Map(await Promise.all(codes.map(async c => [c, await loadIndex(c)])));
      if (run !== searchRun) return;
      const lookups = new Map([...loaded].filter(([, v]) => v).map(([c, v]) => [c, {...v, sets: searchIndex.lookup(v.ix, ts)}]));
      hits = hits.filter(d => {
        const meta = searchIndex.fold([d.title, d.citation, d.summary, d.excerpt, d.publisher, d.type].join(' '));
        const L = lookups.get(d.country), slot = L?.slots.get(d.id);
        let viaEnglish = false;
        const ok = ts.every((t, i) => {
          if (meta.includes(t)) return true;
          if (slot == null) return false;
          if (L.sets[i].has(slot)) return true;
          if (L.sets[i].has(slot + 1)) { viaEnglish = true; return true; }
          return false;
        });
        if (ok && viaEnglish) english.add(d.id);
        return ok;
      });
    }
    hits.sort((a, b) => docDate(b).localeCompare(docDate(a)));
    const out = $('s-results');
    out.replaceChildren();
    for (const d of hits.slice(0, 100)) {
      const li = el('li');
      const a = el('a');
      a.href = `${LIB}?doc=${encodeURIComponent(d.id)}`;
      a.append(mark(d.title || d.citation, raw));
      const meta = el('div', 'meta');
      const bits = [nameOf(d.country), d.type, docDate(d)].filter(Boolean).join(' · ');
      meta.append(mark(bits + (english.has(d.id) ? ' · found in the English translation' : '') + (d.summary ? ' — ' + d.summary.slice(0, 180) + (d.summary.length > 180 ? '…' : '') : ''), raw));
      li.append(a, meta);
      out.append(li);
    }
    const filtered = ts.length || sState.countries.size || topic || type || mode;
    $('s-count').textContent = filtered
      ? `${hits.length.toLocaleString('en')} document${hits.length === 1 ? '' : 's'}${hits.length > 100 ? ' (showing the newest 100)' : ''}`
      : `All ${hits.length.toLocaleString('en')} documents, newest first (showing 100)`;
    const ft = new URL(LIB, location.href);
    if ($('s-q').value.trim()) ft.searchParams.set('q', $('s-q').value.trim());
    if (sState.countries.size === 1) ft.searchParams.set('country', [...sState.countries][0]);
    if (topic) ft.searchParams.set('topic', topic);
    $('s-fulltext').href = ft.href;
  }

  function openSearch() {
    if (dlg.open) return;
    if (!sState.countries.size && selected) { sState.countries.add(selected); paintChips(); }
    dlg.showModal();
    doSearch();
    $('s-q').focus(); $('s-q').select();
  }
  $('open-search').addEventListener('click', openSearch);
  // ⌘K / Ctrl+K anywhere, or "/" when not typing in a field. ⌘F stays the browser's own find.
  document.addEventListener('keydown', e => {
    const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
    const cmdK = (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
    const slash = e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
    if (!cmdK && !slash) return;
    e.preventDefault();
    if (dlg.open) { $('s-q').focus(); $('s-q').select(); } else openSearch();
  });

  readUrl();
})().catch(err => {
  console.error(err);
  const p = document.createElement('p');
  p.className = 'wrap state-note';
  p.textContent = 'TP Radar could not load its data. Please reload the page. (' + err.message + ')';
  document.getElementById('content').prepend(p);
});
