'use strict';

// APA & MAP statistics: OECD and EU figures by jurisdiction (data/dispute-stats.json, data/dispute-pairs.json).
(() => {
  const $ = id => document.getElementById(id);
  const yearSelect = $('ds-year'), catSelect = $('ds-cat'), countrySelect = $('ds-country'), filter = $('ds-filter');
  const view = $('ds-view'), title = $('ds-title'), summary = $('ds-summary');
  let data, pairs, codes;

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    for (const child of children) if (child != null) node.append(child);
    return node;
  };
  const svgEl = (tag, attrs = {}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };
  const fold = text => (window.searchIndex ? searchIndex.fold(text) : text.toLowerCase()).trim();
  const fmt = v => v == null ? '–' : Number.isInteger(v) ? v.toLocaleString('en-GB') : v.toLocaleString('en-GB', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const fmtM = v => v == null ? '–' : v.toLocaleString('en-GB', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const flag = code => {
    const img = el('img', {src: `./assets/flags/${code.toLowerCase()}.svg`, alt: '', width: 20, height: 15, loading: 'lazy'});
    img.addEventListener('error', () => img.remove());
    return img;
  };
  const source = (href, text) => href ? el('a', {href, textContent: text, rel: 'noopener'}) : el('span', {textContent: text});
  const CATS = {all: 'All MAP cases', tp: 'Transfer pricing cases', other: 'Other MAP cases'};
  const OUT_LABELS = {
    map_out_full_agreement: 'Agreement fully eliminating double taxation or fully resolving taxation not in accordance with the treaty',
    map_out_partial_agreement: 'Agreement partially eliminating double taxation',
    map_out_unilateral_relief: 'Unilateral relief granted',
    map_out_no_agreement: 'No agreement, including agreement to disagree',
    map_out_no_treaty_breach: 'No taxation contrary to the treaty',
    map_out_not_justified: 'Objection not justified',
    map_out_denied: 'Access to MAP denied',
    map_out_withdrawn: 'Withdrawn by the taxpayer',
    map_out_domestic_remedy: 'Resolved through domestic remedy',
    map_out_other: 'Any other outcome',
  };

  // ---- state in the address bar: ?c=DE&cat=tp or ?y=2025&cat=all
  function state() {
    const params = new URLSearchParams(location.search);
    const cat = CATS[params.get('cat')] ? params.get('cat') : 'all';
    const c = (params.get('c') || '').toUpperCase();
    if (data.jurisdictions[c]) return {country: c, cat};
    const y = data.years.includes(params.get('y')) ? params.get('y') : data.years.at(-1);
    return {year: y, cat};
  }
  function setState(next) {
    const params = new URLSearchParams();
    if (next.country) params.set('c', next.country); else params.set('y', next.year);
    if (next.cat !== 'all') params.set('cat', next.cat);
    if (!next.country) trendParams(params);
    history.replaceState(null, '', location.pathname + '?' + params);
    render();
  }
  const current = () => ({year: yearSelect.value, cat: catSelect.value, country: countrySelect.value || null});

  // ---- trend chart: selected jurisdictions over time (?t=DE,FR&m=started&s=both)
  const PALETTE = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  const MAX_SERIES = PALETTE.length;
  const DEFAULT_TREND = ['DE', 'US', 'FR', 'IT', 'JP'];
  const MEASURES = {started: 'Cases started', end: 'Pending at year end', closed: 'Cases closed'};
  const trend = {codes: [], slot: {}, measure: 'end', show: 'map', cat: 'all'};
  let trendBox = null;

  function initTrend() {
    const params = new URLSearchParams(location.search);
    const wanted = (params.get('t') ?? DEFAULT_TREND.join(',')).toUpperCase().split(',').filter(c => data.jurisdictions[c]);
    for (const c of wanted.slice(0, MAX_SERIES)) addTrend(c);
    if (MEASURES[params.get('m')]) trend.measure = params.get('m');
    if (['map', 'apa', 'both'].includes(params.get('s'))) trend.show = params.get('s');
    if (CATS[params.get('tc')]) trend.cat = params.get('tc');
  }
  function trendParams(params) {
    params.set('t', trend.codes.join(','));
    if (trend.measure !== 'end') params.set('m', trend.measure); else params.delete('m');
    if (trend.show !== 'map') params.set('s', trend.show); else params.delete('s');
    if (trend.cat !== 'all') params.set('tc', trend.cat); else params.delete('tc');
  }
  // A jurisdiction keeps its colour while it stays selected; removing one never repaints the others.
  function addTrend(code) {
    if (trend.codes.includes(code) || trend.codes.length >= MAX_SERIES) return;
    const used = new Set(Object.values(trend.slot));
    trend.slot[code] = PALETTE.findIndex((_, i) => !used.has(i));
    trend.codes.push(code);
  }
  function removeTrend(code) {
    trend.codes = trend.codes.filter(c => c !== code);
    delete trend.slot[code];
  }
  function trendChanged() {
    const params = new URLSearchParams(location.search);
    trendParams(params);
    history.replaceState(null, '', location.pathname + '?' + params);
    const fresh = trendSection();
    trendBox.replaceWith(fresh);
    trendBox = fresh;
  }

  const IDX = {started: 1, closed: 2, end: 3};
  // Round axis: steps of 1, 2, 2.5 or 5 × 10^k, four or five gridlines.
  function niceScale(max) {
    const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(st => st >= raw);
    const top = Math.ceil(max / step) * step;
    return {top, ticks: Array.from({length: Math.round(top / step) + 1}, (_, i) => i * step)};
  }
  function lineChart(caption, years, series, note) {
    const box = el('figure', {className: 'ds-figure ds-trend-fig'}, el('figcaption', {textContent: caption}));
    const plotted = series.filter(s => years.some(y => s.values[y] != null));
    if (!plotted.length) {
      box.append(el('p', {className: 'ds-source', textContent: 'None of the selected jurisdictions reports these figures.'}));
      return box;
    }
    const all = plotted.flatMap(s => years.map(y => s.values[y]).filter(v => v != null));
    const {top: nice, ticks} = niceScale(Math.max(...all, 1));
    const labelled = plotted.length <= 4;
    const width = trend.show === 'both' ? (view.clientWidth || 900) / 2 - 30 : (view.clientWidth || 900) - 34;
    const W = Math.round(Math.max(300, Math.min(width, 1100))), H = 280, L = 48, R = labelled ? 110 : 14, T = 14, B = 26;
    const x = i => L + (years.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (years.length - 1));
    const y = v => T + (H - T - B) * (1 - v / nice);
    const svg = svgEl('svg', {viewBox: `0 0 ${W} ${H}`, class: 'ds-chart', role: 'img',
      'aria-label': `${caption}: ${plotted.map(s => s.name).join(', ')}, ${years[0]} to ${years.at(-1)}. The table on this page gives the figures for each year.`});
    for (const v of ticks) {
      svg.append(svgEl('line', {x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'ds-grid'}));
      const t = svgEl('text', {x: L - 6, y: y(v) + 4, class: 'ds-axis', 'text-anchor': 'end'});
      t.textContent = v.toLocaleString('en-GB');
      svg.append(t);
    }
    years.forEach((yr, i) => {
      const t = svgEl('text', {x: x(i), y: H - 8, class: 'ds-axis', 'text-anchor': 'middle'});
      t.textContent = yr;
      svg.append(t);
    });
    for (const s of plotted) {
      // Gaps where a year is not reported break the line.
      let d = '', pen = false;
      years.forEach((yr, i) => {
        const v = s.values[yr];
        if (v == null) { pen = false; return; }
        d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1);
        pen = true;
      });
      svg.append(svgEl('path', {d, class: 'ds-line', stroke: s.color}));
      years.forEach((yr, i) => {   // lone points (no neighbour) still need a mark
        const v = s.values[yr];
        if (v != null && s.values[years[i - 1]] == null && s.values[years[i + 1]] == null)
          svg.append(svgEl('circle', {cx: x(i), cy: y(v), r: 3, fill: s.color}));
      });
    }
    // Direct labels at the line ends, only when they do not collide.
    if (labelled) {
      const ends = plotted.map(s => {
        const i = years.map(yr => s.values[yr] != null).lastIndexOf(true);
        return {s, i, py: y(s.values[years[i]])};
      }).sort((a, b) => a.py - b.py);
      if (ends.every((e, k) => k === 0 || e.py - ends[k - 1].py >= 13)) for (const e of ends) {
        const t = svgEl('text', {x: x(e.i) + 7, y: e.py + 4, class: 'ds-end-label'});
        t.textContent = e.s.name.length > 15 ? e.s.code : e.s.name;
        svg.append(t);
      }
    }
    // Crosshair: snaps to the nearest year and lists every selected jurisdiction's value.
    const hair = svgEl('line', {y1: T, y2: H - B, class: 'ds-hair', visibility: 'hidden'});
    const dots = svgEl('g', {visibility: 'hidden'});
    svg.append(hair, dots);
    const tip = el('div', {className: 'ds-tip', hidden: true});
    const overlay = svgEl('rect', {x: L, y: T, width: W - L - R, height: H - T - B, class: 'ds-hit'});
    svg.append(overlay);
    const show = event => {
      const box = svg.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width * W;
      let i = 0;
      years.forEach((_, k) => { if (Math.abs(x(k) - px) < Math.abs(x(i) - px)) i = k; });
      hair.setAttribute('x1', x(i)); hair.setAttribute('x2', x(i)); hair.setAttribute('visibility', 'visible');
      dots.replaceChildren();
      const rows = plotted.map(s => ({s, v: s.values[years[i]]})).sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
      for (const {s, v} of rows) if (v != null) dots.append(svgEl('circle', {cx: x(i), cy: y(v), r: 4.5, fill: s.color, class: 'ds-dot'}));
      dots.setAttribute('visibility', 'visible');
      tip.replaceChildren(el('strong', {textContent: years[i]}),
        ...rows.map(({s, v}) => el('span', {}, el('b', {className: 'ds-key', style: `background:${s.color}`}), `${s.name}: ${fmt(v)}`)));
      tip.hidden = false;
      tip.style.left = `${Math.min(Math.max(x(i) / W * 100, 14), 86)}%`;
    };
    overlay.addEventListener('pointermove', show);
    overlay.addEventListener('pointerleave', () => { tip.hidden = true; hair.setAttribute('visibility', 'hidden'); dots.setAttribute('visibility', 'hidden'); });
    box.append(el('div', {className: 'ds-plot'}, svg, tip));
    if (note) box.append(el('p', {className: 'ds-source', textContent: note}));
    return box;
  }

  function trendSection() {
    const cat = trend.cat;
    const section = el('section', {className: 'ds-trend'});
    section.append(el('h3', {textContent: 'Compare jurisdictions over time'}));
    const opt = (sel, value, label) => { const o = el('option', {value, textContent: label}); if (sel === value) o.selected = true; return o; };
    const measure = el('select', {}, ...Object.entries(MEASURES).map(([k, v]) => opt(trend.measure, k, v)));
    const show = el('select', {}, opt(trend.show, 'map', 'MAP cases'), opt(trend.show, 'apa', 'APAs (bilateral and multilateral)'), opt(trend.show, 'both', 'MAP and APA side by side'));
    const mapCat = el('select', {}, opt(cat, 'all', 'All MAP cases'), opt(cat, 'tp', 'Transfer pricing only'), opt(cat, 'other', 'Other only'));
    measure.addEventListener('change', () => { trend.measure = measure.value; trendChanged(); });
    show.addEventListener('change', () => { trend.show = show.value; trendChanged(); });
    mapCat.addEventListener('change', () => { trend.cat = mapCat.value; trendChanged(); });
    const controls = el('div', {className: 'ds-trend-controls'},
      el('label', {}, el('span', {textContent: 'Show'}), show),
      el('label', {}, el('span', {textContent: 'Figure'}), measure),
      trend.show !== 'apa' ? el('label', {}, el('span', {textContent: 'MAP cases'}), mapCat) : null);
    // Selected jurisdictions as removable chips; each chip carries the line colour (doubles as the legend).
    const chips = el('div', {className: 'ds-chips'});
    for (const code of trend.codes) {
      const remove = el('button', {type: 'button', className: 'ds-chip-x', textContent: '×', title: 'Remove ' + data.jurisdictions[code].name});
      remove.setAttribute('aria-label', 'Remove ' + data.jurisdictions[code].name);
      remove.addEventListener('click', () => { removeTrend(code); trendChanged(); });
      chips.append(el('span', {className: 'ds-chip'}, el('b', {className: 'ds-key', style: `background:${PALETTE[trend.slot[code]]}`}),
        data.jurisdictions[code].name, remove));
    }
    const adder = el('select', {className: 'ds-add', disabled: trend.codes.length >= MAX_SERIES},
      el('option', {value: '', textContent: trend.codes.length >= MAX_SERIES ? `Up to ${MAX_SERIES} jurisdictions` : '+ Add jurisdiction'}),
      ...codes.filter(c => !trend.codes.includes(c)).map(c => el('option', {value: c, textContent: data.jurisdictions[c].name})));
    adder.setAttribute('aria-label', 'Add a jurisdiction to the chart');
    adder.addEventListener('change', () => { if (adder.value) { addTrend(adder.value); trendChanged(); } });
    chips.append(adder);
    if (trend.codes.length) chips.append(el('button', {type: 'button', className: 'ds-clear', textContent: 'Clear',
      onclick: () => { trend.codes.forEach(removeTrend); trend.codes = []; trendChanged(); }}));
    section.append(controls, chips);

    const series = key => trend.codes.map(code => {
      const j = data.jurisdictions[code], values = {};
      const src = key === 'apa' ? j.apa : j.map?.[cat];
      // APA rows hold [pending 1 Jan, requested, concluded, pending 31 Dec, months]; MAP rows [pending 1 Jan, started, closed, pending 31 Dec, months].
      for (const [yr, v] of Object.entries(src || {})) values[yr] = v[IDX[trend.measure]] ?? null;
      return {code, name: j.name, color: PALETTE[trend.slot[code]], values};
    });
    const apaWord = {started: 'APAs requested', end: 'APAs pending at year end', closed: 'APAs concluded'}[trend.measure];
    const charts = el('div', {className: 'ds-trend-charts' + (trend.show === 'both' ? ' two' : '')});
    if (trend.show !== 'apa')
      charts.append(lineChart(`${{all: 'MAP cases', tp: 'Transfer pricing MAP cases', other: 'Other MAP cases'}[cat]}: ${MEASURES[trend.measure].toLowerCase()}`,
        data.years, series('map'), 'Source: OECD MAP statistics.'));
    if (trend.show !== 'map') {
      // From 2023, when the OECD started collecting APA figures (a few jurisdictions also gave 2022).
      const apaYears = data.years.filter(yr => codes.filter(c => data.jurisdictions[c].apa?.[yr]).length >= 10);
      charts.append(lineChart(apaWord, apaYears, series('apa'),
        'Source: OECD APA statistics, collected since reporting year 2023; bilateral and multilateral APAs only.'));
    }
    section.append(charts);
    if (!trend.codes.length) section.append(el('p', {className: 'ds-source', textContent: 'Add jurisdictions to draw their lines.'}));
    return section;
  }

  // ---- compare view: one year, all jurisdictions
  const COLUMNS = [
    {key: 'name', label: 'Jurisdiction', text: true},
    {key: 'm0', label: 'Pending 1 Jan', group: 'MAP'},
    {key: 'm1', label: 'Started', group: 'MAP'},
    {key: 'm2', label: 'Closed', group: 'MAP'},
    {key: 'm3', label: 'Pending 31 Dec', group: 'MAP'},
    {key: 'chg', label: 'Change in pending', group: 'MAP', pct: true},
    {key: 'm4', label: 'Avg. months to close', group: 'MAP'},
    {key: 'a1', label: 'Requested', group: 'APA'},
    {key: 'a2', label: 'Concluded', group: 'APA'},
    {key: 'a3', label: 'Pending 31 Dec', group: 'APA'},
    {key: 'a4', label: 'Avg. months', group: 'APA'},
  ];
  let sort = {key: 'm3', dir: -1};

  function compareRows(year, cat) {
    const rows = [];
    for (const code of codes) {
      const j = data.jurisdictions[code];
      const m = j.map?.[cat]?.[year], a = j.apa?.[year];
      if (!m && !a) continue;
      const row = {code, name: j.name};
      if (m) [row.m0, row.m1, row.m2, row.m3, row.m4] = m;
      if (a) [, row.a1, row.a2, row.a3, row.a4] = a;
      row.chg = m && m[0] && m[3] != null ? (m[3] - m[0]) / m[0] : null;
      rows.push(row);
    }
    return rows;
  }

  function renderCompare({year, cat}) {
    const q = fold(filter.value);
    const all = compareRows(year, cat);
    const rows = all.filter(r => !q || fold(r.name).includes(q) || r.code.toLowerCase() === q);
    const col = COLUMNS.find(c => c.key === sort.key);
    rows.sort((x, y) => {
      if (col.text) return sort.dir * x.name.localeCompare(y.name, 'en');
      const a = x[sort.key], b = y[sort.key];
      if (a == null && b == null) return x.name.localeCompare(y.name, 'en');
      if (a == null) return 1;
      if (b == null) return -1;
      return sort.dir * (a - b) || x.name.localeCompare(y.name, 'en');
    });
    title.replaceChildren('All jurisdictions');
    const apaCount = all.filter(r => r.a1 != null || r.a2 != null).length;
    const tableNote = `${all.filter(r => r.m3 != null || r.m1 != null).length} jurisdictions report MAP figures for ${year}` +
      (apaCount ? `, ${apaCount} report APA figures (OECD, bilateral and multilateral APAs only)` : '; the OECD collects APA figures from 2023') +
      '. Click a column to sort, or a jurisdiction to see all its years.';

    const table = el('table', {className: 'kn-table ds-table'});
    const groups = el('tr', {}, el('th', {}), el('th', {colSpan: 6, className: 'ds-group', textContent: 'Mutual agreement procedures'}),
      el('th', {colSpan: 4, className: 'ds-group', textContent: 'Advance pricing arrangements'}));
    const head = el('tr');
    for (const c of COLUMNS) {
      const button = el('button', {type: 'button', className: 'ds-sort', textContent: c.label});
      const th = el('th', {scope: 'col', className: c.text ? 'kn-head' : 'ds-num'}, button);
      if (sort.key === c.key) th.setAttribute('aria-sort', sort.dir > 0 ? 'ascending' : 'descending');
      button.addEventListener('click', () => {
        sort = {key: c.key, dir: sort.key === c.key ? -sort.dir : (c.text ? 1 : -1)};
        render();
      });
      head.append(th);
    }
    table.append(el('thead', {}, groups, head));
    const body = el('tbody');
    for (const r of rows) {
      const link = el('a', {href: `?c=${r.code}${cat !== 'all' ? '&cat=' + cat : ''}`}, flag(r.code), r.name);
      link.addEventListener('click', event => { event.preventDefault(); setState({country: r.code, cat}); });
      const tr = el('tr', {}, el('th', {scope: 'row', className: 'kn-head'}, link));
      for (const c of COLUMNS.slice(1)) {
        const v = r[c.key];
        const td = el('td', {className: 'ds-num' + (c.group === 'APA' ? ' ds-apa' : '')});
        if (c.pct) {
          td.textContent = v == null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(Math.round(v * 100)) + '%';
          if (v != null) td.classList.add(v > 0.005 ? 'ds-up' : v < -0.005 ? 'ds-down' : 'ds-flat');
        } else td.textContent = /months/i.test(c.label) ? fmtM(v) : fmt(v);
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(body);
    trendBox = trendSection();
    summary.textContent = '';
    // The table's own selectors sit directly above it, below the chart and its selectors.
    view.replaceChildren(trendBox, el('h3', {className: 'ds-table-head', textContent: `${{all: 'All MAP and APA cases', tp: 'Transfer pricing MAP cases and APAs', other: 'Other MAP cases and APAs'}[cat]}, ${year}`}),
      el('div', {className: 'ds-table-controls'}, $('ds-controls'), $('ds-filter-wrap')),
      el('p', {className: 'kn-summary', textContent: tableNote}),
      rows.length ? el('div', {className: 'kn-scroll ds-scroll'}, table)
      : el('p', {className: 'state-note', textContent: 'No jurisdiction matches the filter.'}));
  }

  // ---- jurisdiction view
  function yearTable(caption, allHeaders, years, rawValuesFor, sourceLine) {
    // Leave out columns the jurisdiction never reports.
    const keep = allHeaders.map((_, i) => years.some(y => rawValuesFor(y)?.[i] != null));
    const headers = allHeaders.filter((_, i) => keep[i]);
    const valuesFor = y => rawValuesFor(y)?.filter((_, i) => keep[i]);
    const table = el('table', {className: 'kn-table ds-table ds-years'});
    table.append(el('caption', {textContent: caption}));
    table.append(el('thead', {}, el('tr', {}, el('th', {scope: 'col', textContent: 'Year'}),
      ...headers.map(h => el('th', {scope: 'col', className: 'ds-num', textContent: h})))));
    const body = el('tbody');
    for (const y of years) {
      const values = valuesFor(y);
      if (!values) continue;
      body.append(el('tr', {}, el('th', {scope: 'row', textContent: y}), ...values.map((v, i) => el('td', {className: 'ds-num', textContent: /months/i.test(headers[i]) ? fmtM(v) : fmt(v)}))));
    }
    table.append(body);
    const box = el('section', {className: 'ds-block'}, el('div', {className: 'kn-scroll ds-scroll'}, table));
    if (sourceLine) box.append(el('p', {className: 'ds-source'}, ...sourceLine));
    return body.children.length ? box : null;
  }

  // Cases pending at year end, transfer pricing and other stacked; hover shows the year's figures.
  function pendingChart(j) {
    const years = data.years.filter(y => j.map?.tp?.[y] || j.map?.other?.[y]);
    if (years.length < 2) return null;
    const series = [{key: 'tp', label: 'Transfer pricing', cls: 'ds-s1'}, {key: 'other', label: 'Other', cls: 'ds-s2'}];
    const val = (k, y) => j.map?.[k]?.[y]?.[3] ?? null;
    const totals = years.map(y => (val('tp', y) || 0) + (val('other', y) || 0));
    const max = Math.max(...totals, 1);
    const {top: nice, ticks} = niceScale(max);
    const W = Math.round(Math.max(320, Math.min((view.clientWidth || 640) - 34, 1100))), H = 250, L = 48, R = 8, T = 12, B = 26, bw = (W - L - R) / years.length;
    const y = v => T + (H - T - B) * (1 - v / nice);
    const svg = svgEl('svg', {viewBox: `0 0 ${W} ${H}`, class: 'ds-chart', role: 'img',
      'aria-label': `Cases pending at year end, ${years[0]} to ${years.at(-1)}, transfer pricing and other. The table below gives the figures.`});
    for (const v of ticks) {
      svg.append(svgEl('line', {x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'ds-grid'}));
      const label = svgEl('text', {x: L - 6, y: y(v) + 4, class: 'ds-axis', 'text-anchor': 'end'});
      label.textContent = v.toLocaleString('en-GB');
      svg.append(label);
    }
    const tip = el('div', {className: 'ds-tip', hidden: true});
    years.forEach((yr, i) => {
      const x = L + i * bw + bw * 0.18, w = bw * 0.64;
      let base = 0;
      const g = svgEl('g', {class: 'ds-bar'});
      series.forEach((s, si) => {
        const v = val(s.key, yr);
        if (!v) return;
        const top = base + v, last = si === series.length - 1 || !val(series[si + 1].key, yr);
        const h = y(base) - y(top);
        const gap = base ? 2 : 0;
        if (last) {
          const r = Math.min(4, w / 2, Math.max(h - gap, 0));
          const x0 = x, x1 = x + w, y0 = y(top), y1 = y(base) - gap;
          g.append(svgEl('path', {class: s.cls, d: `M${x0},${y1}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}H${x1 - r}Q${x1},${y0} ${x1},${y0 + r}V${y1}Z`}));
        } else g.append(svgEl('rect', {class: s.cls, x, width: w, y: y(top), height: Math.max(h - gap, 0)}));
        base = top;
      });
      const hit = svgEl('rect', {x: L + i * bw, width: bw, y: T, height: H - T - B, class: 'ds-hit'});
      g.append(hit);
      g.addEventListener('mouseenter', () => {
        tip.replaceChildren(el('strong', {textContent: `Pending 31 Dec ${yr}`}),
          ...series.map(s => el('span', {}, el('i', {className: s.cls}), `${s.label}: ${fmt(val(s.key, yr))}`)),
          el('span', {textContent: `Total: ${fmt(totals[i])}`}));
        tip.hidden = false;
        const pct = (L + (i + 0.5) * bw) / W * 100;
        tip.style.left = `${Math.min(Math.max(pct, 12), 88)}%`;
        g.classList.add('on');
      });
      g.addEventListener('mouseleave', () => { tip.hidden = true; g.classList.remove('on'); });
      svg.append(g);
      const label = svgEl('text', {x: L + (i + 0.5) * bw, y: H - 8, class: 'ds-axis', 'text-anchor': 'middle'});
      label.textContent = yr;
      svg.append(label);
    });
    const legend = el('p', {className: 'ds-legend'}, ...series.map(s => el('span', {}, el('i', {className: s.cls}), s.label)));
    return el('figure', {className: 'ds-figure'},
      el('figcaption', {textContent: 'MAP cases pending at year end'}), legend, el('div', {className: 'ds-plot'}, svg, tip));
  }

  function outcomes(j, cat) {
    const byYear = j.out?.[cat];
    const year = byYear && data.years.filter(y => byYear[y]).at(-1);
    if (!year) return null;
    const values = byYear[year], total = values.reduce((s, v) => s + (v || 0), 0);
    if (!total) return null;
    const list = el('ol', {className: 'ds-outcomes'});
    data.fields.out.map((f, i) => [f, values[i] || 0]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]).forEach(([f, v]) => {
      list.append(el('li', {}, el('span', {className: 'ds-out-label', textContent: OUT_LABELS[f]}),
        el('span', {className: 'ds-out-bar'}, el('i', {style: `width:${Math.max(v / total * 100, 1.5)}%`})),
        el('span', {className: 'ds-out-n', textContent: `${fmt(v)} (${Math.round(v / total * 100)}%)`})));
    });
    return el('section', {className: 'ds-block'},
      el('h3', {textContent: `How ${CATS[cat].toLowerCase()} closed in ${year}`}),
      el('p', {className: 'ds-source', textContent: `${fmt(total)} cases closed, by outcome.`}), list);
  }

  function partners(code, cat) {
    const mine = pairs?.pairs?.[code];
    if (!mine) return null;
    const rows = Object.entries(mine).map(([p, v]) => {
      const pick = k => v[k] || [];
      const sum = i => cat === 'all' ? ((pick('tp')[i] ?? null) == null && (pick('other')[i] ?? null) == null ? null : (pick('tp')[i] || 0) + (pick('other')[i] || 0)) : (pick(cat)[i] ?? null);
      return {p, y: v.y, end: sum(3), started: sum(1), closed: sum(2)};
    }).filter(r => r.end != null || r.started != null);
    if (!rows.length) return null;
    const named = rows.filter(r => !['deminimis', 'others'].includes(r.p)).sort((a, b) => (b.end ?? -1) - (a.end ?? -1));
    const grouped = rows.filter(r => ['deminimis', 'others'].includes(r.p));
    const table = el('table', {className: 'kn-table ds-table'});
    table.append(el('caption', {textContent: `Treaty partners: ${CATS[cat].toLowerCase()}`}));
    table.append(el('thead', {}, el('tr', {}, ...['Treaty partner', 'Year', 'Started', 'Closed', 'Pending 31 Dec'].map((h, i) =>
      el('th', {scope: 'col', className: i > 1 ? 'ds-num' : '', textContent: h})))));
    const body = el('tbody');
    const add = (label, r) => body.append(el('tr', {}, el('th', {scope: 'row'}, label), el('td', {textContent: r.y}),
      el('td', {className: 'ds-num', textContent: fmt(r.started)}), el('td', {className: 'ds-num', textContent: fmt(r.closed)}),
      el('td', {className: 'ds-num', textContent: fmt(r.end)})));
    named.slice(0, 15).forEach(r => {
      const link = el('a', {href: `?c=${r.p}`}, flag(r.p), pairs.names[r.p] || r.p);
      if (!data.jurisdictions[r.p]) link.removeAttribute('href');
      add(link, r);
    });
    grouped.forEach(r => add(r.p === 'deminimis' ? 'Smaller partners (grouped under the de minimis rule)' : 'Other partners (grouped)', r));
    table.append(body);
    const note = named.length > 15 ? `The 15 partners with most cases pending of ${named.length} listed in the report. ` : '';
    return el('section', {className: 'ds-block'}, el('div', {className: 'kn-scroll ds-scroll'}, table),
      el('p', {className: 'ds-source', textContent: note + 'Latest year reported for each partner. Jurisdictions report partner figures only where they have enough cases with that partner.'}));
  }

  function tiles(j, cat) {
    const m = j.map?.[cat] || {}, year = data.years.filter(y => m[y]).at(-1);
    const a = j.apa || {}, apaYear = data.years.filter(y => a[y]).at(-1);
    const items = [];
    if (year) {
      const [start, started, closed, end, months] = m[year];
      items.push(['Pending 31 Dec ' + year, fmt(end), start ? `${end >= start ? '+' : '−'}${Math.abs(Math.round((end - start) / start * 100))}% in the year` : '']);
      items.push(['Started / closed ' + year, `${fmt(started)} / ${fmt(closed)}`, 'MAP cases']);
      if (months != null) items.push(['Average to close ' + year, fmtM(months) + ' months', 'cases started from 2016']);
    }
    if (apaYear) {
      const [, filed, concluded, end, months] = a[apaYear];
      items.push(['APAs concluded ' + apaYear, fmt(concluded), `${fmt(filed)} requested, ${fmt(end)} pending` + (months != null ? `, ${fmtM(months)} months on average` : '')]);
    }
    if (!items.length) return null;
    return el('div', {className: 'ds-tiles'}, ...items.map(([label, value, note]) =>
      el('div', {className: 'ds-tile'}, el('span', {className: 'ds-tile-label', textContent: label}),
        el('strong', {textContent: value}), note ? el('span', {className: 'ds-tile-note', textContent: note}) : null)));
  }

  function renderCountry({country, cat}) {
    const j = data.jurisdictions[country];
    title.replaceChildren(flag(country), j.name);
    const oecdLine = j.oecd ? ['Source: ', source(j.oecd, 'OECD MAP statistics, ' + j.name), ' (latest edition).'] : null;
    summary.textContent = `${CATS[cat]}. Figures since 2016 as reported to the OECD` + (j.eu_apa || j.eu_ac ? ' and the European Commission.' : '.');
    const parts = [tiles(j, cat), pendingChart(j)];
    parts.push(yearTable(`${CATS[cat]} (OECD)`, ['Pending 1 Jan', 'Started', 'Closed', 'Pending 31 Dec', 'Avg. months to close'],
      data.years, y => j.map?.[cat]?.[y], oecdLine));
    parts.push(outcomes(j, cat));
    parts.push(yearTable('Advance pricing arrangements, bilateral and multilateral (OECD)',
      ['Pending 1 Jan', 'Requested', 'Concluded', 'Pending 31 Dec', 'Avg. months'], data.years, y => j.apa?.[y],
      j.oecd ? ['Source: OECD APA statistics. The OECD has collected APA figures since reporting year 2023.'] : null));
    parts.push(partners(country, cat));
    const eu = (key, y) => data.eu_sources[key]?.[y];
    const euLine = key => ['Source: European Commission (', ...data.years.filter(y => j[key]?.[y] && eu(key, y))
      .flatMap((y, i) => [i ? ', ' : '', source(eu(key, y), y)]), ').'];
    if (j.eu_apa || j.eu_ac || j.eu_drd) {
      parts.push(el('h3', {className: 'ds-eu-head', textContent: 'EU statistics'}));
      parts.push(yearTable('APAs (European Commission; unilateral APAs included)',
        ['Requested', 'Granted', 'In force 31 Dec', 'of which unilateral', 'of which bi-/multilateral', 'Avg. months (EU)'],
        data.years, y => j.eu_apa?.[y], euLine('eu_apa')));
      parts.push(yearTable('MAP cases under the EU Arbitration Convention',
        ['Pending 1 Jan', 'Started', 'Closed', 'Pending 31 Dec', 'Pending over 2 years', 'Avg. months'],
        data.years, y => j.eu_ac?.[y], euLine('eu_ac')));
      parts.push(yearTable('Disputes under the Dispute Resolution Directive (all dispute types)',
        ['Complaints accepted', 'MAP pending 1 Jan', 'MAP pending 31 Dec', 'Avg. months (MAP)', 'Sent to dispute resolution'],
        data.years, y => j.eu_drd?.[y], euLine('eu_drd')));
    }
    const shown = parts.filter(Boolean);
    view.replaceChildren(el('div', {className: 'ds-table-controls'}, $('ds-controls')),
      ...(shown.length ? shown : [el('p', {className: 'state-note', textContent: 'No figures for this selection.'})]));
  }

  function render() {
    const s = state();
    yearSelect.value = s.year || data.years.at(-1);
    catSelect.value = s.cat;
    countrySelect.value = s.country || '';
    $('ds-filter-wrap').hidden = !!s.country;
    yearSelect.closest('label').hidden = !!s.country;
    $('ds-back').hidden = !s.country;
    if (s.country) renderCountry(s); else renderCompare(s);
    document.title = (s.country ? data.jurisdictions[s.country].name + ' · ' : '') + 'APA & MAP statistics · TP Radar';
  }

  async function start() {
    try {
      [data, pairs] = await Promise.all(['data/dispute-stats.json', 'data/dispute-pairs.json']
        .map(u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })));
    } catch {
      summary.textContent = 'The statistics could not be loaded. Reload the page to try again.';
      return;
    }
    codes = Object.keys(data.jurisdictions);
    initTrend();
    for (const y of [...data.years].reverse()) yearSelect.append(el('option', {value: y, textContent: y}));
    countrySelect.append(el('option', {value: '', textContent: 'All jurisdictions'}));
    for (const c of codes) countrySelect.append(el('option', {value: c, textContent: data.jurisdictions[c].name}));
    yearSelect.addEventListener('change', () => setState({...current(), country: null}));
    catSelect.addEventListener('change', () => setState(current()));
    countrySelect.addEventListener('change', () => setState(current()));
    filter.addEventListener('input', () => {
      const at = filter.selectionStart;
      render();
      filter.focus();
      filter.setSelectionRange(at, at);
    });
    $('ds-back').addEventListener('click', () => setState({...current(), country: null, year: data.years.at(-1)}));
    $('ds-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href); $('ds-copy').textContent = 'Link copied'; } catch { /* ignore */ }
      setTimeout(() => { $('ds-copy').textContent = 'Copy link'; }, 1600);
    });
    $('ds-controls').hidden = false;
    $('ds-tools').hidden = false;
    $('ds-notes').hidden = false;
    render();
  }
  start();
})();
