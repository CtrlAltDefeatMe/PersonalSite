// Turn local filing rules into dated results using the period or filing event named by each authority.
(() => {
  'use strict';
  const dates = globalThis.TPDeadlineDates;
  const categories = {
    full: 'Full documentation submitted',
    partial: 'Selected transfer pricing information submitted',
    attestation: 'Taxpayer states whether documentation is prepared',
    obligation: 'Taxpayer states whether documentation is required',
    filingConfirmation: 'Taxpayer reports a separate filing or its reference',
    adjustment: 'Taxpayer reports a pricing adjustment',
    otherQuestion: 'Other information requested',
    none: 'None of the listed requirements',
    unverified: 'Return treatment needs confirmation'
  };
  const inputs = {
    returnDue: ['statutoryDue', 'Statutory income tax return due date'],
    beforeReturnDue: ['statutoryDue', 'Statutory income tax return due date'],
    afterReturnDue: ['statutoryDue', 'Statutory filing due date'],
    afterReturnDays: ['statutoryDue', 'Statutory income tax return due date'],
    returnFiled: ['plannedFiling', 'Expected return filing date'],
    earlierFiledDays: ['plannedFiling', 'Expected return filing date (optional)'],
    groupMonths: ['groupEnd', 'Group year-end, if different from the selected period'],
    parentReturnDue: ['parentDue', 'Parent company’s statutory return due date']
  };
  function forEntity(entry, values) {
    if (values.businessType !== 'partnership' || !entry.partnership) return entry;
    return {...entry, ordinaryReturnDue: undefined, returnDateNote: undefined, forms: undefined, ...entry.partnership};
  }
  function defaultReturnDue(rule, file, values) {
    if (!rule.ordinaryReturnDue || !dates.valid(values.periodEnd)
      || !['returnDue', 'beforeReturnDue', 'afterReturnDays', 'afterReturnDue', 'returnFiled'].includes(file.kind)) return '';
    const due = rule.ordinaryReturnDue(values);
    return dates.valid(due) ? due : '';
  }
  function applicableRules(entry, values) {
    let rule = forEntity(entry, values);
    if (rule.cases?.length) {
      const choice = rule.cases.find(c => c.id === values.filingBasis) || rule.cases[0];
      rule = {...rule, ...choice};
    }
    const editions = [rule, ...(rule.versions || []).map(version => ({...rule, ...version}))];
    if (editions.length === 1) return editions;
    const known = rule.versionByEnd ? values.periodEnd : values.periodStart;
    const latest = known || values.periodEnd;
    // When only the last day is known, an edition boundary can fall inside the period.
    // Narrow the lower bound only where a country supplies a verified maximum length.
    const earliest = known || (rule.maxPeriodDays && dates.addDays(latest, 1 - rule.maxPeriodDays));
    const relevant = editions.filter((edition, i) => (!i || edition.since <= latest)
      && (!earliest || !editions[i + 1] || earliest < editions[i + 1].since));
    return relevant.length ? relevant : [rule];
  }
  function fields(entry, values) {
    const result = [];
    if (entry.partnership) result.push({
      id: 'businessType', type: 'select', label: 'Taxpayer type',
      options: [{value: 'corporation', label: 'Corporation'}, {value: 'partnership', label: 'Partnership'}]
    });
    const choices = forEntity(entry, values).cases;
    if (choices?.length) result.push({id:'filingBasis', type:'select', label:values.businessType === 'partnership' ? 'Partnership tax treatment' : 'Filing obligation',
      options:choices.map(c => ({value:c.id, label:c.label}))});
    result.push(...(entry.extraFields || []));
    for (const rule of applicableRules(entry, values)) {
      for (const file of [rule.local, rule.master]) {
        const input = inputs[file.kind];
        if (!input || result.some(field => field.id === input[0])) continue;
        const defaultDue = defaultReturnDue(rule, file, values);
        let help = 'Enter this date to show the deadline on your calendar.';
        if (defaultDue) help = 'Leave blank for the ' + (rule.returnDateLabel || 'ordinary return deadline') + ' of ' + dates.format(defaultDue) + '. Enter a confirmed date to override it.';
        if (file.kind === 'groupMonths') help = 'Leave blank to use the period end above.';
        if (file.kind === 'earlierFiledDays') help = 'Enter a date if you expect to file before the ordinary deadline shown.';
        result.push({id: input[0], label: (file.inputLabel || input[1]) + (defaultDue ? ' (if different)' : ''), type:'date', help});
      }
    }
    return result;
  }

  function deadline(file, values) {
    if (file.calendar) return file.calendar(values) || file.value;
    if (file.kind === 'text') return file.value;
    const end = values.periodEnd;
    const input = inputs[file.kind];
    const anchor = file.kind === 'groupMonths' ? values.groupEnd || end : input ? values[input[0]] : end;
    if (file.kind === 'earlierFiledDays') {
      const limit = dates.addDays(end, file.n);
      if (!limit) return 'Date outside the supported range';
      if (!anchor) return dates.format(limit) + ' (earlier if filed sooner)';
      if (!dates.valid(anchor) || anchor < end) return 'Check the filing date for this period';
      return dates.format(anchor < limit ? anchor : limit) + (anchor < limit ? ' (planned)' : '');
    }
    if (input && !anchor) {
      switch (file.kind) {
        case 'returnFiled': return 'When the return is filed';
        case 'returnDue': return 'By the statutory return due date';
        case 'beforeReturnDue': return 'Before the statutory return due date';
        case 'afterReturnDue': return file.n + ' months after the statutory filing due date';
        case 'afterReturnDays': return file.n + ' days after the statutory return due date';
        case 'parentReturnDue': return 'By the parent company’s return due date';
      }
    }
    if (!dates.valid(anchor) || (input && !['groupMonths','parentReturnDue'].includes(file.kind) && anchor < end)) {
      return 'Check the filing date for this period';
    }
    let due;
    switch (file.kind) {
      case 'returnFiled':
      case 'returnDue':
      case 'parentReturnDue': due = anchor; break;
      case 'beforeReturnDue': due = dates.addDays(anchor, -1); break;
      case 'afterReturnDays': due = dates.addDays(anchor, file.n); break;
      case 'afterReturnDue':
      case 'groupMonths':
      case 'months': due = dates.addMonths(anchor, file.n); break;
      case 'monthEnd': due = dates.endOfMonth(dates.addMonths(end, file.n)); break;
      case 'days': due = dates.addDays(end, file.n); break;
      case 'monthDay': due = dates.addMonths(end, file.n).slice(0, 8) + String(file.day).padStart(2, '0'); break;
      case 'fixed': due = [String(Number(end.slice(0, 4)) + file.offset).padStart(4, '0'),
        String(file.month).padStart(2, '0'), String(file.day).padStart(2, '0')].join('-'); break;
      default: throw new Error('Unknown deadline rule ' + file.kind);
    }
    if (!dates.valid(due)) return 'Date outside the supported range';
    if (file.adjust) {
      const adjusted = file.adjust(due);
      if (!dates.valid(adjusted)) return dates.format(due) + ' (confirm the working-day adjustment)';
      due = adjusted;
    }
    if (file.kind === 'groupMonths' && !values.groupEnd) return dates.format(due) + ' (assuming the same group year-end)';
    return dates.format(due) + (file.kind === 'returnFiled' ? ' (planned)' : '');
  }

  function results(rule, values) {
    const end = values.periodEnd;
    const start = values.periodStart;
    const sources = rule.sources;
    if (!dates.valid(end) || (start && (!dates.valid(start) || start > end))) {
      return [{title: 'Tax period', value: 'Enter a valid period', detail: '', sources}];
    }
    const beforeStart = rule.since && (rule.versionByEnd ? end : start || end) < rule.since;
    const beforeEnd = rule.sinceEnd && end < rule.sinceEnd;
    // An undated current rule is insufficient evidence to assign a historical deadline.
    if (beforeStart || beforeEnd || (!rule.since && !rule.sinceEnd && end < '2026-01-01')) {
      return [{title: 'Earlier period', value: 'Check the rules for this period',
        detail: 'The sources reviewed for this entry do not establish the applicable deadlines and return requirements for the selected period.', sources}];
    }
    const condition = rule.since && !start ? 'These rules apply to periods ' + (rule.versionByEnd ? 'ending' : 'starting')
      + ' on or after ' + dates.format(rule.since) + '. ' : '';
    const rows = [['Local file', rule.local], ['Master file', rule.master]].map(([name, file]) => {
      const title = file.kind === 'text' && !file.calendar ? name : name + ' · if required';
      const input = inputs[file.kind]?.[0];
      const defaultDue = !(input && values[input]) && defaultReturnDue(rule, file, values);
      if (!defaultDue) return {title, value: deadline(file, values), detail: file.detail, sources: file.sources || sources};
      // Tied to actual filing: show the latest ordinary filing date. Filing earlier brings it forward.
      if (file.kind === 'returnFiled') return {title, value: dates.format(defaultDue) + ' (latest: ' + (rule.returnDateLabel || 'ordinary return due date') + ')',
        detail: [file.detail, rule.returnDateLabel ? '' : 'The date shown is the ordinary due date of the return, the latest date it can be filed without an extension.',
          'If the return is filed earlier, the file is due on that earlier date.', rule.returnDateNote].filter(Boolean).join(' '),
        sources: [...(file.sources || sources), rule.returnDateSource]};
      const value = deadline(file, {...values, statutoryDue: defaultDue});
      return {title, value: value + ' (' + (rule.returnDateLabel || 'ordinary date') + ')', detail: [file.detail, rule.returnDateNote].filter(Boolean).join(' '),
        sources: [...(file.sources || sources), rule.returnDateSource]};
    });
    for (const form of rule.forms || []) {
      const due = form.kind === 'returnDue' && !values.statutoryDue && defaultReturnDue(rule, form, values);
      const value = due ? dates.format(due) + ' (with the return)' : form.kind === 'returnDue' ? 'With the corporate tax return' : deadline(form, values);
      rows.push({title: 'TP form: ' + form.name, value, detail: form.detail, sources: due ? [...form.sources, rule.returnDateSource] : form.sources});
    }
    rows.push({title: 'When these rules apply', value: '', detail: condition + rule.scope, sources});
    for (const filing of rule.filing) {
      const other = ['obligation', 'filingConfirmation', 'adjustment', 'otherQuestion'].includes(filing.type);
      rows.push({title: other ? 'Other question on the return' : 'Income tax return', otherReturnQuestion: other,
        value: filing.value || categories[filing.type], detail: filing.detail, sources: filing.sources || sources});
    }
    if (rule.professional) rows.push({title: 'Outside accountant or adviser', value: '', detail: rule.professional, sources: rule.professionalSources || sources});
    if (rule.other) rows.push({title: 'Separate annual filing', value: '', detail: rule.other, sources: rule.otherSources || sources});
    if (rule.request) rows.push({title: 'If the authority asks for records', disclosure: true, value: '',
      detail: rule.request, sources: rule.requestSources || sources});
    return rows;
  }
  function calculate(entry, values) {
    const rules = applicableRules(entry, values);
    if (rules.length === 1) return results(rules[0], values);
    return rules.flatMap((rule, i) => {
      const next = rules[i + 1];
      const period = i === 0 ? 'Periods starting before ' + dates.format(next.since)
        : 'Periods starting ' + dates.format(rule.since) + (next ? ' through ' + dates.format(dates.addDays(next.since, -1)) : ' or later');
      return results(rule, values).map(row => ({...row, title: row.title + ' · ' + period}));
    });
  }

  // Separate transfer pricing forms and disclosures with their own date (corporations, year-end based).
  // Mostly taken from advisory-firm summaries (PwC Worldwide Tax Summaries, Grant Thornton, Deloitte, EY), checked 10 Dec 2026.
  const pwc = (country, slug) => ({label: 'PwC Worldwide Tax Summaries · ' + country + ' (secondary source)', url: 'https://taxsummaries.pwc.com/' + slug});
  const firmNote = ' Date taken from advisory-firm summaries; check the tax authority’s current instructions.';
  const separateForms = {
    AE: [{name: 'Transfer pricing disclosure form', kind: 'returnDue', detail: 'Filed with the corporate tax return where related-party or connected-person transactions exceed the FTA thresholds.', sources: [pwc('United Arab Emirates', 'united-arab-emirates/corporate/group-taxation')]}],
    AR: [{name: 'Form F.2668 (international transactions return)', kind: 'text', value: 'Days 23–27 of the sixth month after year-end', calendar: v => globalThis.TPDeadlineArDate(v, 6, 23), detail: 'Filed with the transfer pricing study (F.4501), on the day set by the last CUIT digit (0/1 → 23 … 8/9 → 27). RG 5903/2026 applies to fiscal years starting on or after 1 October 2026 and may change the dates.', sources: [pwc('Argentina', 'argentina/corporate/group-taxation'), {label: 'CPCE Córdoba · transfer pricing due dates, May 2026', url: 'https://web.cpcecba.org.ar/las-claves-de-la-semana-vencen-obligaciones-de-precios-de-transferencia-10/'}]}],
    CL: [{name: 'Form 1907 (annual transfer pricing return)', kind: 'fixed', month: 6, day: 30, offset: 1, adjust: d => previousWeekday(d), detail: 'Annual sworn return on transactions with related parties abroad, due on the last working day of June. The SII has extended June deadlines in recent years; check its calendar.', sources: [{label: 'SII · Resolution 101/2020', url: 'https://www.sii.cl/normativa_legislacion/resoluciones/2020/reso101.pdf#page=3'}]}],
    CN: [{name: 'Annual related-party transaction reporting forms', kind: 'monthEnd', n: 5, detail: 'The related-party reporting forms are filed with the annual enterprise income tax reconciliation return, within five months after year-end.', sources: [pwc('China', 'peoples-republic-of-china/corporate/group-taxation')]}],
    CO: [{name: 'Form 120 (transfer pricing informative return)', kind: 'text', value: 'September of the following year (7th–16th business day, by NIT)', detail: 'The informative return is due on the date set in the annual tax calendar by the last digit of the taxpayer’s NIT, normally between the 7th and 16th business day of September. The master file is due on the same day.', sources: [{label: 'Grant Thornton · Transfer pricing guide, Colombia (secondary source)', url: 'https://www.grantthornton.global/en/insights/articles/transfer-pricing---Colombia/'}]}],
    ES: [{name: 'Form 232 (related-party and tax-haven return)', kind: 'monthEnd', n: 11, detail: 'Filed during the month following the ten months after the tax period ends: in November for a calendar year. The date shown is the last day of that month.', sources: [pwc('Spain', 'spain/corporate/group-taxation')]}],
    FR: [{name: 'Form 2257 (simplified transfer pricing return)', kind: 'text', value: 'Six months after the return deadline (about mid-November for a calendar year)', detail: 'Companies meeting the article 223 quinquies B thresholds file Form 2257 electronically within six months after the deadline for the corporate income tax return.', sources: [pwc('France', 'france/corporate/group-taxation')]}],
    GR: [{name: 'Transfer pricing summary information table', kind: 'returnDue', detail: 'Submitted electronically with the corporate income tax return.', sources: [pwc('Greece', 'greece/corporate/group-taxation')]}],
    ID: [{name: 'Related-party disclosure forms (CIT return attachments)', kind: 'monthEnd', n: 4, detail: 'Related-party transaction disclosures and a summary of the master file and local file are attached to the corporate income tax return, due four months after year-end.', sources: [pwc('Indonesia', 'indonesia/corporate/tax-administration')]}],
    IL: [{name: 'Form 1385 (international transactions declaration)', kind: 'returnDue', detail: 'Attached to the company’s annual return. Form 1585 (country-by-country information) may also apply.', sources: [pwc('Israel', 'israel/corporate/tax-administration')]}],
    KR: [{name: 'International transaction statements', kind: 'monthEnd', n: 6, detail: 'The comprehensive statement of international transactions and related schedules are due within six months after the end of the month in which the fiscal year ends.', sources: [pwc('South Korea', 'republic-of-korea/corporate/group-taxation')]}],
    MX: [{name: 'Related-party information return (DIM Annex 9)', kind: 'fixed', month: 5, day: 15, offset: 1, adjust: d => dates.nextWeekday(d), detail: 'Information return on transactions with foreign related parties under ISR article 76 X, due by 15 May of the following year (next working day after a weekend).', sources: [pwc('Mexico', 'mexico/corporate/group-taxation')]}],
    PL: [{name: 'TPR form (transfer pricing information)', kind: 'monthEnd', n: 11, detail: 'Filed electronically by the end of the eleventh month after year-end. It includes the statement that the local transfer pricing documentation was prepared.', sources: [pwc('Poland', 'poland/corporate/group-taxation')]}],
    SA: [{name: 'Controlled transactions disclosure form', kind: 'days', n: 120, detail: 'Filed with the Zakat or income tax return within 120 days after year-end, together with an auditor’s affidavit.', sources: [pwc('Saudi Arabia', 'saudi-arabia/corporate/group-taxation')]}],
    SG: [{name: 'Form for reporting related-party transactions', kind: 'returnDue', detail: 'Filed with Form C where related-party transactions in the year exceed SGD 15 million.', sources: [{label: 'Grant Thornton · Transfer pricing guide, Singapore (secondary source)', url: 'https://www.grantthornton.global/en/insights/articles/transfer-pricing---Singapore/'}]}],
    TH: [{name: 'Transfer pricing disclosure form', kind: 'days', n: 158, adjust: d => dates.nextWeekday(d), detail: 'Filed with the corporate income tax return within 150 days after year-end, or 158 days when filed online (the later date is shown), where revenue exceeds THB 200 million.', sources: [pwc('Thailand', 'thailand/corporate/group-taxation')]}],
    TR: [{name: 'Transfer pricing, controlled foreign corporation and thin capitalisation form', kind: 'returnDue', detail: 'Attached to the corporate income tax return.', sources: [pwc('Türkiye', 'turkiye/corporate/group-taxation')]}],
    UA: [{name: 'Report on controlled transactions', kind: 'fixed', month: 10, day: 1, offset: 1, adjust: d => dates.nextWeekday(d), detail: 'Due by 1 October of the year after the reporting year, together with the notification of participation in an international group.', sources: [pwc('Ukraine', 'ukraine/corporate/group-taxation')]}],
    VN: [{name: 'Related-party transaction declaration (with the CIT finalisation return)', kind: 'monthEnd', n: 3, detail: 'Filed with the annual corporate income tax finalisation return, by the last day of the third month after year-end. Decree 255/2026 replaced Decree 20/2025 from 1 July 2026.', sources: [pwc('Vietnam', 'vietnam/corporate/tax-administration')]}]
  };
  const previousWeekday = iso => { const day = new Date(iso + 'T00:00:00Z').getUTCDay(); return day === 6 ? dates.addDays(iso, -1) : day === 0 ? dates.addDays(iso, -2) : iso; };
  for (const [code, list] of Object.entries(separateForms)) {
    if (globalThis.TPDeadlineCatalog[code]) globalThis.TPDeadlineCatalog[code].forms = list.map(form => ({...form, detail: form.detail + firmNote}));
  }
  for (const [code, entry] of Object.entries(globalThis.TPDeadlineCatalog)) {
    globalThis.TPDeadlineRules[code] = {name: entry.name, fields: v => fields(entry, v), calculate: v => calculate(entry, v)};
  }
})();
