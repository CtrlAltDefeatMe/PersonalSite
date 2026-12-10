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
    return {...entry, ordinaryReturnDue: undefined, returnDateNote: undefined, ...entry.partnership};
  }
  function defaultReturnDue(rule, file, values) {
    if (!rule.ordinaryReturnDue || !dates.valid(values.periodEnd)
      || !['returnDue', 'beforeReturnDue', 'afterReturnDays', 'afterReturnDue'].includes(file.kind)) return '';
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
        if (defaultDue) help = 'Leave blank for the ordinary return deadline of ' + dates.format(defaultDue) + '. Enter a confirmed date to override it.';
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
      const defaultDue = !values.statutoryDue && defaultReturnDue(rule, file, values);
      if (!defaultDue) return {title, value: deadline(file, values), detail: file.detail, sources: file.sources || sources};
      const value = deadline(file, {...values, statutoryDue: defaultDue});
      return {title, value: value + ' (ordinary date)', detail: [file.detail, rule.returnDateNote].filter(Boolean).join(' '),
        sources: [...(file.sources || sources), rule.returnDateSource]};
    });
    rows.push({title: 'When these rules apply', value: '', detail: condition + rule.scope, sources});
    for (const filing of rule.filing) {
      const other = ['obligation', 'filingConfirmation', 'adjustment', 'otherQuestion'].includes(filing.type);
      rows.push({title: other ? 'Other question on the return' : 'Income tax return', otherReturnQuestion: other,
        value: filing.value || categories[filing.type], detail: filing.detail, sources: filing.sources || sources});
    }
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
  for (const [code, entry] of Object.entries(globalThis.TPDeadlineCatalog)) {
    globalThis.TPDeadlineRules[code] = {name: entry.name, fields: v => fields(entry, v), calculate: v => calculate(entry, v)};
  }
})();
