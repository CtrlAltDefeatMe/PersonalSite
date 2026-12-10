(() => {
  "use strict";
  const dates = globalThis.TPDeadlineDates;
  const cra = "https://www.canada.ca/en/revenue-agency/services/";
  const justice = "https://laws-lois.justice.gc.ca/eng/";
  const law = {label: "Income Tax Act, s. 247(1) and (4)", url: justice + "acts/I-3.3/section-247.html"};
  const formerLaw = {label: "Prior Income Tax Act, s. 247", url: justice + "acts/I-3.3/section-247-20210629.html"};
  const reform = {label: "2026 amendments, s. 93(19)", url: justice + "AnnualStatutes/2026_3/section-93.html"};
  const initial = {label: "CRA IC87-2R, paras. 18–19", url: "https://publications.gc.ca/collections/collection_2016/arc-cra/Rv48-3-87-2R-1999-eng.pdf#page=3"};
  const t2 = {label: "CRA T2 guide, when to file", url: cra + "forms-publications/publications/t4012/t2-corporation-income-tax-guide-before-you-start.html"};
  const filingLaw = {label: "Income Tax Act, s. 150(1)", url: justice + "acts/I-3.3/section-150.html"};
  const fiscalLaw = {label: "Income Tax Act, s. 249.1 (fiscal period)", url: justice + "acts/I-3.3/section-249.1.html"};
  const partnerships = {label: "Income Tax Regulations, s. 229", url: justice + "regulations/C.R.C.%2C_c._945/section-229.html"};
  const partnershipGuide = {label: "CRA T5013 guide, chapter 4", url: cra + "forms-publications/publications/t4068/guide-partnership-information-return-t5013-forms.html"};
  const overview = {label: "CRA transfer pricing guidance", url: cra + "tax/international-non-residents/information-been-moved/transfer-pricing.html"};
  const relatedParties = {label: "CRA guidance on related parties", url: cra + "tax/technical-information/income-tax/income-tax-folios-index/series-1-individuals/folio-5-transfer-income-property-rights-third-parties/income-tax-folio-s1-f5-c1-related-persons-dealing-arms-length.html"};
  const holidays = {label: "CRA public holidays", url: cra + "tax/public-holidays.html"};
  const billStatus = {label: "Parliament, Bill C-43 status", url: "https://www.parl.ca/legisinfo/en/bill/45-1/c-43"};
  const bill = {label: "Bill C-43, clause 84 (proposed)", url: "https://www.parl.ca/DocumentViewer/en/45-1/bill/C-43/first-reading"};
  // Dates on the CRA's published 2026 list that apply across Canada.
  // Provincial and observed holidays can still require the confirmed-date input.
  const listedHolidays = new Set([
    "2026-01-01", "2026-04-03", "2026-04-06", "2026-05-18", "2026-07-01",
    "2026-09-07", "2026-09-30", "2026-10-12", "2026-11-11", "2026-12-25", "2026-12-26"
  ]);

  function fields(v) {
    const inputs = [{
      id: "caEntity", label: "Taxpayer type", type: "select",
      options: [{value: "corporation", label: "Corporation · ordinary T2 deadline"},
        {value: "customCorporation", label: "Corporation · enter a confirmed deadline"},
        {value: "partnership", label: "Partnership"}]
    }];
    if (v.caEntity === "partnership") {
      inputs.push({
        id: "caPartners", label: "Partner types throughout the fiscal period", type: "select",
        options: [{value: "", label: "Choose partner types"}, {value: "individuals", label: "All individuals (including trusts)"},
          {value: "corporations", label: "All corporations"}, {value: "mixed", label: "Mixed or changed during the period"},
          {value: "custom", label: "Special case · enter confirmed date"}],
        help: "For a tiered partnership, use the end members. Use the confirmed date for an unresolved classification or a special adjustment."
      });
      if (["corporations", "individuals", "mixed"].includes(v.caPartners)) {
        inputs.push({id: "caCeased", label: "Date all partnership business or activity ceased (if applicable)", type: "date",
          help: "Leave blank for a continuing business. For a final short period, use its actual end date as the fiscal year-end above."});
      }
    }
    if (usesConfirmedDate(v)) {
      inputs.push({id: "caFilingDue", label: "Confirmed statutory filing-due date", type: "date",
        help: v.caEntity === "partnership"
          ? "Use the date under regulation 229, including the date that would apply if a return were required."
          : "Use the date that applies for section 247, including any applicable relief. An early or late filing does not change this input."});
    }
    return inputs;
  }

  function result(title, value, detail, ...sources) { return {title, value, detail, sources}; }

  function usesConfirmedDate(v) {
    return v.caEntity === "customCorporation" || (v.caEntity === "partnership" && v.caPartners === "custom");
  }

  // Lower bound only. A stub period may begin on any later date up to period end.
  function earliestAllowedStart(v) {
    if (v.caEntity === "partnership") return dates.addDays(dates.addMonths(v.periodEnd, -12), 1);
    // A corporation’s tax year can be up to 53 weeks, counting both endpoints.
    return dates.addDays(v.periodEnd, -370);
  }

  function nextWorkingDay(iso) {
    while (dates.valid(iso)) {
      const weekday = new Date(iso + "T00:00:00Z").getUTCDay();
      if (weekday !== 0 && weekday !== 6 && !listedHolidays.has(iso)) return iso;
      iso = dates.addDays(iso, 1);
    }
    return "";
  }

  function preparation(v, authority) {
    const title = "Prepare contemporaneous documentation";
    const duty = "Prepare or obtain the records supporting reasonable efforts by this date. For a continuing transaction, document each material change for the period.";
    const ordinary = (raw, explanation, ...sources) => {
      const filingDay = nextWorkingDay(raw);
      if (!filingDay) return result(title, "Date outside the supported range", "Use a period whose filing date can be displayed.", authority, ...sources);
      let calendar = "This is the ordinary date before adjustments for weekends, public holidays or relief.";
      if (filingDay !== raw) {
        calendar = "This falls on a weekend or listed holiday. The return filing calendar points to " + dates.format(filingDay)
          + ", subject to local holidays. Use the earlier date to plan preparation unless you confirm a later section 247 deadline.";
      }
      return result(title + " · ordinary date", dates.format(raw), duty + " " + explanation + " " + calendar
        + " Select the confirmed date option to apply a verified adjustment.", authority, ...sources, holidays);
    };
    if (v.caEntity === "corporation") {
      const sixMonths = dates.addMonths(v.periodEnd, 6);
      const raw = dates.isMonthEnd(v.periodEnd) ? dates.endOfMonth(sixMonths) : sixMonths;
      return ordinary(raw, "The ordinary T2 filing date is six months from year-end.", filingLaw, t2);
    }
    if (v.caEntity === "partnership" && v.caPartners !== "custom") {
      const partnerTypes = ["individuals", "corporations", "mixed"];
      if (!partnerTypes.includes(v.caPartners)) {
        return result(title, "Select the partner types", "The reference date is when a regulation 229 return is or would be due.", authority, partnerships, partnershipGuide);
      }
      const fiveMonths = dates.addMonths(v.periodEnd, 5);
      const march = (Number(v.periodEnd.slice(0, 4)) + 1) + "-03-31";
      let raw = v.caPartners === "individuals" ? march : fiveMonths;
      let basis = v.caPartners === "individuals" ? "The reference date is 31 March of the following calendar year."
        : "The reference date is five months after the fiscal period ends.";
      if (v.caPartners === "mixed") {
        if (dates.valid(march) && (!fiveMonths || march < fiveMonths)) raw = march;
        basis = "Use the earlier of five months from period-end and 31 March of the following calendar year.";
      }
      if (v.caCeased) {
        if (!dates.valid(v.caCeased) || v.caCeased < v.periodEnd) {
          return result(title, "Check the cessation date", "Enter the date operations ended. The fiscal period selected must end on or before that date.", authority, partnerships, partnershipGuide);
        }
        const cessationLimit = dates.addDays(v.caCeased, 90);
        if (cessationLimit && (!dates.valid(raw) || cessationLimit < raw)) raw = cessationLimit;
        basis += " For an outstanding return, cessation also caps the deadline at 90 days after operations end.";
      }
      return ordinary(raw, basis, partnerships, partnershipGuide);
    }
    const filingSource = v.caEntity === "partnership" ? partnerships : filingLaw;
    if (!dates.valid(v.caFilingDue) || v.caFilingDue < v.periodEnd) {
      return result(title, "Enter the applicable statutory date", "Use the filing-due date for this period, on or after its end.", authority, filingSource);
    }
    return result(title, dates.format(v.caFilingDue), duty + " This uses the filing-due date you confirmed.", authority, filingSource);
  }

  function requestNote(regime, authority) {
    let window = regime === "prior" ? "3 calendar months" : "30 calendar days";
    const sources = [authority, reform, overview];
    if (regime === "both") {
      window = "3 calendar months if the period began on or before 4 November 2025, or 30 calendar days if it began later";
      sources.push(formerLaw);
    }
    return {disclosure: true, ...result("If the CRA requests your records", "Time to provide the records",
      "The response period starts when the CRA serves a written request. The CRA must receive the records within " + window
      + ". The preparation deadline applies even if the CRA never requests the records.", ...sources)};
  }

  function calculate(values) {
    const v = {...values, caEntity: values.caEntity || "corporation"};
    if (!["corporation", "customCorporation", "partnership"].includes(v.caEntity)) {
      return [result("Taxpayer type", "Select a corporation or partnership", "Choose the taxpayer to see its preparation deadline.", law)];
    }
    const fiscalEndOnly = v.periodType === "fiscal" && !v.periodStart;
    if (!dates.valid(v.periodEnd) || (!fiscalEndOnly && (!dates.valid(v.periodStart) || v.periodStart > v.periodEnd))) {
      return [result("Taxation year or fiscal period", "Enter a valid period", "Choose the tax year or enter a valid fiscal or partial year-end.", law, reform)];
    }
    if (v.periodType === "calendar" && (v.periodStart !== v.periodEnd.slice(0, 4) + "-01-01" || !v.periodEnd.endsWith("-12-31"))) {
      return [result("Taxation year or fiscal period", "Check the calendar year", "Choose a calendar year for a full January–December period. For any other period choose fiscal or partial and enter its end date.", law)];
    }
    const lowerBound = earliestAllowedStart(v);
    const earliest = v.periodStart || lowerBound;
    const latest = v.periodStart || v.periodEnd;
    if (latest < "1999-01-01") {
      return [result("Historical period", "Review the original transition rules", "The general section 247(4) documentation rule covers periods beginning after 1998.", initial)];
    }
    const regime = latest <= "2025-11-04" ? "prior" : earliest > "2025-11-04" ? "revised" : "both";
    const authority = regime === "prior" ? formerLaw : law;
    if (v.periodStart && v.periodStart < lowerBound) {
      if (v.caEntity === "partnership") {
        return [result("Partnership fiscal period", "Check the period dates", "A partnership fiscal period can cover at most 12 months.", fiscalLaw, partnershipGuide)];
      }
      return [result("Corporation tax year", "Check the period dates", "A Canadian corporate tax year can cover at most 53 weeks.", fiscalLaw, t2)];
    }
    const prepare = preparation(v, authority);
    prepare.detail += "\n\nA sale by a Canadian subsidiary to its foreign parent is covered even at a market price. The same deadline applies to other dealings with non-residents where the parties do not deal at arm’s length. Dealings with independent parties acting at arm’s length have no section 247 documentation deadline.";
    prepare.sources.push(relatedParties);
    if (regime === "both") prepare.sources.push(formerLaw, reform);
    const rows = [prepare, result("Income tax return · domestic TP documentation", "Keep on file", "Retain the section 247 documentation. The full study is supplied to the CRA on request.", authority, overview)];
    rows.push(result("Master file", "No separate Canadian master file deadline", "Section 247 prescribes domestic reasonable-efforts documentation. A separate OECD-format master file is not prescribed.", authority,
      {label:"Canada’s submission on transfer pricing documentation",url:"https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/transfer-pricing/transfer-pricing-country-profile-canada.pdf#page=9"}));
    rows.push(requestNote(regime, authority));
    if (latest >= "2017-01-01") {
      // T106 is due on the return filing due date, the same date as the documentation deadline above.
      const t106Due = /\d{4}$/.test(prepare.value) ? prepare.value : "With the return filing due date";
      rows.push(result("TP form: Form T106 (information return on non-arm’s length transactions with non-residents)", t106Due,
        "Due on the filing due date of the corporation’s or partnership’s return, where reportable transactions with non-residents exceed CAD 1 million. File a summary and a slip for each reportable non-resident. The slip identifies transaction amounts and pricing methods and asks whether section 247(4) documentation was prepared or obtained. The full study stays on file.",
        {label:"CRA Form T106 and instructions",url:cra + "forms-publications/forms/t106.html"},
        {label:"CRA audit manual, T106",url:cra + "tax/technical-information/income-tax-audit-manual-domestic-compliance-programs-branch-dcpb-15.html"}));
    }
    if (earliest < "1999-01-01") {
      for (const row of rows) {
        row.detail = "This result applies only if the period began after 1998. For an earlier start, review the original transition rules. " + row.detail;
        row.sources.push(initial);
      }
    }
    if (latest >= "2026-01-01") {
      const proposalScope = earliest < "2026-01-01" ? "The proposal would apply only if the period began on or after 1 January 2026. " : "";
      rows.push(result("Simplified documentation election", "Proposed rules", proposalScope + "Section 247(4.1) permits simplification when prescribed conditions are met. As of 9 December 2026, Bill C-43’s proposed election by the documentation-due date was still before Parliament. These dates use the ordinary rules.", law, bill, billStatus));
    }
    return rows;
  }
  globalThis.TPDeadlineRules.CA = {name:"Canada", fields, calculate};
})();
