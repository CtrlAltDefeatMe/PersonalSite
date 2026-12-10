// Federal transfer pricing documentation clocks. The return filing date is a taxpayer fact.
(() => {
  'use strict';
  const dates = globalThis.TPDeadlineDates;
  function regulation(paragraph) {
    return {label: '26 CFR § 1.6662-6' + paragraph,
      url: 'https://www.ecfr.gov/current/title-26/section-1.6662-6#p-1.6662-6' + paragraph};
  }
  function printedCFR(page) {
    return {label: 'GovInfo · 2025 CFR (PDF)',
      url: 'https://www.govinfo.gov/content/pkg/CFR-2025-title26-vol15/pdf/CFR-2025-title26-vol15-sec1-6662-6.pdf#page=' + page};
  }
  const specified = regulation('(d)(2)(iii)');
  const unspecified = regulation('(d)(3)(iii)');
  const statute = {label: '26 USC § 6662(e)(3)(B)', url: 'https://uscode.house.gov/us/usc/t26/s6662/'};
  const irsDue = {label: 'IRS Instructions for Form 1120, When To File', url: 'https://www.irs.gov/instructions/i1120'};
  const irsExtension = {label: 'IRS Instructions for Form 7004', url: 'https://www.irs.gov/instructions/i7004'};
  // Form 1120 is due on the 15th day of the 4th month after year-end; Form 7004 adds an automatic six months.
  // A June 30 year-end beginning before 2026 is due in the 3rd month with a seven-month extension:
  // either way the extended date is the 15th day of the 10th month.
  function extendedReturnDue(periodEnd) {
    const month = dates.addMonths(periodEnd.slice(0, 8) + '01', 10);
    return month ? dates.nextWeekday(month.slice(0, 8) + '15') : '';
  }
  const irsExam = {label: 'IRS examination manual § 4.61.3.4.3.1',
    url: 'https://www.irs.gov/irm/part4/irm_04-061-003'};

  function fields() {
    return [{id: 'usExpected', type: 'date', label: 'Expected federal return filing date',
      help: 'Leave blank for the latest date with the automatic Form 7004 extension. Enter the date you expect to file the original federal return, including any extension.'}];
  }

  function calculate(v) {
    if (!dates.valid(v.periodEnd) || (v.periodStart && (!dates.valid(v.periodStart) || v.periodStart > v.periodEnd))) {
      return [{title: 'Tax period needed', value: 'Choose a calendar year or enter the period end',
        detail: 'The usual preparation deadline is the day the original federal return is filed.',
        sources: [statute, specified, printedCFR(6)]}];
    }
    // Fiscal and short years share the filing trigger. A 52–53 week tax year can span 371 days.
    const effective = '1996-02-09';
    const historical = v.periodStart ? v.periodStart < effective : v.periodEnd < dates.addDays(effective, 370);
    if (historical) return [{title: 'Historical coverage', value: 'Check the rules for this earlier period',
      detail: 'The regulation generally applies from 9 February 1996. The selected period may precede or straddle its effective date, and an earlier-year election may affect the result.',
      sources: [regulation('(g)'), printedCFR(10)]}];

    const extended = extendedReturnDue(v.periodEnd);
    let value = extended ? dates.format(extended) + ' (latest: extended return due date)' : 'When you file the federal return';
    if (v.usExpected) {
      value = dates.valid(v.usExpected) && v.usExpected >= v.periodEnd
        ? dates.format(v.usExpected) + ' (planned)' : 'Check the expected filing date for this period';
    }
    return [{
      title: 'Local documentation · federal penalty protection', value,
      detail: 'Have the pricing analysis ready when you file the original federal return. If your plans change, the actual filing date controls.'
        + (v.usExpected ? '' : ' Without a planned date, the latest filing date with the automatic Form 7004 extension is shown: the 15th day of the tenth month after year-end, moved to Monday after a weekend. The ordinary due date is six months earlier (seven for a June 30 year-end in tax years beginning before 2026). Filing earlier brings the documentation date forward.'),
      sources: v.usExpected ? [statute, specified, unspecified, printedCFR(6)] : [statute, specified, unspecified, printedCFR(6), irsDue, irsExtension]
    }, {
      disclosure: true, title: 'Which records does this cover?', value: 'Standard § 6662(e) penalty documentation',
      detail: 'For a specified method, the summary of data obtained between year-end and filing and the index and recordkeeping description (items 9 and 10) may be completed later. An unspecified method requires its supporting records to exist at filing. Certain foreign-to-foreign transactions and cost-sharing arrangements have separate rules.',
      sources: [specified, unspecified, printedCFR(6), regulation('(d)(4)'),
        {label: 'Cost-sharing rules', url: 'https://www.ecfr.gov/current/title-26/section-1.482-7#p-1.482-7(k)'}]
    }, {
      disclosure: true, title: 'If the IRS requests the documentation', value: 'Within 30 days of the examination request',
      detail: 'Keep the principal documents on file and provide them when the IRS requests them. A later request for background documents starts a separate 30-day period, which the IRS may extend.',
      sources: [specified, unspecified, regulation('(d)(2)(iii)(C)'), irsExam, printedCFR(7)]
    }, {
      title: 'Master file', value: 'No separate federal master file deadline',
      detail: 'Section 6662 uses domestic principal and background documents for penalty protection. An OECD master file is not a prescribed annual federal filing.',
      sources: [specified, printedCFR(6), {label:'US submission on documentation', url:'https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/transfer-pricing/transfer-pricing-country-profile-united-states.pdf#page=9'}]
    }, {
      title: 'Federal income tax return', value: 'Transaction information where applicable',
      detail: 'The standard penalty rules require retaining the analysis. A reporting corporation that must attach Form 5472 reports the related party and amounts by category, including sales, rents, royalties, interest and services. This schedule reports transaction information. It does not certify that the study exists. Form 5472 has its own corporate reporting conditions.',
      sources: [specified, printedCFR(6), {label:'IRS Instructions for Form 5472',url:'https://www.irs.gov/instructions/i5472'}]
    }];
  }

  globalThis.TPDeadlineRules.US = {name:'United States', fields, calculate};
})();
