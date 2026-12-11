'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const fieldSelect = $('kn-field'), countrySelect = $('kn-country'), filter = $('kn-filter'), figuresOnly = $('kn-figures');
  const table = $('kn-table'), title = $('kn-title'), summary = $('kn-summary');
  let data, byCode, fields, authorities = {};

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    for (const child of children) if (child != null) node.append(child);
    return node;
  };
  const fold = text => (window.searchIndex ? searchIndex.fold(text) : text.toLowerCase()).trim();
  const month = period => {
    const [y, m] = period.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', {month: 'short', year: 'numeric', timeZone: 'UTC'});
  };
  const flag = code => el('img', {src: `./assets/flags/${code.toLowerCase()}.svg`, alt: '', width: 20, height: 15, loading: 'lazy'});

  function state() {
    const params = new URLSearchParams(location.search);
    const c = (params.get('c') || '').toUpperCase();
    if (byCode.has(c)) return {country: c};
    const f = params.get('f');
    return {field: fields.has(f) ? f : 'cbcr_threshold'};
  }

  function setState(next) {
    const query = next.country ? '?c=' + next.country : '?f=' + next.field;
    history.replaceState(null, '', location.pathname + query);
    render();
  }

  const longDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
  const link = (href, text) => href ? el('a', {href, textContent: text, rel: 'noopener'}) : el('span', {textContent: text});

  function toggle(label, panel) {
    const button = el('button', {type: 'button', className: 'kn-more', textContent: 'Show ' + label});
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
      button.textContent = (panel.hidden ? 'Show ' : 'Hide ') + label;
    });
    return button;
  }

  // Newer law or guidance in the library replaces the profile's figure; the profile's figure stays as a footnote.
  function updatePanel(update, country) {
    const panel = el('div', {className: 'kn-quote', hidden: true});
    for (const source of update.sources) {
      panel.append(el('p', {}, 'Source: ', link(source.link, source.citation),
        source.effective ? ` (effective ${source.effective})` : ''));
      if (source.quote) panel.append(el('p', {className: 'kn-original', textContent: '“' + source.quote + '”'}));
    }
    const page = update.profile?.p;
    const profile = link(country.url + (page ? '#page=' + page : ''), `${month(country.period)} OECD profile` + (page ? `, p. ${page}` : ''));
    panel.append(el('p', {className: 'kn-was'}, 'The ', profile,
      update.profile ? ` said: ${update.profile.v}` : ' did not state this figure.'));
    return panel;
  }

  // The figure, the profile's conditions, and the supporting text behind a toggle.
  function valueCell(item, country) {
    if (!item) return el('td', {}, el('span', {className: 'kn-value silent', textContent: 'Not stated in the profile'}));
    const cell = el('td', {}, el('span', {className: 'kn-value ' + item.k, textContent: item.v}));
    if (item.u) cell.append(el('span', {className: 'kn-updated', textContent: 'Updated',
      title: 'Newer law or guidance in the TP Radar library changes what the OECD profile says.'}));
    else if (!item.ok) cell.append(el('span', {className: 'kn-unverified', textContent: 'quote not matched',
      title: 'The supporting passage could not be found word for word in the profile; check the page.'}));
    if (item.d) cell.append(el('p', {className: 'kn-detail', textContent: item.d}));
    if (item.u) {
      const panel = updatePanel(item.u, country);
      cell.append(toggle('the source and the profile’s answer', panel), panel);
    } else if (item.q) {
      const panel = el('blockquote', {className: 'kn-quote', hidden: true, textContent: '“' + item.q + '”'});
      cell.append(toggle('the profile text', panel), panel);
    }
    return cell;
  }

  function sourceCell(country, item) {
    if (item?.u) return el('td', {className: 'kn-src'},
      ...item.u.sources.slice(0, 2).map(s => el('div', {}, link(s.link, s.citation))),
      el('div', {textContent: 'Checked ' + longDate(item.u.checked)}));
    const href = country.url + (item && item.p ? '#page=' + item.p : '');
    const text = `${month(country.period)} profile` + (item && item.p ? `, p. ${item.p}` : '');
    return el('td', {className: 'kn-src'}, el('a', {href, textContent: text, rel: 'noopener'}),
      item && item.n ? el('div', {textContent: 'Question ' + item.n}) : null);
  }

  function renderField(key) {
    const field = fields.get(key);
    const needle = fold(filter.value);
    const rows = data.countries.filter(c => !needle || fold(c.name).includes(needle) || c.code.toLowerCase() === needle)
      .filter(c => !figuresOnly.checked || c.values[key]?.k === 'figure');
    const counts = {figure: 0, rule: 0, none: 0};
    for (const c of data.countries) if (c.values[key]) counts[c.values[key].k]++;
    const updated = data.countries.filter(c => c.values[key]?.u).length;
    const silent = data.countries.length - counts.figure - counts.rule - counts.none;
    title.replaceChildren(field.label);
    summary.textContent = `${data.countries.length} jurisdictions: ${counts.figure} give a figure, ${counts.rule} state the rule without a figure, `
      + `${counts.none} say there is none, ${silent} do not address it.`
      + (updated ? ` ${updated} updated from newer law or guidance.` : '');
    table.replaceChildren(
      el('thead', {}, el('tr', {}, el('th', {className: 'kn-head', textContent: 'Jurisdiction'}),
        el('th', {textContent: field.label}), el('th', {className: 'kn-src', textContent: 'Source'}))),
      el('tbody', {}, ...rows.map(c => {
        const link = el('a', {href: '?c=' + c.code, textContent: c.name});
        link.addEventListener('click', event => { event.preventDefault(); setState({country: c.code}); });
        return el('tr', {}, el('th', {className: 'kn-head', scope: 'row'}, flag(c.code), ' ', link),
          valueCell(c.values[key], c), sourceCell(c, c.values[key]));
      })));
    if (!rows.length) table.append(el('tbody', {}, el('tr', {}, el('td', {colSpan: 3, textContent: 'No jurisdiction matches.'}))));
  }

  function renderCountry(code) {
    const country = byCode.get(code);
    title.replaceChildren(flag(code), country.name);
    const stated = Object.keys(country.values).length;
    summary.replaceChildren(`${month(country.period)} OECD profile; ${stated} of ${data.fields.length} topics addressed`
      + (country.asOf ? `; rules stated as applying from ${country.asOf}` : '') + '. ',
      el('a', {href: country.url, textContent: 'Open the profile (PDF)', rel: 'noopener'}), ' · ',
      ...(authorities[code] ? [el('a', {href: `./?c=${code}&tab=authority`, textContent: 'Tax authority'}), ' · '] : []),
      el('a', {href: `./compare.html?c=${code}`, textContent: 'Compare answers'}));
    const body = el('tbody');
    let group = '';
    for (const field of data.fields) {
      const item = country.values[field.key];
      if (figuresOnly.checked && item?.k !== 'figure') continue;
      if (field.group !== group) {
        group = field.group;
        body.append(el('tr', {className: 'kn-group'}, el('th', {colSpan: 3, textContent: group})));
      }
      const link = el('a', {href: '?f=' + field.key, textContent: field.label, title: 'Compare all jurisdictions'});
      link.addEventListener('click', event => { event.preventDefault(); setState({field: field.key}); });
      body.append(el('tr', {}, el('th', {className: 'kn-head', scope: 'row'}, link), valueCell(item, country), sourceCell(country, item)));
    }
    table.replaceChildren(el('thead', {}, el('tr', {}, el('th', {className: 'kn-head', textContent: 'Topic'}),
      el('th', {textContent: 'What the profile says'}), el('th', {className: 'kn-src', textContent: 'Source'}))), body);
  }

  // The exchange rates behind the US$ figures in the current table.
  function showRates(countries, keys) {
    const codes = new Set();
    for (const c of countries) for (const k of keys) for (const code of c.values[k]?.fx || []) codes.add(code);
    const box = $('kn-fx');
    if (!codes.size) { box.textContent = ''; return; }
    const rates = [...codes].sort().map(code => `1 US$ = ${Number(data.fx.rates[code].toPrecision(4)).toLocaleString('en-GB')} ${code}`);
    box.replaceChildren(`US$ equivalents (≈) at exchange rates of ${longDate(data.fx.asOf)} from `,
      el('a', {href: data.fx.url, textContent: data.fx.source, rel: 'noopener'}), `: ${rates.join('; ')}.`);
  }

  function render() {
    const current = state();
    fieldSelect.value = current.field || '';
    countrySelect.value = current.country || '';
    $('kn-filter').closest('label').hidden = Boolean(current.country);
    if (current.country) renderCountry(current.country); else renderField(current.field);
    showRates(current.country ? [byCode.get(current.country)] : data.countries,
      current.country ? data.fields.map(f => f.key) : [current.field]);
    document.title = (current.country ? byCode.get(current.country).name : fields.get(current.field).label) + ' · Key numbers · TP Radar';
  }

  function fillSelects() {
    fieldSelect.append(el('option', {value: '', textContent: 'Choose a topic', disabled: true}));
    let group;
    for (const field of data.fields) {
      if (!group || group.label !== field.group) fieldSelect.append(group = el('optgroup', {label: field.group}));
      group.append(el('option', {value: field.key, textContent: field.label}));
    }
    countrySelect.append(el('option', {value: '', textContent: 'Choose a jurisdiction'}),
      ...data.countries.map(c => el('option', {value: c.code, textContent: c.name})));
    fieldSelect.addEventListener('change', () => fieldSelect.value && setState({field: fieldSelect.value}));
    countrySelect.addEventListener('change', () => countrySelect.value
      ? setState({country: countrySelect.value}) : setState({field: 'cbcr_threshold'}));
  }

  async function init() {
    try {
      const response = await fetch('./data/key-numbers.json?v=3');
      if (!response.ok) throw new Error(response.status);
      data = await response.json();
    } catch {
      summary.textContent = 'The key numbers could not be loaded. Please reload the page.';
      return;
    }
    try { authorities = await (await fetch('./data/authorities.json')).json(); } catch { /* links are optional */ }
    byCode = new Map(data.countries.map(c => [c.code, c]));
    fields = new Map(data.fields.map(f => [f.key, f]));
    fillSelects();
    filter.addEventListener('input', render);
    figuresOnly.addEventListener('change', render);
    $('kn-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href); $('kn-copy').textContent = 'Link copied'; } catch { /* ignore */ }
    });
    for (const id of ['kn-controls', 'kn-tools', 'kn-scroll', 'kn-notes']) $(id).hidden = false;
    render();
  }

  init();
})();
