(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const SHOW = 8;
  const form = $('txn-form'), typeSel = $('txn-type'), aSel = $('txn-a'), bSel = $('txn-b');
  const status = $('txn-status'), results = $('txn-results');
  let data, disputes = null;

  const name = code => (data.jurisdictions.find(j => j.code === code) || {name: {OECD: 'OECD', UN: 'United Nations', EU: 'European Union'}[code] || code}).name;
  const typeLabel = key => (data.types.find(t => t.key === key) || {}).label || key;
  const fmtDate = d => {
    if (!d) return '';
    const parts = d.split('-');
    if (parts.length < 3) return parts[0];
    return new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
  };

  function item(doc) {
    const rel = doc.r === 'core' ? '<span class="txn-badge">Core</span>' : '<span class="txn-badge related">Related</span>';
    const other = doc.x.filter(t => t !== typeSel.value).map(typeLabel);
    const earlier = doc.earlier || [];
    const series = earlier.length ? `<details class="txn-earlier"><summary>${earlier.length} earlier edition${earlier.length > 1 ? 's' : ''}</summary><ul>` +
      earlier.map(e => `<li><a href="./library.html?doc=${encodeURIComponent(e.id)}">${esc(e.t)}</a></li>`).join('') + '</ul></details>' : '';
    return `<li><a class="txn-title" href="./library.html?doc=${encodeURIComponent(doc.id)}">${esc(doc.t)}</a>
      <div class="txn-meta">${rel}${doc.sr ? `<span>Latest in series: ${esc(doc.sr)}</span>` : `<span>${esc(doc.k)}</span>`}${doc.ci && doc.ci !== doc.t ? `<span>${esc(doc.ci)}</span>` : ''}${doc.d ? `<span>${esc(fmtDate(doc.d))}</span>` : ''}${other.length ? `<span>Also: ${esc(other.join(', '))}</span>` : ''}${aged(doc) ? `<span class="txn-aged">Issued ${esc(doc.d.slice(0, 4))}: check it still applies</span>` : ''}</div>
      ${doc.u ? `<p>${esc(doc.u)}</p>` : ''}${series}</li>`;
  }

  // Keep one entry per recurring series (the newest), with the older editions attached to it.
  const newest = (a, b) => (b.d || '').localeCompare(a.d || '') || b.t.localeCompare(a.t, 'en', {numeric: true});
  function collapse(docs) {
    const groups = new Map();
    docs.filter(d => d.sr).forEach(d => groups.set(d.sr, [...(groups.get(d.sr) || []), d]));
    const lead = new Map([...groups].map(([name, members]) => {
      const [first, ...rest] = [...members].sort(newest);
      return [name, {...first, earlier: rest}];
    }));
    const out = [];
    for (const d of docs) {
      if (!d.sr) out.push(d);
      else if (lead.has(d.sr)) { out.push(lead.get(d.sr)); lead.delete(d.sr); }
    }
    return out;
  }

  function list(docs, id) {
    if (!docs.length) return '';
    const first = docs.slice(0, SHOW).map(item).join('');
    const rest = docs.slice(SHOW).map(item).join('');
    return `<ul class="txn-list" id="${id}">${first}${rest ? `<template>${rest}</template>` : ''}</ul>` +
      (rest ? `<button type="button" class="txn-more" data-list="${id}">Show ${docs.length - SHOW} more</button>` : '');
  }

  // Words in a title or citation that show a document is about the chosen type (several languages).
  const TITLE_WORDS = {
    tangible_goods: /goods|distribut|manufactur|commodit|maquila|toll|inventor|waren|marchandises|mercanc|bienes/i,
    intangible_license: /intangib|licen[cs]|royalt|immateri|incorporel|intangibles|regalía|lizenz/i,
    intangible_sale: /intangib|restructur|funktionsverlagerung|hard-to-value|immateri|transfer of functions/i,
    services: /service|dienstleist|prestations?|servicios|serviços|management fee/i,
    cost_sharing: /cost.?sharing|cost contribution|kostenumlage|cca\b|buy-in/i,
    loans: /loan|financ|interest|darlehen|zins|prêt|intérêt|préstamo|interes|thin cap|cash pool/i,
    guarantees: /guarant|bürgschaft|garant|financ/i};
  // Guidance issued more than 15 years ago without a recorded status may no longer apply (laws are consolidated, so exempt).
  const cutoff = `${new Date().getFullYear() - 15}-01-01`;
  const aged = doc => doc.d && doc.d < cutoff && !/statute|regulation|ordinance|law|treaty/i.test(doc.k) ? 1 : 0;
  const named = (doc, type) => TITLE_WORDS[type].test(doc.t + ' ' + doc.ci) ? 0 : 1;
  // Recent before old, then title names the type, then core before related, then documents focused on fewer types, then newest.
  const rank = type => (a, b) => aged(a) - aged(b) || named(a, type) - named(b, type) || (a.r === 'core' ? 0 : 1) - (b.r === 'core' ? 0 : 1) ||
    Math.min(a.x.length, 4) - Math.min(b.x.length, 4) || (b.d || '').localeCompare(a.d || '') ||
    b.t.localeCompare(a.t, 'en', {numeric: true});

  function section(title, sub, codes, type, key) {
    const docs = data.documents.filter(d => codes.includes(d.c) && d.k !== 'Treaty');  // treaties have their own section
    const rules = docs.filter(d => !d.j), rulings = docs.filter(d => d.j);
    const specific = collapse(rules.filter(d => d.x.includes(type)).sort(rank(type)));
    const general = collapse(rules.filter(d => d.s === 'general' && !d.x.includes(type)).sort(rank(type)));
    const cases = collapse(rulings.filter(d => d.x.includes(type)).sort(rank(type)));
    let html = `<section class="txn-section"><h2>${esc(title)}</h2><p class="txn-sub">${sub}</p>`;
    html += specific.length ? list(specific, key + '-s')
      : `<p class="txn-none">No laws or guidance in TP Radar deal specifically with ${esc(typeLabel(type).toLowerCase())}.</p>`;
    if (general.length) {
      html += `<details class="txn-general"><summary>General transfer pricing rules (${general.length})</summary>${list(general, key + '-g')}</details>`;
    }
    if (cases.length) {
      html += `<details class="txn-general"><summary>Rulings and case examples (${cases.length})</summary><p class="txn-sub">Advance pricing agreement summaries, advice memoranda and rulings on individual taxpayers’ facts.</p>${list(cases, key + '-r')}</details>`;
    }
    return html + '</section>';
  }

  function treaty(a, b) {
    const pair = [a, b].sort().join();
    // Income tax treaties first; shipping, air transport and information-exchange agreements after.
    const found = data.treaties.filter(t => t.p.join() === pair).sort((x, y) => x.n - y.n || x.t.localeCompare(y.t));
    let html = `<section class="txn-section"><h2>Tax treaty</h2><p class="txn-sub">Article 9 (associated enterprises) and the mutual agreement article govern corresponding adjustments and dispute resolution between ${esc(name(a))} and ${esc(name(b))}.</p>`;
    if (!found.length) return html + `<p class="txn-none">TP Radar has no treaty between ${esc(name(a))} and ${esc(name(b))}. There may be none, or it is not yet collected.</p></section>`;
    const main = found.find(t => !t.n);
    return html + features(a, b, main) + '<ul class="txn-list">' + found.map(t => `<li><a class="txn-title" href="./${esc(t.page)}">${esc(t.t)}</a>${t.n ? '<div class="txn-meta"><span>Limited-scope agreement</span></div>' : ''}</li>`).join('') + '</ul></section>';
  }

  // OECD MAP statistics per treaty partner (data/dispute-pairs.json): what each side reports about the other.
  function mapCaseload(a, b) {
    const side = (from, to) => {
      const r = disputes?.pairs?.[from]?.[to];
      if (!r) return null;
      const n = v => v == null ? '–' : v.toLocaleString('en-GB');
      const tp = r.tp, other = r.other;
      const parts = [];
      if (tp) parts.push(`${n(tp[3])} transfer pricing case${tp[3] === 1 ? '' : 's'} pending (${n(tp[1])} started, ${n(tp[2])} closed${tp[4] != null ? `, ${n(tp[4])} months on average to close` : ''})`);
      if (other) parts.push(`${n(other[3])} other pending`);
      return `${esc(name(from))} reports, for ${esc(r.y)}: ${esc(parts.join('; '))}. <a href="./dispute-stats.html?c=${from}">${esc(name(from))} statistics</a>`;
    };
    const same = (x, y) => x && y && x.y === y.y && JSON.stringify([x.tp, x.other]) === JSON.stringify([y.tp, y.other]);
    // Both authorities usually report the same, matched figures for the pair; show them once.
    const lines = same(disputes?.pairs?.[a]?.[b], disputes?.pairs?.[b]?.[a])
      ? [side(a, b).replace(`${esc(name(a))} reports`, `${esc(name(a))} and ${esc(name(b))} both report`) +
         ` · <a href="./dispute-stats.html?c=${b}">${esc(name(b))} statistics</a>`]
      : [side(a, b), side(b, a)].filter(Boolean);
    if (!lines.length) return '';
    return lines.join('<br>') + '<br><span class="txn-ref">OECD MAP statistics, cases with this treaty partner. Jurisdictions list partners separately only where they have enough cases.</span>';
  }

  // Dispute resolution at a glance: what the treaty text says, plus EU channels and APA programmes.
  const MLI_URL = 'https://www.oecd.org/en/data/tools/beps-mli-matching-database.html';
  function features(a, b, main) {
    const f = main?.f;
    const ref = art => art ? ` <span class="txn-ref">${esc(art)}</span>` : '';
    const yesNo = (answer, yes, no) => {
      const v = (answer || '').toLowerCase();
      if (v.startsWith('yes')) return `<span class="txn-yes">${yes}</span>`;
      if (v.startsWith('no')) return v.startsWith('not found') ? '<span class="txn-unk">Not found in the text</span>' : `<span class="txn-no">${no}</span>`;
      return esc(answer || '–');
    };
    const arb = answer => ({mandatory: '<span class="txn-yes">Mandatory arbitration</span>', voluntary: '<span class="txn-part">Voluntary only (both authorities must agree)</span>',
      no: '<span class="txn-no">No arbitration clause</span>', 'not found': '<span class="txn-unk">Not found in the text</span>'})[(answer || '').toLowerCase().replace(/^no\b(?! found).*/, 'no')] || esc(answer || '–');
    const limit = answer => /^not found/i.test(answer) ? '<span class="txn-unk">Not found in the text</span>' : /^none/i.test(answer) ? 'No time limit stated' : esc(answer[0].toUpperCase() + answer.slice(1));
    const rows = [];
    const m = main?.m, applies = m?.status?.startsWith('Applies');
    if (m) rows.push(['BEPS Multilateral Instrument (MLI)', (applies ? '<span class="txn-yes">' : '<span class="txn-unk">') + esc(m.status.split(':')[0]) + '</span>:' + esc(m.status.slice(m.status.indexOf(':') + 1))]);
    const mli = key => applies && m[key] ? `<div class="txn-mli">${esc(m[key])}</div>` : '';
    const treatyText = (value, key) => f ? value : '<span class="txn-unk">Treaty text not read</span>';
    if (f || applies) {
      rows.push(['Corresponding adjustment (Art. 9(2) type)', treatyText(f && yesNo(f.ca[0], 'Yes', 'No: no obligation to adjust') + ref(f.ca[1])) + mli('ca')]);
      rows.push(['Time limit to request MAP', treatyText(f && limit(f.map[0]) + ref(f.map[1])) + mli('map')]);
      rows.push(['MAP agreement implemented despite domestic time limits', treatyText(f && yesNo(f.impl[0], 'Yes', 'No') + ref(f.impl[1])) + mli('impl')]);
      rows.push(['Arbitration', treatyText(f && arb(f.arb[0]) + ref(f.arb[1])) + mli('arb')]);
      if (f?.o) rows.push(['Also in these articles', esc(f.o)]);
    }
    if (data.eu.includes(a) && data.eu.includes(b))
      rows.push(['EU dispute resolution', '<span class="txn-yes">Available</span>: EU Arbitration Convention (90/436/EEC) and Dispute Resolution Directive (EU) 2017/1852, in addition to the treaty']);
    const apa = c => data.apa[c] ? `${esc(name(c))}: ${esc(data.apa[c])}` : `${esc(name(c))}: not recorded`;
    if (data.apa[a] || data.apa[b])
      rows.push(['APA programmes', apa(a) + '<br>' + apa(b) + '<br><span class="txn-ref">A bilateral APA needs both authorities to take part. <a href="./?c=' + a + '&tab=authority">' + esc(name(a)) + '</a> · <a href="./?c=' + b + '&tab=authority">' + esc(name(b)) + '</a></span>']);
    const caseload = mapCaseload(a, b);
    if (caseload) rows.push(['MAP cases between the two', caseload]);
    if (!rows.length) return '';
    const mliSource = m ? ` MLI rows are derived from the OECD <a href="${MLI_URL}" rel="noopener" target="_blank">BEPS MLI Matching Database</a> (status as of ${esc(m.asOf)}): each side's choices on Articles 16, 17 and Part VI. Reservations that narrow the scope of arbitration and entry-into-effect dates for a given tax year are not shown; the MLI's text and each side's MLI position govern.` : '';
    const source = (f
      ? `Treaty answers were read from the text of the ${esc(main.t)} and its protocols in TP Radar with the help of an AI model, and may contain errors. Check the treaty article before relying on an answer.`
      : main ? 'The treaty text could not be read automatically for these points; open the treaty below.' : '') + mliSource;
    return `<table class="txn-features"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>` +
      (source ? `<p class="txn-current">${source}</p>` : '');
  }

  function profiles(a, b, type) {
    const keys = data.profileKeys[type] || [];
    const have = [a, b].filter(c => data.profiles[c]);
    if (!keys.length || !have.length) return '';
    const head = have.map(c => `<th>${esc(name(c))} <span class="txn-meta">(${esc(data.profiles[c].period)})</span></th>`).join('');
    const rows = keys.map(k => `<tr><td>${esc(data.profileLabels[k] || k)}</td>${have.map(c => {
      const ans = data.profiles[c].a[k];
      return `<td>${ans ? `<a href="${esc(data.profiles[c].url)}#page=${ans.page}">${esc(ans.value)}</a>` : '–'}</td>`;
    }).join('')}</tr>`).join('');
    return `<section class="txn-section"><h2>OECD country profiles</h2><p class="txn-sub">What each jurisdiction told the OECD. Answers may predate newer rules listed above. <a href="./compare.html?c=${have.join(',')}">Compare in full</a></p>
      <table class="txn-profile"><thead><tr><th>Question</th>${head}</tr></thead><tbody>${rows}</tbody></table></section>`;
  }

  function render() {
    const type = typeSel.value, a = aSel.value, b = bSel.value;
    if (!type || !a || !b) { results.innerHTML = ''; status.textContent = 'Choose a transaction type and two jurisdictions.'; return; }
    if (a === b) { results.innerHTML = ''; status.textContent = 'Choose two different jurisdictions.'; return; }
    status.textContent = '';
    const orgs = ['OECD', 'UN'].concat(data.eu.includes(a) || data.eu.includes(b) ? ['EU'] : []);
    results.innerHTML =
      `<p class="txn-summary"><strong>${esc(typeLabel(type))}</strong> between <strong>${esc(name(a))}</strong> and <strong>${esc(name(b))}</strong>, assuming a current transaction</p>` +
      `<p class="txn-current">Documents recorded as superseded, revoked or obsolete, and earlier editions of guidance, are left out. Recurring rate notices show only the latest edition. Older guidance without a recorded status is marked: confirm it still applies before relying on it.</p>` +
      section(name(a), `Domestic law and tax authority guidance of ${esc(name(a))}.`, [a], type, 'a') +
      section(name(b), `Domestic law and tax authority guidance of ${esc(name(b))}.`, [b], type, 'b') +
      treaty(a, b) +
      section('International guidance', orgs.includes('EU') ? 'OECD, United Nations and EU material.' : 'OECD and United Nations material.', orgs, type, 'i') +
      profiles(a, b, type);
    const url = new URL(location.href);
    url.search = new URLSearchParams({type, a, b}).toString();
    history.replaceState(null, '', url);
    document.title = `${typeLabel(type)}: ${name(a)} – ${name(b)} · TP Radar`;
  }

  results.addEventListener('click', event => {
    const button = event.target.closest('.txn-more');
    if (!button) return;
    const ul = $(button.dataset.list), tpl = ul.querySelector('template');
    ul.append(tpl.content); tpl.remove(); button.remove();
  });
  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  [typeSel, aSel, bSel].forEach(sel => sel.addEventListener('change', () => { if (typeSel.value && aSel.value && bSel.value) render(); }));
  $('txn-swap').addEventListener('click', () => { [aSel.value, bSel.value] = [bSel.value, aSel.value]; render(); });

  fetch('./data/dispute-pairs.json').then(r => r.ok ? r.json() : null).catch(() => null)
    .then(json => { disputes = json; if (disputes && data && typeSel.value && aSel.value && bSel.value) render(); });
  fetch('./data/transactions.json?v=' + (document.documentElement.dataset.v || '1'))
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(json => {
      data = json;
      typeSel.insertAdjacentHTML('beforeend', data.types.map(t => `<option value="${t.key}">${esc(t.label)}</option>`).join(''));
      const opts = data.jurisdictions.map(j => `<option value="${j.code}">${esc(j.name)}</option>`).join('');
      aSel.insertAdjacentHTML('beforeend', opts); bSel.insertAdjacentHTML('beforeend', opts);
      const p = new URLSearchParams(location.search);
      const valid = (sel, v) => [...sel.options].some(o => o.value === v) ? v : '';
      typeSel.value = valid(typeSel, p.get('type') || ''); aSel.value = valid(aSel, (p.get('a') || '').toUpperCase());
      bSel.value = valid(bSel, (p.get('b') || '').toUpperCase());
      form.hidden = false;
      render();
    })
    .catch(() => { status.textContent = 'The transaction data could not be loaded. Please reload the page.'; });
})();
