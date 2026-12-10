(() => {
  const dates = globalThis.TPDeadlineDates;
  const commencement = "2018-04-01";
  const guidance = { label: "IRD master file and local file guidance", url: "https://www.ird.gov.hk/eng/tax/bus_tp.htm" };
  const legislation = { label: "Inland Revenue Ordinance, Part 9A, s. 58C", url: "https://www.elegislation.gov.hk/hk/cap112?xpid=ID_1532315059011_001&_lang=en" };
  const thresholds = { label: "Inland Revenue Ordinance, Schedule 17I", url: "https://www.elegislation.gov.hk/hk/cap112?xpid=ID_1532314745491_003&_lang=en" };
  const scope = { label: "IRD Practice Note 58, paras. 11 and 26–38", url: "https://www.ird.gov.hk/eng/pdf/dipn58.pdf#page=10" };
  const domestic = { label: "IRD Practice Note 58, para. 47", url: "https://www.ird.gov.hk/eng/pdf/dipn58.pdf#page=22" };
  const timing = { label: "IRD Practice Note 58, paras. 51–55", url: "https://www.ird.gov.hk/eng/pdf/dipn58.pdf#page=25" };
  const faq = { label: "IRD documentation FAQs, including Q17", url: "https://www.ird.gov.hk/eng/faq/tp.htm" };
  const calendar = { label: "Hong Kong Department of Justice on s. 71", url: "https://www.doj.gov.hk/en/publications/pdf/ldd20101118e.pdf#page=5" };

  const groupField = {
    id: "hkGroup", type: "select", label: "Is this a Hong Kong entity of a qualifying group?",
    help: "Include a Hong Kong tax-resident business unit or local permanent establishment. A group consolidates its accounts, would consolidate if publicly traded, or is one enterprise with a permanent establishment abroad.",
    options: [{ value: "", label: "Choose an answer" }, { value: "confirmed", label: "Yes, both files are already confirmed as required" },
      { value: "yes", label: "Yes, check the exemptions" }, { value: "no", label: "No" }],
  };
  const sizeTests = [
    { id: "hkRevenue", label: "Entity revenue for the period (HKD)", limit: 400000000,
      help: "Use all income in the entity’s financial statements, including other comprehensive income. The limit is HK$400 million." },
    { id: "hkAssets", label: "Entity assets at period end (HKD)", limit: 300000000,
      help: "Use assets after depreciation and amortisation, before liabilities. The limit is HK$300 million." },
    { id: "hkEmployees", label: "Average number of employees", limit: 100,
      help: "Average the entity’s month-end headcounts. Include part-time employees and qualifying secondees. The limit is 100." },
  ];
  const transactionField = {
    id: "hkTransactions", type: "select", label: "Which controlled transactions did the entity undertake?",
    help: "Exclude grandfathered transactions entered into or effected before 13 July 2018. For specified domestic transactions, check both the Hong Kong business or residence conditions and the taxability, loss or non-business lending conditions in IRD Practice Note 58, paragraph 47.",
    options: [
      { value: "", label: "Choose an answer" },
      { value: "assess", label: "Some transactions remain after exclusions" },
      { value: "excluded", label: "All qualify as specified domestic or grandfathered" },
      { value: "none", label: "No controlled transactions" },
    ],
  };
  const categories = [
    { id: "hkProperty", label: "Transfers of tangible property (HKD)", limit: 220000000, name: "tangible property",
      help: "Use the gross arm’s-length total after exclusions in each category. Add both directions without netting and enter 0 for none. The property limit is HK$220 million." },
    { id: "hkFinancial", label: "Financial asset transactions (HKD)", limit: 110000000, name: "financial assets",
      help: "Include qualifying loan drawdowns and interest. The limit is HK$110 million." },
    { id: "hkIntangibles", label: "Transfers of intangibles (HKD)", limit: 110000000, name: "intangibles",
      help: "Include ownership and permanent exclusive rights. Time-limited licences fall under other transactions. The limit is HK$110 million." },
    { id: "hkOther", label: "Other controlled transactions (HKD)", limit: 44000000, name: "other transactions",
      help: "Include services, rent and time-limited royalties. Exclude dividends. The limit is HK$44 million." },
  ];
  const amountField = ({ id, label, help }) => ({ id, label, help, type: "number" });

  function outcome(values, test) {
    const input = values[test.id];
    if (input == null || String(input).trim() === "") return "unknown";
    const value = Number(input);
    if (!Number.isFinite(value) || value < 0) return "unknown";
    return value > test.limit ? "above" : "within";
  }

  function sizeStatus(values) {
    const outcomes = sizeTests.map(test => outcome(values, test));
    if (outcomes.filter(item => item === "within").length >= 2) return "exempt";
    if (outcomes.filter(item => item === "above").length >= 2) return "above";
    return "unknown";
  }

  function fields(values) {
    if ((dates.valid(values.periodStart) && values.periodStart < commencement) ||
        (dates.valid(values.periodEnd) && values.periodEnd < commencement)) return [];
    const fields = [groupField];
    if (values.hkGroup !== "yes") return fields;
    fields.push(...sizeTests.map(amountField));
    if (sizeStatus(values) === "exempt") return fields;
    fields.push(transactionField);
    if (values.hkTransactions === "assess") {
      fields.push(...categories.map(amountField));
    }
    return fields;
  }

  const files = (value, detail, sources) => ({ title: "Master file and local file", value, detail, sources });
  const disclosure = {
    title: "Other question on the return", otherReturnQuestion: true, value: "Are you required to prepare both files?",
    detail: "Some businesses qualify for an exemption. On supplementary form S2, section 1.2, “Yes” means your business must prepare both files. You can answer “Yes” while you are still preparing them.\n\nIf your business had reportable dealings with non-resident associated persons, submit S2 with its profits tax return (BIR51 for corporations or BIR52 for partnerships). Keep any required files in case IRD requests them.",
    sources: [guidance, {label:"IRD instructions for Form S2", url:"https://www.ird.gov.hk/eng/faq/s2.htm"}],
  };

  function preparation(periodEnd, title, detail) {
    // At a month end the nine whole months start on the first of the next month.
    const shifted = dates.addMonths(periodEnd, 9);
    const due = dates.isMonthEnd(periodEnd) ? dates.endOfMonth(shifted) : shifted;
    return {
      title, value: dates.format(due) || "Within nine calendar months",
      detail: "Nine months after the Hong Kong entity’s period end. " + detail +
        " Use the ordinary deadline unless IRD confirms a later date for a public holiday (including Sunday), gale warning or black rainstorm warning.",
      sources: [legislation, timing, calendar],
    };
  }

  function unresolved(periodEnd, detail) {
    return [preparation(periodEnd, "Prepare by, if both files are required", "Applicability is unconfirmed."),
      files("Check whether the files are required", detail, [guidance, thresholds, domestic]), disclosure];
  }

  function requiredRows(values, detail) {
    return [
      preparation(values.periodEnd, values.periodStart ? "Prepare master file and local file · ordinary deadline" :
        "Prepare both files if the period began on or after 1 April 2018", detail),
      disclosure,
    ];
  }

  function assessEntity(values) {
    const { periodEnd } = values;
    if (values.hkGroup === "confirmed") {
      return requiredRows(values, "You confirmed that both files are required. The master file covers the corresponding group period.");
    }
    if (values.hkGroup === "no") {
      return [files("Outside section 58C", "The master file and local file requirement covers Hong Kong entities of groups in the extended sense.", [scope, legislation]), disclosure];
    }
    if (values.hkGroup !== "yes") {
      return unresolved(periodEnd, "Confirm Hong Kong residence or a local permanent establishment and whether the group definition applies.");
    }
    const size = sizeStatus(values);
    if (size === "exempt") {
      return [files("Business size exemption", "At least two entity-level measures are at or below their limits. Keep supporting records for the exemption.", [guidance, thresholds]), disclosure];
    }
    if (values.hkTransactions === "none" || values.hkTransactions === "excluded") {
      const detail = values.hkTransactions === "none" ? "The entity reported no controlled transactions." :
        "All transactions were identified as specified domestic or grandfathered. Keep evidence that each exclusion applies.";
      return [files("No master or local file required", detail, [guidance, scope, domestic]), disclosure];
    }
    const classified = values.hkTransactions === "assess";
    const above = classified ? categories.filter(test => outcome(values, test) === "above") : [];
    if (classified && categories.every(test => outcome(values, test) === "within")) {
      return [files("Transaction amount exemption", "Each category is at or below its threshold after exclusions. Keep the calculation supporting the exemption.", [guidance, thresholds, domestic]), disclosure];
    }
    if (size !== "above" || !above.length) {
      const detail = size !== "above" ? "Enter enough size measures to decide the two-of-three test, or establish that every transaction category qualifies for exemption." :
        "Classify the controlled transactions and enter the gross arm’s-length totals for the categories after exclusions.";
      return unresolved(periodEnd, detail);
    }

    return requiredRows(values, "The master file covers the corresponding group period. Above-threshold categories include " + above.map(test => test.name).join(", ") + ".");
  }

  function calculate(values) {
    const { periodStart, periodEnd, periodType } = values;
    const fiscalEndOnly = periodType === "fiscal" && !periodStart;
    if (!dates.valid(periodEnd) || (!fiscalEndOnly && (!dates.valid(periodStart) || periodStart > periodEnd))) {
      return [files("Accounting period needed", "Select a valid tax year or enter the Hong Kong entity’s fiscal period end.", [guidance])];
    }
    if (periodEnd < commencement || (periodStart && periodStart < commencement)) {
      return [files("Outside this regime", "Section 58C first applies to periods starting on or after 1 April 2018. Other transfer pricing recordkeeping duties may apply.", [guidance, faq])];
    }

    const rows = assessEntity(values);
    if (fiscalEndOnly) {
      // Schedule 17I uses the financial-statement period. Annual-account examples
      // in IRD's commencement table do not establish a maximum duration for every entity.
      const first = rows[0];
      first.detail = "These rules cover fiscal periods beginning on or after 1 April 2018. An earlier start puts the entire period outside section 58C. " + first.detail;
      if (!first.sources.includes(guidance)) first.sources = [...first.sources, guidance];
    }
    return rows;
  }
  globalThis.TPDeadlineRules.HK = { name: "Hong Kong", fields, calculate };
})();
