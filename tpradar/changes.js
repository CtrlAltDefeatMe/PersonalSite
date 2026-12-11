'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const countrySelect = $('ch-country'), kindSelect = $('ch-kind'), list = $('ch-list'), status = $('ch-status');
  const PAGE = 60;
  const INTL = new Set(['OECD', 'UN', 'EU']);
  let data, names, shown = PAGE;

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    for (const child of children) if (child != null) node.append(child);
    return node;
  };
  const longDate = day => {
    const [y, m, d] = day.split('-').map(Number);
    const options = {year: 'numeric', timeZone: 'UTC', ...(m ? {month: d ? 'short' : 'long'} : {}), ...(d ? {day: 'numeric'} : {})};
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1)).toLocaleDateString('en-GB', options);
  };
  const monthLabel = day => day.length >= 7 ? longDate(day.slice(0, 7)) : day.slice(0, 4);
  const flag = code => INTL.has(code) ? null
    : el('img', {src: `./assets/flags/${code.toLowerCase()}.svg`, alt: '', width: 16, height: 12, loading: 'lazy'});

  function kindOf(item) {
    if (INTL.has(item.country)) return 'intl';
    if (item.group === 'Treaty') return 'treaty';
    if (item.group === 'Statute' || item.group === 'Regulation') return 'law';
    return 'guidance';
  }

  function state() {
    const params = new URLSearchParams(location.search);
    const c = (params.get('c') || '').toUpperCase();
    const k = params.get('k') || '';
    return {country: names.has(c) ? c : '', kind: ['law', 'guidance', 'treaty', 'intl'].includes(k) ? k : ''};
  }

  function setState() {
    const params = new URLSearchParams();
    if (countrySelect.value) params.set('c', countrySelect.value);
    if (kindSelect.value) params.set('k', kindSelect.value);
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
    shown = PAGE;
    render();
  }

  // Same day, jurisdiction, publisher and kind: one entry listing the documents (e.g. ten provisions of one act).
  function groups(items) {
    const out = [];
    for (const item of items) {
      const last = out[out.length - 1];
      if (last && last[0].date === item.date && last[0].country === item.country
          && last[0].publisher === item.publisher && last[0].kind === item.kind) last.push(item);
      else out.push([item]);
    }
    return out;
  }

  function meta(item, count) {
    const kindClass = item.kind === 'Revised' ? 'revised' : item.kind === 'Version dated' ? 'version' : '';
    return el('div', {className: 'ch-meta'},
      el('span', {className: 'ch-country'}, flag(item.country), names.get(item.country) || item.country),
      el('span', {className: 'ch-kind ' + kindClass, textContent: `${item.kind} ${longDate(item.date)}`}),
      el('span', {textContent: count > 1 ? `${item.publisher} · ${count} documents` : [item.type, item.publisher].filter(Boolean).join(' · ')}));
  }

  const docLink = (item, className) => el('a', {className, href: `./library.html?doc=${encodeURIComponent(item.id)}`, textContent: item.title});

  function entry(group) {
    const [first] = group;
    if (group.length === 1) {
      return el('article', {className: 'ch-item'}, meta(first, 1), docLink(first, 'ch-title'),
        first.citation ? el('div', {className: 'ch-sub', textContent: first.citation}) : null,
        first.summary ? el('p', {className: 'ch-summary', textContent: first.summary}) : null);
    }
    return el('article', {className: 'ch-item'}, meta(first, group.length),
      el('ul', {className: 'ch-group-list'}, ...group.map(item => el('li', {}, docLink(item, ''),
        item.citation ? el('span', {className: 'ch-sub', textContent: '· ' + item.citation}) : null))));
  }

  function render() {
    const {country, kind} = state();
    countrySelect.value = country;
    kindSelect.value = kind;
    const items = data.items.filter(i => (!country || i.country === country) && (!kind || kindOf(i) === kind));
    const all = groups(items);
    const visible = all.slice(0, shown);
    const nodes = [];
    let month = '';
    for (const group of visible) {
      const label = monthLabel(group[0].date);
      if (label !== month) nodes.push(el('h2', {className: 'ch-month', textContent: month = label}));
      nodes.push(entry(group));
    }
    if (!items.length) nodes.push(el('p', {textContent: 'Nothing in the last 24 months for this choice.'}));
    if (all.length > shown) {
      const more = el('button', {type: 'button', className: 'ch-more', textContent: `Show more (${all.length - shown} left)`});
      more.addEventListener('click', () => { shown += PAGE; render(); });
      nodes.push(more);
    }
    list.replaceChildren(...nodes);
    const rss = $('ch-rss');
    rss.href = country ? `./feeds/${country.toLowerCase()}.xml` : './feeds/all.xml';
    $('ch-rss-label').textContent = country ? `RSS feed for ${names.get(country)}` : 'RSS feed';
    const scope = country ? names.get(country) : 'all jurisdictions';
    status.textContent = `${items.length} document${items.length === 1 ? '' : 's'} for ${scope} since ${longDate(data.since)}. `
      + (data.lastRun ? `TP Radar last ran its full source check on ${longDate(data.lastRun)}` : '')
      + (data.lastCollected && data.lastCollected > (data.lastRun || '') ? ` and last added documents on ${longDate(data.lastCollected)}` : '')
      + '; anything published since may not be listed yet.';
    document.title = (country ? `What's new: ${names.get(country)}` : "What's new") + ' · TP Radar';
  }

  async function init() {
    try {
      const response = await fetch('./data/changes.json?v=1');
      if (!response.ok) throw new Error(response.status);
      data = await response.json();
    } catch {
      status.textContent = 'The list could not be loaded. Please reload the page.';
      return;
    }
    names = new Map(data.countries.map(c => [c.code, c.name]));
    countrySelect.append(...data.countries.map(c => el('option', {value: c.code, textContent: c.name})));
    countrySelect.addEventListener('change', setState);
    kindSelect.addEventListener('change', setState);
    $('ch-controls').hidden = false;
    $('ch-notes').hidden = false;
    render();
  }

  init();
})();
