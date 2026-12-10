(() => {
  'use strict';
  const rules = globalThis.TPDeadlineRules;
  const dates = globalThis.TPDeadlineDates;
  const cal = globalThis.TPDocCalendar;
  const $ = id => document.getElementById(id);
  const form = $('calendar-form');
  const yearEnd = $('yearEnd');
  const list = $('jurisdiction-list');
  const filter = $('jurisdiction-filter');
  const STORE = 'tpradar.calendar';
  const SITE = 'https://www.herr.net/tpradar/';
  const monthName = new Intl.DateTimeFormat('en-GB', {month: 'long', year: 'numeric', timeZone: 'UTC'});
  const shortDay = new Intl.DateTimeFormat('en-GB', {weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'});
  let current = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function link(href, text) {
    const a = el('a', '', text);
    a.href = href;
    return a;
  }

  // ---- Inputs ----
  const codes = Object.keys(rules).sort((a, b) => rules[a].name.localeCompare(rules[b].name, 'en'));
  for (const code of codes) {
    const label = el('label', 'jurisdiction-option');
    label.dataset.name = rules[code].name.toLowerCase() + ' ' + code.toLowerCase();
    const box = el('input');
    box.type = 'checkbox';
    box.value = code;
    label.append(box, el('span', '', rules[code].name));
    list.append(label);
  }
  const boxes = () => [...list.querySelectorAll('input')];
  const picked = () => boxes().filter(b => b.checked).map(b => b.value);
  function showCount() {
    const n = picked().length;
    $('picked-count').textContent = n ? '· ' + n + ' selected' : '';
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch {}
    const end = params.get('end') || saved.end;
    yearEnd.value = dates.valid(end) ? end : new Date().getFullYear() + '-12-31';
    const chosen = new Set((params.get('c') || (saved.codes || []).join(',')).toUpperCase().split(',').filter(Boolean));
    for (const box of boxes()) box.checked = chosen.has(box.value);
    showCount();
    return params.has('c') || chosen.size > 0;
  }
  function remember(selection, end) {
    try { localStorage.setItem(STORE, JSON.stringify({codes: selection, end})); } catch {}
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    url.searchParams.set('end', end);
    url.searchParams.set('c', selection.join(','));
    history.replaceState(null, '', url);
  }

  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    for (const label of list.children) label.hidden = Boolean(q) && !label.dataset.name.includes(q);
  });
  $('select-all').addEventListener('click', () => {
    for (const box of boxes()) if (!box.closest('label').hidden) box.checked = true;
    showCount();
    build(false);
  });
  $('select-none').addEventListener('click', () => {
    for (const box of boxes()) box.checked = false;
    showCount();
    build(false);
  });

  // ---- Results ----
  function monthsBetween(first, last) {
    const out = [];
    let y = Number(first.slice(0, 4)), m = Number(first.slice(5, 7));
    const endKey = last.slice(0, 7);
    for (;;) {
      const key = y + '-' + String(m).padStart(2, '0');
      out.push(key);
      if (key >= endKey || out.length > 36) return out;
      if (++m > 12) { m = 1; y++; }
    }
  }

  function monthCard(key, byDay) {
    const card = el('section', 'month-card');
    const first = key + '-01';
    card.append(el('h4', '', monthName.format(new Date(first + 'T00:00:00Z'))));
    const grid = el('div', 'month-days');
    grid.setAttribute('role', 'list');
    for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) grid.append(el('span', 'weekday', d.slice(0, 2)));
    const offset = (new Date(first + 'T00:00:00Z').getUTCDay() + 6) % 7;
    for (let i = 0; i < offset; i++) grid.append(el('span', 'blank'));
    const last = Number(dates.endOfMonth(first).slice(8));
    for (let day = 1; day <= last; day++) {
      const iso = key + '-' + String(day).padStart(2, '0');
      const items = byDay.get(iso);
      if (!items) { grid.append(el('span', 'day', String(day))); continue; }
      const a = link('#day-' + iso, String(day));
      a.className = 'day has-deadline';
      a.setAttribute('role', 'listitem');
      const names = [...new Set(items.map(e => e.jurisdiction))];
      a.title = dates.format(iso) + ': ' + items.map(e => e.jurisdiction + ' ' + e.item.toLowerCase()).join(', ');
      a.setAttribute('aria-label', a.title);
      if (names.length > 1) a.append(el('span', 'day-count', String(names.length)));
      grid.append(a);
    }
    card.append(grid);
    if (!grid.querySelector('.has-deadline')) card.classList.add('no-deadlines');
    return card;
  }

  function sources(entry) {
    const cell = el('td', 'entry-links');
    if (entry.sources[0]) cell.append(link(entry.sources[0].url, entry.sources[0].label), el('br'));
    cell.append(link('./' + entry.checker, 'Check with your answers'));
    return cell;
  }

  function table(entries, dated) {
    const wrap = el('div', 'table-wrap');
    const t = el('table', 'calendar-table');
    const head = el('tr');
    for (const h of [dated ? 'Due' : 'Timing', 'Jurisdiction', 'Item', dated ? 'As stated' : '', 'Sources']) {
      if (h || !dated) head.append(el('th', '', h || 'Notes'));
    }
    const thead = el('thead'); thead.append(head);
    const tbody = el('tbody');
    let lastDay = '';
    for (const e of entries) {
      const tr = el('tr');
      if (dated && e.due !== lastDay) { tr.id = 'day-' + e.due; lastDay = e.due; tr.className = 'first-of-day'; }
      if (dated) {
        const due = el('td', 'due');
        due.append(el('time', '', shortDay.format(new Date(e.due + 'T00:00:00Z')) + ' ' + e.due.slice(0, 4)));
        due.firstChild.dateTime = e.due;
        tr.append(due);
      } else tr.append(el('td', 'timing', e.timing));
      tr.append(el('td', 'jur', e.jurisdiction));
      const item = el('td', 'item', e.item);
      if (e.conditional) item.append(el('span', 'if-required', 'if required'));
      tr.append(item);
      const note = el('td', 'note');
      if (dated) note.append(el('span', 'stated', e.timing));
      const more = el('details');
      more.append(el('summary', '', 'Details'), el('p', '', e.detail));
      if (e.detail) note.append(more);
      tr.append(note, sources(e));
      tbody.append(tr);
    }
    t.append(thead, tbody);
    wrap.append(t);
    return wrap;
  }

  function render(result, end) {
    current = {result, end};
    const dated = result.entries.filter(e => e.due);
    const undated = result.entries.filter(e => !e.due);
    $('calendar-result').hidden = false;
    $('calendar-status').hidden = true;
    $('calendar-title').textContent = 'Year-end ' + dates.format(end);
    const n = result.jurisdictions.length;
    $('calendar-summary').textContent = dated.length + ' dated deadline' + (dated.length === 1 ? '' : 's')
      + ' in ' + n + ' jurisdiction' + (n === 1 ? '' : 's')
      + (undated.length ? ' · ' + undated.length + ' without a fixed date' : '');
    $('print-meta').textContent = 'TP Radar · ' + result.jurisdictions.map(j => j.name).join(', ')
      + ' · printed ' + dates.format(new Date().toISOString().slice(0, 10));
    const byDay = new Map();
    for (const e of dated) byDay.set(e.due, [...(byDay.get(e.due) || []), e]);
    const grid = $('month-grid');
    grid.replaceChildren();
    if (dated.length) for (const key of monthsBetween(dated[0].due, dated.at(-1).due)) grid.append(monthCard(key, byDay));
    grid.hidden = !dated.length;
    $('dated-list').replaceChildren(dated.length ? table(dated, true)
      : el('p', 'list-note', 'None of the selected jurisdictions sets a fixed date for this year-end.'));
    $('undated-block').hidden = !undated.length;
    $('undated-list').replaceChildren(undated.length ? table(undated, false) : '');
    const notes = $('assumptions');
    notes.replaceChildren();
    const assumed = result.jurisdictions.filter(j => j.assumed.length);
    if (assumed.length) {
      notes.append(el('p', '', 'Answers assumed where the checker asks a question:'));
      const ul = el('ul');
      for (const j of assumed) {
        const li = el('li');
        li.append(el('strong', '', j.name + ': '), j.assumed.join('; ') + ' ', link('./deadlines.html?country=' + j.code, 'change'));
        ul.append(li);
      }
      notes.append(ul);
    }
    $('export-xlsx').disabled = !result.entries.length;
    $('export-ics').disabled = !dated.length;
  }

  function build(focus) {
    const selection = picked();
    const end = yearEnd.value;
    const status = $('calendar-status');
    if (!selection.length || !dates.valid(end)) {
      $('calendar-result').hidden = true;
      status.hidden = false;
      status.textContent = !dates.valid(end) ? 'Enter the financial year-end.' : 'Choose at least one jurisdiction.';
      return;
    }
    remember(selection, end);
    render(cal.build(selection, end), end);
    if (focus) {
      $('calendar-title').focus({preventScroll: true});
      $('calendar-result').scrollIntoView({block: 'start', behavior: 'smooth'});
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); build(true); });
  // Keep the calendar (and every export) in step with the current ticks and year-end.
  list.addEventListener('change', () => { showCount(); build(false); });
  yearEnd.addEventListener('input', () => build(false));

  // ---- Exports ----
  function download(bytes, type, name) {
    const url = URL.createObjectURL(new Blob([bytes], {type}));
    const a = link(url, name);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const fresh = () => { build(false); return current && !$('calendar-result').hidden; };
  const fileStem = () => 'tp-documentation-calendar-' + current.end;
  $('export-xlsx').addEventListener('click', () => {
    if (!fresh()) return;
    download(cal.xlsx(current.result, {yearEnd: current.end, siteUrl: SITE}),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', fileStem() + '.xlsx');
  });
  $('export-ics').addEventListener('click', () => {
    if (!fresh()) return;
    download(cal.ics(current.result, {siteUrl: SITE}), 'text/calendar;charset=utf-8', fileStem() + '.ics');
  });
  $('export-pdf').addEventListener('click', () => {
    // Open every "Details" so the PDF carries the notes too, then restore the page.
    const closed = [...document.querySelectorAll('#calendar-result details:not([open])')];
    for (const d of closed) d.open = true;
    window.print();
    for (const d of closed) d.open = false;
  });
  $('copy-calendar-link').addEventListener('click', async event => {
    const button = event.currentTarget;
    try { await navigator.clipboard.writeText(location.href); button.textContent = 'Link copied'; }
    catch { button.textContent = 'Copy the address bar'; }
    setTimeout(() => { button.textContent = 'Copy link'; }, 2500);
  });

  if (restore()) build(false);
})();
