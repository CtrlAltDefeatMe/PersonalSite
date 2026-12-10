'use strict';

(() => {
  const MAX = 6;
  const PRESETS = [
    ['Germany, Switzerland, France', ['DE', 'CH', 'FR']],
    ['United States, Canada, Mexico', ['US', 'CA', 'MX']],
    ['United Kingdom, Ireland, Netherlands', ['GB', 'IE', 'NL']],
    ['Singapore, Australia, Japan', ['SG', 'AU', 'JP']],
    ['Brazil, Chile, Colombia, Peru', ['BR', 'CL', 'CO', 'PE']],
  ];
  const $ = id => document.getElementById(id);
  const picker = $('compare-picker'), input = $('compare-country'), chips = $('compare-chips');
  const message = $('compare-message'), table = $('compare-table');
  const onlyDifferences = $('only-differences'), expandAll = $('expand-all');
  const answers = new Map();
  let data, byCode, byName, selected = [];

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    for (const child of children) if (child != null) node.append(child);
    return node;
  };
  const fold = text => (window.searchIndex ? searchIndex.fold(text) : text.toLowerCase()).trim();
  const longDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
  const month = period => {
    const [y, m] = period.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', {month: 'short', year: 'numeric', timeZone: 'UTC'});
  };

  function setUrl() {
    history.replaceState(null, '', location.pathname + (selected.length ? '?c=' + selected.join(',') : ''));
  }

  function add(code) {
    if (!byCode.has(code) || selected.includes(code)) return;
    if (selected.length >= MAX) {
      message.textContent = `You can compare up to ${MAX} jurisdictions. Remove one first.`;
      return;
    }
    selected.push(code);
    message.textContent = '';
    update();
  }

  function remove(code) {
    selected = selected.filter(c => c !== code);
    update();
  }

  function renderChips() {
    chips.replaceChildren(...selected.map(code => {
      const button = el('button', {type: 'button', textContent: '×', title: 'Remove'});
      button.setAttribute('aria-label', 'Remove ' + byCode.get(code).name);
      button.addEventListener('click', () => remove(code));
      return el('li', {}, el('span', {textContent: byCode.get(code).name}), button);
    }));
  }

  function cellValue(answer) {
    if (!answer) return el('span', {className: 'verdict none', textContent: 'Not asked in this edition'});
    const wrap = el('div', {className: 'cell-value'});
    wrap.append(el('span', {className: 'verdict ' + answer.tone, textContent: answer.value}));
    if (answer.note) wrap.append(el('span', {className: 'verdict-note', textContent: answer.note}));
    if (answer.updated) {
      wrap.append(el('span', {className: 'updated-badge', textContent: 'Updated',
        title: 'Newer law or guidance in TP Radar changes the OECD profile answer. Open the explanation for both.'}));
    }
    if (answer.tags && answer.tags.length) {
      wrap.append(el('ul', {className: 'tags'}, ...answer.tags.map(tag => el('li', {textContent: tag}))));
    }
    return wrap;
  }

  const signature = answer => answer ? [answer.value, answer.note || '', (answer.tags || []).join('|')].join('/') : '';

  async function loadAnswers(code) {
    if (!answers.has(code)) {
      answers.set(code, fetch(`./data/profile-answers/${code}.json`).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }));
    }
    return answers.get(code);
  }

  async function showExplanation(cell, code, key, open) {
    const box = cell.querySelector('.explanation');
    const button = cell.querySelector('.explain');
    const show = open ?? box.hidden;
    button.setAttribute('aria-expanded', String(show));
    button.textContent = show ? 'Hide' : 'Explanation';
    box.hidden = !show;
    if (!show || box.dataset.loaded) return;
    box.textContent = 'Loading…';
    try {
      const entry = (await loadAnswers(code))[key];
      const country = byCode.get(code);
      const parts = [];
      if (entry.update) {
        parts.push(el('p', {className: 'current-label', textContent: `Current position (TP Radar sources, checked ${longDate(entry.update.checked)})`}));
        for (const finding of entry.update.findings) {
          parts.push(el('p', {textContent: finding.text}));
          const source = el('p', {className: 'source-line'});
          const label = finding.citation + (finding.effective ? ` (effective ${finding.effective})` : '');
          source.append('Source: ', finding.link ? el('a', {href: finding.link, textContent: label}) : label);
          parts.push(source);
          if (finding.quote) {
            parts.push(el('blockquote', {textContent: '“' + finding.quote + '”'}));
            if (finding.gloss) parts.push(el('p', {className: 'gloss', textContent: finding.gloss}));
          }
        }
      }
      const profile = [];
      if (entry.page) {
        const pages = entry.pageEnd > entry.page ? `pp. ${entry.page}–${entry.pageEnd}` : `p. ${entry.page}`;
        if (entry.update && entry.profileVerdict) {
          const was = entry.profileVerdict;
          profile.push(el('p', {className: 'profile-was', textContent: `OECD profile (${month(country.period)}) answered: ${was.value}` +
            (was.note ? ` (${was.note})` : '') + (was.tags && was.tags.length ? ` — ${was.tags.join(', ')}` : '')}));
        }
        profile.push(
          el('p', {className: 'question', textContent: `Q${entry.number}. ${entry.question}`}),
          el('p', {textContent: entry.text || 'No further explanation given.'}),
          el('a', {href: `${country.url}#page=${entry.page}`, textContent: `OECD profile, ${pages}`, rel: 'noopener'}));
      }
      if (entry.update && profile.length) parts.push(el('div', {className: 'profile-footnote'}, ...profile));
      else parts.push(...profile);
      box.replaceChildren(...parts);
      box.dataset.loaded = '1';
    } catch {
      box.textContent = 'The explanation could not be loaded. Please reload the page.';
    }
  }

  function renderTable() {
    const countries = selected.map(code => byCode.get(code));
    const head = el('tr', {}, el('th', {scope: 'col', className: 'row-head', textContent: 'Question'}),
      ...countries.map(c => el('th', {scope: 'col'},
        el('span', {className: 'country-name', textContent: c.name}),
        el('a', {className: 'country-meta', href: c.url, rel: 'noopener', textContent: `Profile ${month(c.period)}`}))));
    const body = [];
    for (const group of data.groups) {
      const rows = data.rows.filter(row => row.group === group.key);
      const groupRow = el('tr', {className: 'group-row'},
        el('th', {scope: 'colgroup', colSpan: countries.length + 1, textContent: group.label}));
      const groupBody = [];
      for (const row of rows) {
        const values = countries.map(c => c.answers[row.key]);
        const tr = el('tr', {className: 'answer-row'});
        tr.dataset.key = row.key;
        tr.dataset.same = String(countries.length > 1 && new Set(values.map(signature)).size === 1);
        tr.append(el('th', {scope: 'row', className: 'row-head', textContent: row.label}));
        countries.forEach((country, i) => {
          const td = el('td', {}, cellValue(values[i]));
          if (values[i]) {
            const button = el('button', {type: 'button', className: 'explain', textContent: 'Explanation'});
            button.setAttribute('aria-expanded', 'false');
            const box = el('div', {className: 'explanation', hidden: true});
            button.addEventListener('click', () => showExplanation(td, country.code, row.key));
            td.append(button, box);
          }
          tr.append(td);
        });
        groupBody.push(tr);
      }
      body.push(el('tbody', {}, groupRow, ...groupBody));
    }
    table.replaceChildren(el('thead', {}, head), ...body);
    applyFilter();
    $('compare-sources').replaceChildren('Sources: ', ...countries.flatMap((c, i) => [
      i ? '; ' : '', `OECD (${c.period.slice(0, 4)}), Transfer Pricing Country Profile – ${c.name}, `,
      el('a', {href: c.url, rel: 'noopener', textContent: c.url})]), '.');
  }

  function applyFilter() {
    for (const tbody of table.tBodies) {
      let visible = 0;
      for (const tr of tbody.querySelectorAll('.answer-row')) {
        tr.hidden = onlyDifferences.checked && tr.dataset.same === 'true';
        if (!tr.hidden) visible++;
      }
      tbody.querySelector('.group-row').hidden = visible === 0;
    }
  }

  function update() {
    setUrl();
    renderChips();
    const any = selected.length > 0;
    $('compare-empty').hidden = any;
    for (const id of ['compare-tools', 'compare-scroll', 'compare-notes']) $(id).hidden = !any;
    expandAll.textContent = 'Show all explanations';
    expandAll.dataset.open = '';
    if (any) renderTable();
    input.placeholder = selected.length >= MAX ? 'Maximum reached' : 'Add a jurisdiction';
  }

  function find(text) {
    const query = fold(text);
    if (!query) return null;
    if (/^[a-z]{2}$/.test(query) && byCode.has(query.toUpperCase())) return query.toUpperCase();
    if (byName.has(query)) return byName.get(query);
    const matches = data.countries.filter(c => fold(c.name).startsWith(query));
    return matches.length === 1 ? matches[0].code : null;
  }

  picker.addEventListener('submit', event => {
    event.preventDefault();
    const code = find(input.value);
    if (code) {
      add(code);
      input.value = '';
    } else {
      message.textContent = 'No OECD profile found for that name. Pick a jurisdiction from the list.';
    }
  });
  input.addEventListener('input', () => {
    // Selecting from the list fills in the exact name: add it straight away.
    const code = byName.get(fold(input.value));
    if (code && data.countries.some(c => c.name === input.value)) {
      add(code);
      input.value = '';
    }
  });
  onlyDifferences.addEventListener('change', applyFilter);
  expandAll.addEventListener('click', () => {
    const open = !expandAll.dataset.open;
    expandAll.dataset.open = open ? '1' : '';
    expandAll.textContent = open ? 'Hide all explanations' : 'Show all explanations';
    for (const td of table.querySelectorAll('td')) {
      if (td.querySelector('.explain') && !td.closest('tr').hidden) {
        showExplanation(td, selected[td.cellIndex - 1], td.parentNode.dataset.key, open);
      }
    }
  });
  $('copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      message.textContent = 'Link copied.';
    } catch {
      message.textContent = 'Copy the address from your browser bar to share this comparison.';
    }
  });

  fetch('./data/profile-compare.json').then(r => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(json => {
    data = json;
    byCode = new Map(data.countries.map(c => [c.code, c]));
    byName = new Map(data.countries.map(c => [fold(c.name), c.code]));
    $('compare-countries').replaceChildren(...data.countries.map(c => el('option', {value: c.name})));
    $('compare-presets').replaceChildren(...PRESETS
      .filter(([, codes]) => codes.every(code => byCode.has(code)))
      .map(([label, codes]) => {
        const button = el('button', {type: 'button', textContent: label});
        button.addEventListener('click', () => { selected = []; codes.forEach(add); });
        return button;
      }));
    const requested = (new URLSearchParams(location.search).get('c') || '').toUpperCase().split(',');
    selected = [...new Set(requested.filter(code => byCode.has(code)))].slice(0, MAX);
    picker.hidden = false;
    update();
  }).catch(() => {
    message.textContent = 'TP Radar could not load the profile data. Please reload the page.';
  });
})();
