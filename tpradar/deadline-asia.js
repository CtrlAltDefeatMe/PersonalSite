(() => {
  "use strict";

  const source = (label, url) => ({ label, url });
  const textRule = (value, detail) => ({ kind: "text", value, detail });

  const auLaw = source("Australian legislation · Income Tax Assessment Act, ss 815-350 to 815-360", "https://www.legislation.gov.au/C2004A05138/2026-10-01/2026-10-01/text/original/epub/OEBPS/document_9/document_9.html#_Toc243405133");
  const auPenalty = source("Australian Taxation Office · TR 2014/8 on documentation before lodgment", "https://www.ato.gov.au/law/view/document?DocID=TXR%2FTR20148%2FNAT%2FATO%2F00001");
  const auIds = source("Australian Taxation Office · International dealings schedule for company and partnership returns", "https://www.ato.gov.au/api/public/content/0-8bf44917-e234-44bf-b27f-45a079f691a2#page=10");
  const auLocal = source("Australian Taxation Office · Australian local file and lodgment options", "https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/in-detail/pricing/transfer-pricing/country-by-country-reporting/local-file-master-file-2025/local-file");
  const nzRecords = source("Inland Revenue · Transfer pricing documentation", "https://www.ird.govt.nz/international-tax/business/transfer-pricing/practice-issues/documentation");
  const nzProfile = source("New Zealand’s answers to the OECD · Documentation, questions 29–30", "https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/transfer-pricing/transfer-pricing-country-profile-new_zealand.pdf#page=8");
  const nzQuestionnaire = source("Inland Revenue · International Questionnaire", "https://www.ird.govt.nz/international-tax/business/international-questionnaire");
  const nzBeps = source("Inland Revenue · BEPS workpaper and earlier disclosures", "https://www.ird.govt.nz/international-tax/business/beps");
  const nzFinancials = source("Inland Revenue · IR10 guide, remuneration of associated persons", "https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir1---ir99/ir10g/ir10g-2026.pdf?modified=20260316231216#page=12");
  const cnRules = source("State Taxation Administration · Announcement 42 of 2016", "https://fgk.chinatax.gov.cn/zcfgk/c100012/c5194659/content.html");
  const cnEnterprise = source("State Taxation Administration · Enterprise Income Tax Law, article 1", "https://zhejiang.chinatax.gov.cn/art/2024/10/30/art_26318_626886.html");
  const cnLoss = source("State Taxation Administration · Special tax investigations, article 28", "https://fgk.chinatax.gov.cn/eng/c102962/c102967/c102997/c103016/c5246325/content.html");
  const jpGuide = source("National Tax Agency · Master file and contemporaneous local documentation", "https://www.nta.go.jp/publication/pamph/pdf/h28iten-kakaku_en.pdf");
  const jpMinistry = source("Ministry of Finance · Master and local file duties and thresholds", "https://www.mof.go.jp/tax_policy/summary/international/28kaiseikokusai.pdf#page=3");
  const jpDue = source("National Tax Agency · Corporation return deadline and holiday adjustments", "https://www.nta.go.jp/publication/pamph/hojin/aramashi2026/pdf/01-03.pdf#page=3");
  const jpExtension = source("Corporation Tax Act, article 75-2 (extension of the filing deadline)", "https://laws.e-gov.go.jp/law/340AC0000000034");
  const jpHolidays = source("Cabinet Office · National holidays for 2026 and 2027", "https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html");
  const jpReturn = source("National Tax Agency · Corporation return schedules, Schedule 17(4)", "https://www.nta.go.jp/taxes/tetsuzuki/shinsei/annai/hojin/shinkoku/itiran2026/01.htm");
  const jpPartnership = source("National Tax Agency · Corporate Tax Basic Circular 14-1-1, attribution of partnership income", "https://www.nta.go.jp/law/tsutatsu/kihon/hojin/kaisei/051226/pdf/01/03.pdf");
  const jpMemberStatement = source("National Tax Agency · e-Tax information returns, including LLP member income statements", "https://www.e-tax.nta.go.jp/tetsuzuki/shinsei/shinsei09.htm");
  const krLaw = source("Korean Law Information Center · Adjustment of International Taxes Act, article 16", "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029680313");
  const krAdjustment = source("Korea Legislation Research Institute · Adjustment of International Taxes Act, article 6", "https://elaw.klri.re.kr/eng_mobile/viewer.do?hseq=72667&key=5&type=sogan");
  const krDecree = source("Korea Legislation Research Institute · Enforcement Decree, article 34", "https://elaw.klri.re.kr/eng_mobile/viewer.do?hseq=73813&key=&type=new#2428555");
  const krForm52 = source("Korean Law Information Center · Corporate Tax Enforcement Rule, article 82(1)(50), Form 52", "https://law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=58884");
  const krDeals = source("Korean Law Information Center · Corporate Tax Enforcement Decree, article 90", "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1022762105");
  const krPartnerTax = source("Korean Law Information Center · Partnership and partner taxation, article 100-16", "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026501255");
  const krAllocation = source("Korean Law Information Center · Partnership income allocation return, article 100-23", "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032177273");
  const krPartAttachments = source("Korean Law Information Center · Partnership return attachments, Enforcement Rule 46-2", "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=130015");
  const idRules = source("Ministry of Finance · PMK 172/2023, articles 16–19", "https://jdih.kemenkeu.go.id/api/download/b0b74668-cf4d-456b-bb23-be5e1aeac2cb/2023pmkeuangan172.pdf#page=21");
  const idSummary = source("Ministry of Finance · PMK 172/2023, Appendix B summary and availability declaration", "https://jdih.kemenkeu.go.id/api/download/b0b74668-cf4d-456b-bb23-be5e1aeac2cb/2023pmkeuangan172.pdf#page=83");
  const myRules = source("Inland Revenue Board · Income Tax (Transfer Pricing) Rules 2023, rule 4", "https://www.hasil.gov.my/wp-content/uploads/pua165_2023-tp-rule-2023.pdf#page=29");
  const myAmendment = source("Inland Revenue Board · Transfer Pricing (Amendment) Rules 2026", "https://www.hasil.gov.my/wp-content/uploads/INCOME-TAX-TRANSFER-PRICING-AMENDMENT-RULES-2026.pdf#page=4");
  const myThresholds = source("Inland Revenue Board · Full, minimum and exempt documentation from YA 2023", "https://www.hasil.gov.my/wp-content/uploads/transfer-pricing-documentation-tpd-flowchart-ya-2023-onwards.pdf");
  const myReturn = source("Inland Revenue Board · Company Form C, controlled transactions attachment", "https://www.hasil.gov.my/wp-content/uploads/Sample-Return-Form_C2026_2.pdf#page=23");
  const myTiming = source("Inland Revenue Board · Filing dates and extensions, FAQ questions 6–7", "https://www.hasil.gov.my/wp-content/uploads/frequently-asked-questions-tp_392024.pdf#page=3");
  const myProgrammes = source("Inland Revenue Board · Annual filing programmes, company e-C grace periods", "https://www.hasil.gov.my/en/borang/program-memfail-borang-nyata/");
  const myFiler = source("Inland Revenue Board · Partnership Form P and limited liability partnership Form PT", "https://www.hasil.gov.my/en/e-Perkhidmatan/");
  const sgAct = source("Singapore Statutes Online · Income Tax Act, section 34F", "https://sso.agc.gov.sg/Act/ITA1947?ProvIds=pr34F-");
  const sgRules = source("Inland Revenue Authority of Singapore · Documentation, exemptions and Form C reporting", "https://www.iras.gov.sg/taxes/international-tax/transfer-pricing");
  const sgDue = source("Inland Revenue Authority of Singapore · Company filing deadline and first basis periods", "https://www.iras.gov.sg/taxes/corporate-income-tax/basics-of-corporate-income-tax/basic-guide-to-corporate-income-tax-for-companies/");
  const sgEarlier = source("Inland Revenue Authority of Singapore · Single corporate deadline from YA 2021", "https://www.iras.gov.sg/news-events/newsroom/corporate-tax-filing-simplified-for-companies");
  const sgPartnership = source("Inland Revenue Authority of Singapore · Partnership Form P", "https://www.iras.gov.sg/taxes/individual-income-tax/self-employed-and-partnerships/tax-obligations-of-partnerships/basic-guide-for-partnerships/");
  const sgFormP = source("Inland Revenue Authority of Singapore · Form P filing guide and prescribed attachments", "https://file.go.gov.sg/formp-howtofile.pdf#page=20");
  const thAct = source("Revenue Department · Revenue Code, sections 69 and 71 ter", "https://www.rd.go.th/5939.html");
  const thNotice = source("Revenue Department · Director-General Notification 407", "https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dg407.pdf");
  const thForms = source("Revenue Department · P.N.D.50 filing instructions and annual disclosure", "https://www.rd.go.th/fileadmin/tax_pdf/cit/2566/251066Ins50.pdf#page=13");
  const thProfile = source("Thailand’s answers to the OECD · Local file and Disclosure Form", "https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/transfer-pricing/transfer-pricing-country-profile-thailand.pdf#page=9");
  const twRules = source("Ministry of Finance · Transfer pricing assessment regulations, articles 21–22", "https://law-out.mof.gov.tw/EngLawContent.aspx?id=20468&lan=E");
  const twLocal = source("Ministry of Finance · Criteria for using alternative local documentation", "https://law-out.mof.gov.tw/LawContent.aspx?id=GL004622");
  const twMaster = source("Ministry of Finance · Master file exemptions", "https://law-out.mof.gov.tw/LawContent.aspx?id=GL010365");
  const twDue = source("Income Tax Act, article 71 (filing period 1–31 May)", "https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0340003&flno=71");
  const twTax = source("Ministry of Finance · Income Tax Act, article 11 on profit-seeking enterprises", "https://law-out.mof.gov.tw/EngLawContent.aspx?id=20488&lan=E");
  const vnRules = source("Vietnam Government Gazette · Decree 255/2026/ND-CP, articles 18–20 and 23", "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-255-2026-nd-cp-469992.htm");
  const vnEarlier = source("Vietnam Government Gazette · Decree 132/2020/ND-CP, articles 18–19", "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-132-2020-nd-cp-32453/33302.htm");

  const dates = globalThis.TPDeadlineDates;

  function singaporeAssessmentDate({periodEnd, periodStart}, firstPeriodEnd, monthDay) {
    if (!dates.valid(periodEnd) || periodEnd < firstPeriodEnd) return "";
    if (periodStart && periodStart <= dates.addMonths(periodEnd, -12)) return "";
    const result = (Number(periodEnd.slice(0, 4)) + 1) + "-" + monthDay;
    return dates.valid(result) ? result : "";
  }

  function malaysiaCompanyDue({periodEnd, periodStart}) {
    if (!dates.valid(periodEnd) || !dates.isMonthEnd(periodEnd)) return "";
    const year = Number(periodEnd.slice(0, 4));
    if (year < 2023 || year > 2026 || (periodStart && periodStart <= dates.addMonths(periodEnd, -12))) return "";
    return dates.endOfMonth(dates.addMonths(periodEnd, 8));
  }

  // Cabinet Office published holidays and substitute days, plus the national tax office year-end closure.
  const japanHolidays = new Set([
    "2026-01-01", "2026-01-12", "2026-02-11", "2026-02-23", "2026-03-20", "2026-04-29",
    "2026-05-03", "2026-05-04", "2026-05-05", "2026-05-06", "2026-07-20", "2026-08-11",
    "2026-09-21", "2026-09-22", "2026-09-23", "2026-10-12", "2026-11-03", "2026-11-23",
    "2027-01-01", "2027-01-11", "2027-02-11", "2027-02-23", "2027-03-21", "2027-03-22",
    "2027-04-29", "2027-05-03", "2027-05-04", "2027-05-05", "2027-07-19", "2027-08-11",
    "2027-09-20", "2027-09-23", "2027-10-11", "2027-11-03", "2027-11-23"
  ]);
  // months = 2 for the ordinary deadline; 3 with the common one-month extension (Corporation Tax Act art. 75-2).
  function japanCompanyDue({periodEnd}, months = 2) {
    if (!dates.valid(periodEnd)) return "";
    let due = dates.addMonths(periodEnd, months);
    if (dates.isMonthEnd(periodEnd)) due = dates.endOfMonth(due);
    while (due >= "2026-01-01" && due <= "2027-12-31") {
      const weekday = new Date(due + "T00:00:00Z").getUTCDay();
      const monthDay = due.slice(5);
      if (weekday > 0 && weekday < 6 && !japanHolidays.has(due) && monthDay > "01-03" && monthDay < "12-29") return due;
      due = dates.addDays(due, 1);
    }
    return "";
  }

  // Public-sector days off for 2026–2027 from the Ministry of Home Affairs notices 9441/TB-BNV (2026) and 11483/TB-BNV (2027),
  // plus fixed holidays and the Labour Code art. 112 / 111(3) substitute day where a holiday falls on a Saturday or Sunday.
  const vietnamHolidays = new Set([
    "2026-01-01", "2026-02-16", "2026-02-17", "2026-02-18", "2026-02-19", "2026-02-20", "2026-04-27",
    "2026-04-30", "2026-05-01", "2026-09-01", "2026-09-02",
    "2027-01-01", "2027-02-04", "2027-02-05", "2027-02-08", "2027-02-09", "2027-02-10", "2027-04-16",
    "2027-04-30", "2027-05-03", "2027-09-02", "2027-09-03"
  ]);
  // Decree 252/2026 art. 10(5)(a): last day of the third month after year-end; art. 3(7): a day off moves it to the next working day.
  function vietnamCompanyDue({periodEnd}) {
    if (!dates.valid(periodEnd)) return "";
    let due = dates.endOfMonth(dates.addMonths(periodEnd.slice(0, 8) + "01", 3));
    for (let i = 0; i < 20; i++) {
      const weekday = new Date(due + "T00:00:00Z").getUTCDay();
      const checked = due >= "2026-01-01" && due <= "2027-12-31";
      if (weekday > 0 && weekday < 6 && !(checked && vietnamHolidays.has(due))) return due;
      due = dates.addDays(due, 1);
    }
    return "";
  }

  Object.assign(globalThis.TPDeadlineCatalog, {
    AU: {
      name: "Australia",
      since: "2020-07-01",
      scope: "The annual files apply to Australian country-by-country reporting entities, including qualifying partnerships. Generally the prior-period group or global parent income threshold is AUD 1 billion or more. Check the reporting-group, Australian nexus and exemption rules. A separate, earlier deadline applies to records supporting an Australian transfer pricing position.",
      local: { kind: "months", n: 12, detail: "Lodge the Australian local file within 12 months after the reporting period ends, unless the ATO grants relief. To support a reasonably arguable transfer pricing position for penalty purposes, have the required Australian records in place before actually lodging the income tax return, even if that is earlier.", sources: [auLaw, auPenalty, auLocal] },
      master: { kind: "months", n: 12, detail: "Lodge the master file for the applicable country-by-country reporting period within 12 months after that period ends. Use the approved replacement reporting period if the ATO granted one." },
      sources: [auLaw, auPenalty, auLocal, auIds],
      filing: [{ type: "partial", detail: "Include the International dealings schedule with the company or partnership return when required. One trigger is aggregate international related-party dealings over AUD 2 million, including loan balances. The schedule asks about transactions and pricing methods. An eligible early lodgment of local file Part A can replace certain schedule answers.", sources: [auIds, auLocal] }],
      other: "The master file and Australian local file are separate annual country-by-country reporting statements. The Australian local file uses the ATO’s electronic format."
    },
    NZ: {
      name: "New Zealand",
      sinceEnd: "2025-01-01",
      scope: "Taxpayers with material cross-border associated-party dealings need records to support self-assessment. Inland Revenue expects the scope of the analysis to reflect the risk and local management to check the local facts. This recordkeeping principle also applies where a partnership has relevant dealings.",
      local: textRule("Keep evidence as you set prices", "Inland Revenue expects OECD-aligned local documentation and can request it during a review or audit. New Zealand sets no explicit statutory local-file preparation date."),
      master: textRule("No fixed master-file date", "Inland Revenue expects group information consistent with the OECD master-file guidance where relevant. New Zealand sets no separate statutory master-file deadline."),
      sources: [nzRecords, nzProfile, nzQuestionnaire, nzBeps],
      filing: [{ type: "partial", detail: "If the business files a financial statements summary (IR10) with its return, it reports aggregate associated-person remuneration, including relevant management fees. This is an accounting disclosure. Retain the pricing analysis and group file for an Inland Revenue request.", sources: [nzFinancials, nzRecords, nzProfile] }],
      request: "Inland Revenue sends an International Questionnaire to selected businesses, generally foreign-owned groups with turnover over NZD 30 million. From the 2025 income year it recommends a BEPS workpaper for internal use."
    },
    CN: {
      name: "China",
      since: "2016-01-01",
      scope: "For enterprise income taxpayers, local-file thresholds are annual related-party transfers over CNY 200 million in tangible asset ownership, over CNY 100 million in financial assets or intangibles (each), or over CNY 40 million in other transactions. Article 28 also covers losses at certain limited-function manufacturers, distributors and contract R&D enterprises regardless of these thresholds. The master file applies if cross-border related dealings occur and the group has prepared a master file, or total related dealings exceed CNY 1 billion. Domestic-only dealings and APA coverage can qualify for relief.",
      local: { kind: "fixed", month: 6, day: 30, offset: 1, detail: "Prepare the local file by 30 June of the year following the transaction year. This date assumes China’s ordinary calendar tax year." },
      master: { kind: "groupMonths", n: 12, detail: "Complete the master file within 12 months after the ultimate holding company’s fiscal year ends. Use that company’s year-end." },
      sources: [cnRules, cnLoss, cnEnterprise],
      filing: [{ type: "partial", detail: "Attach the annual related-party transaction reporting forms to the annual enterprise income tax return where required. They describe relationships, transaction categories, amounts and other reportable information. Contemporaneous files are retained and normally supplied within 30 days of a tax authority request." }],
      partnership: {
        scope: "Article 1 excludes partnerships from the Enterprise Income Tax Law. A corporate partner’s own filing position requires separate analysis.",
        local: textRule("Outside the enterprise filing rule", "A Chinese partnership itself falls outside this enterprise income tax local-file regime."),
        master: textRule("Outside the enterprise filing rule", "This enterprise income tax master-file rule does not set a date for the partnership itself."),
        filing: [{ type: "none", detail: "The annual enterprise income tax return and its related-party reporting forms do not apply to the Chinese partnership itself.", sources: [cnEnterprise, cnRules] }]
      }
    },
    JP: {
      name: "Japan",
      since: "2017-04-01",
      ordinaryReturnDue: v => japanCompanyDue(v, 3), returnDateSource: jpExtension,
      returnDateLabel: "return due date with one-month extension",
      returnDateNote: "The ordinary corporate deadline is two months from the day following the business year-end. Under Corporation Tax Act article 75-2 a company whose shareholders’ meeting is normally held later (standard for audited companies) obtains a one-month extension, which then applies every year; that date is shown. The local file follows the extended return deadline. A company with an accounting auditor whose articles hold the shareholders’ meeting more than three months after year-end can instead be granted up to four extra months, making the deadline up to six months after year-end. The calculator accounts for weekends, the year-end closure and national holidays for deadlines in 2026–2027. Enter any other approved deadline.",
      scope: "For a corporation, test each foreign related party separately. Contemporaneous documentation generally applies if prior-year transactions with that party total at least JPY 5 billion, or intangible transactions with it total at least JPY 300 million. Use the current year if there is no prior year. The master-file test is prior-year consolidated group revenue of at least JPY 100 billion.",
      local: { kind: "returnDue", detail: "Prepare or obtain the local file by the deadline for filing the final corporation tax return. Below both thresholds, the NTA may still require pricing evidence on request." },
      master: { kind: "groupMonths", n: 12, detail: "A Japanese constituent entity or qualifying permanent establishment of a specified multinational group must submit the group master file electronically within one year of the ultimate parent’s fiscal year-end. A designated Japanese entity may submit for the group." },
      sources: [jpGuide, jpMinistry, jpDue, jpHolidays, jpReturn],
      filing: [{ type: "partial", detail: "Attach Schedule 17(4), Information on Foreign Related Parties, to the corporation tax return for relevant transactions. It identifies counterparties, amounts and transaction types. Local-file relief does not itself remove this return disclosure.", sources: [jpReturn, jpGuide] }],
      other: "Submit the group master file separately through e-Tax.",
      partnership: {
        scope: "For a Japanese Civil Code partnership (nin’i kumiai), investment limited partnership or limited liability partnership covered by NTA Circular 14-1-1, income and losses accrue directly to the partners. A corporate partner tests its own foreign related-party dealings. Select corporate treatment if the entity itself is classified as a corporation in Japan.",
        local: textRule("Check each corporate partner", "The tax-transparent partnership itself has no corporation tax return deadline for a local file. Test each corporate partner’s transactions and its own corporation return deadline."),
        master: textRule("Check the group’s Japanese corporate filer", "The NTA places the filing duty on in-scope Japanese corporations and foreign corporations with a Japanese permanent establishment. Check the corporate partners and permanent establishments in the group."),
        filing: [{ type: "none", detail: "The transparent partnership does not file corporate Schedule 17(4) in its own name. A corporate partner may have to attach this schedule to its own return for relevant foreign related-party transactions." }],
        sources: [jpPartnership, jpGuide, jpReturn],
        other: "Japanese LLPs and other specified partnerships have a separate member-income information return. Check whether the relevant partnership form must submit it.",
        otherSources: [jpMemberStatement, jpPartnership]
      }
    },
    KR: {
      name: "South Korea",
      since: "2024-01-01",
      scope: "The master and local files apply to a domestic corporation or a foreign corporation with a Korean place of business if annual sales exceed KRW 100 billion and qualifying transactions with foreign related parties exceed KRW 50 billion in that year.",
      local: { kind: "monthEnd", n: 12, detail: "Submit the local file within 12 months from the last day of the month containing the fiscal year-end. This is an annual submission." },
      master: { kind: "monthEnd", n: 12, detail: "Submit the master file within 12 months from the last day of the month containing the fiscal year-end. The same two thresholds apply." },
      sources: [krLaw, krDecree],
      professional: "Larger companies (for example prior-year revenue of KRW 7 billion or more, or externally audited companies) must file an external tax adjustment statement prepared by a registered tax accountant, CPA or lawyer with the corporate return; without it the return is treated as not filed. It does not cover the master or local file. Taken from practitioner summaries of Corporate Tax Act article 60; check the triggers in the Enforcement Decree.",
      professionalSources: [source("Korean Law Information Center · Corporate Tax Act", "https://www.law.go.kr/법령/법인세법")],
      filing: [{ type: "partial", detail: "A corporation with reportable dealings with specially related persons includes Form 52 with its corporate return. Its schedules cover purchases, sales and other operating transactions, and capital transactions. Apply the domestic rules defining reportable counterparties.", sources: [krDeals, krForm52] },
        { type: "adjustment", detail: "If the taxpayer files a return with an arm’s-length adjustment under article 6, submit the prescribed report of the transaction price adjustment with the return. The master file, local file and article 16 international-transaction statements have separate deadlines.", sources: [krAdjustment, krLaw] }],
      other: "Submit both annual files within 12 months of the end of the fiscal year-end month. Article 16(2) generally requires the international transaction statement, foreign affiliate summary income statement and pricing-method report within six months of that month-end. Check the applicable exemptions and any relief granted.",
      partnership: {
        scope: "Under the elected partnership taxation regime, partners are taxed on their allocated income. The firm files an income calculation and allocation return (Form 107) by the 15th day of the third month after the tax year-end month. Attachment rules depend on the partner group. Select corporate treatment if the entity files an ordinary corporation return.",
        local: textRule("Test article 16 separately", "The partnership allocation return sets no local-file preparation date. Where the structure includes a Korean corporation or a foreign corporation with a Korean place of business, separately check article 16’s annual sales and foreign related-party transaction tests."),
        master: textRule("Test article 16 separately", "The allocation return does not require the master file. An in-scope corporation has its own annual filing deadline under article 16."),
        filing: [{ type: "partial", detail: "For domestic corporate partners and qualifying foreign corporate partners, rule 46-2 includes the relevant corporate schedules with the partnership allocation return. These include Form 52 when applicable, giving related-party transaction amounts. Different attachments apply to other partner groups.", sources: [krPartAttachments, krForm52, krDeals] }],
        sources: [krPartnerTax, krAllocation, krPartAttachments, krLaw],
        other: ""
      }
    },
    ID: {
      name: "Indonesia",
      since: "2024-01-01",
      scope: "For taxpayers with affiliated dealings, either file is generally required if prior-year gross turnover exceeded IDR 50 billion, tangible goods transactions exceeded IDR 20 billion, or a services, interest, intangibles or other category exceeded IDR 5 billion. A lower-tax affiliate jurisdiction is a separate trigger. Annualise a short test year. The rule applies to qualifying partnerships subject to corporate income tax.",
      local: { kind: "months", n: 4, detail: "Use information available when the controlled transaction occurred. Have the local file available within four months of fiscal year-end, with a signed statement recording availability. Extending the return deadline (up to two months) does not move this date. Since PER-3/PJ/2026, companies may extend only if their financial statements or audit are not finished." },
      master: { kind: "months", n: 4, detail: "Have the master file available within four months of the Indonesian fiscal year-end. Article 17 requires the information available when the affiliated transactions occurred." },
      sources: [idRules, idSummary],
      filing: [{ type: "partial", detail: "Attach the Article 19 summary to the annual corporate income tax return. Appendix B asks which items the master and local files contain, including group activities, local dealings and the pricing analysis." },
        { type: "attestation", detail: "In the same Appendix B, the taxpayer or representative declares that both files were maintained using information available at the time of the transactions and gives the dates each file became available. Keep the availability statement with the files under article 18." }]
    },
    MY: {
      name: "Malaysia",
      sinceEnd: "2023-01-01",
      ordinaryReturnDue: malaysiaCompanyDue, returnDateSource: myProgrammes,
      returnDateNote: "For ordinary company e-C filings in YA 2023–2026, the IRB programmes allow seven statutory months plus one month of electronic filing grace. The calculated date assumes a single basis period ending at month-end. For a changed accounting date, a different assessment year, or a further approved extension, enter the actual deadline.",
      scope: "From YA 2023, full contemporaneous documentation generally applies above RM30 million of gross business income with at least RM10 million of cross-border controlled transactions, or above RM50 million of controlled financial assistance. A permanent establishment with controlled dealings prepares full documentation. Other taxpayers may qualify for minimum documentation or exemption, including the RM1 million exemption.",
      local: { kind: "returnDue", inputLabel: "Applicable return deadline (including accepted extension)", detail: "Rule 4 says to complete documentation before the return due date. In FAQ 7, the IRB gives the return deadline itself as the documentation date (31 July 2024 in its example) and recognises its filing grace period or an approved extension. Finishing on the preceding day provides a conservative planning date.", sources: [myRules, myTiming] },
      master: { kind: "returnDue", inputLabel: "Applicable return deadline (including accepted extension)", detail: "For a multinational group member preparing full documentation, include Schedule 1 group information in the same Malaysian file. The IRB gives the applicable return deadline as the completion date. Preparing it by the preceding day follows the strict wording of rule 4. Minimum documentation has different content requirements.", sources: [myRules, myAmendment, myTiming] },
      sources: [myRules, myAmendment, myTiming, myThresholds, myReturn, myProgrammes],
      filing: [{ type: "partial", detail: "Where applicable, company Form C asks for controlled-transaction information. The YA 2026 G13 attachment covers transaction types and amounts, functions and restructuring.", sources: [myReturn] },
        { type: "obligation", detail: "In the YA 2026 Form C attachment G13, identify the applicable category as exempt, minimum documentation or full documentation. This question concerns the duty to prepare it.", sources: [myReturn] }],
      request: "Keep the full or minimum documentation for production within 14 days of the tax authority’s written notice.",
      partnership: {
        scope: "The IRB exempts a partnership carrying on only domestic controlled dealings. Check the applicable full, minimum and exemption tests for a partnership with cross-border dealings. Determine the relevant filer’s actual return due date.",
        filing: [{ type: "unverified", detail: "Ordinary partnerships file Form P, while Malaysian limited liability partnerships file Form PT. The verified corporate controlled-transaction attachment is to Form C. Check the applicable partnership return for the selected assessment year.", sources: [myFiler, myThresholds, myReturn] }]
      }
    },
    SG: {
      name: "Singapore",
      sinceEnd: "2018-01-01",
      ordinaryReturnDue: values => singaporeAssessmentDate(values, "2020-01-01", "11-30"), returnDateSource: sgDue,
      returnDateNote: "From YA 2021 the ordinary corporate filing date is 30 November in the year after the basis period ends, including a short first period with business activity or income. First accounts longer than 12 months may span two assessments. Enter the due date for each basis period separately. A filing waiver or a first period with no business or income can remove the return obligation.",
      scope: "Section 34F applies to a company, firm or trust from YA 2019 if trade or business revenue exceeds SGD 10 million or documentation was required for the preceding basis period. Check the transaction-specific exemptions for the assessment year, including category thresholds and eligible domestic dealings.",
      local: { kind: "returnDue", detail: "Document prices when setting them. IRAS accepts documentation completed by the income tax return filing due date for the basis period as contemporaneous." },
      master: { kind: "returnDue", detail: "Where documentation is required, include the prescribed group-level information by the same return deadline. An existing group master file can be used if it covers the Singapore requirements." },
      sources: [sgAct, sgRules, sgDue, sgEarlier],
      filing: [{ type: "partial", detail: "Companies reporting more than SGD 15 million of related-party transactions under the IRAS calculation complete the related-party transactions form within Form C. It collects transaction amounts and details about counterparties. Keep the underlying transfer pricing documentation." }],
      request: "Submit the documentation within 30 days of an IRAS request.",
      partnership: {
        sinceEnd: "2025-01-01",
        ordinaryReturnDue: values => singaporeAssessmentDate(values, "2025-01-01", "04-18"), returnDateSource: sgPartnership,
        returnDateNote: "Section 34F links the file to the time for the firm’s return under section 71. An ordinary partnership e-files Form P by 18 April in the following year. The date assumes a single basis period. Use the assigned deadline if IRAS directs otherwise.",
        scope: "Section 34F expressly covers a firm. Apply the SGD 10 million or prior-period test and the transaction exemptions to the partnership. The precedent partner generally e-files Form P by 18 April. Use the applicable partnership filing deadline.",
        filing: [{ type: "none", detail: "For an ordinary partnership, retain the pricing records for an IRAS request. Form P can require accounts and other supporting documents. Its filing guide prescribes no transfer pricing file or preparation statement. The SGD 15 million related-party transaction schedule belongs to corporate Form C.", sources: [sgAct, sgRules, sgFormP] }]
      }
    },
    TH: {
      name: "Thailand",
      since: "2021-01-01",
      scope: "Related companies and juristic partnerships generally fall within section 71 ter if period revenue exceeds THB 200 million. Notification 407 governs the local documentation content for periods beginning on or after 1 January 2021. Certain transactions qualify for reduced comparability information.",
      local: textRule("Prepare for a Revenue Department request", "The local file is produced on written notice. The first notice allows 180 days from receipt. For later notices the period is 60 days, extendible for necessary cause to at most 120 days from receipt. The rules reviewed give no separate calendar date for preparing the file."),
      master: textRule("No separate master-file deadline", "Thai documentation rules prescribe local analysis and group relationship information. They do not prescribe a separate OECD master file."),
      sources: [thAct, thNotice, thForms, thProfile],
      filing: [{ type: "partial", detail: "Submit the annual related-party Disclosure Form (DF.50) with the P.N.D.50 corporate return. It identifies related companies or juristic partnerships and reports transaction amounts. The normal deadline is 150 days after the period ends. The Revenue Department provides for electronic submission of the disclosure.", sources: [thAct, thForms, thProfile] }]
    },
    TW: {
      name: "Taiwan",
      since: "2017-01-01",
      // Article 71 sets 1–31 May for the preceding calendar year. Approved non-calendar years are not covered here.
      ordinaryReturnDue: v => v.periodEnd.endsWith("-12-31") ? String(Number(v.periodEnd.slice(0, 4)) + 1).padStart(4, "0") + "-05-31" : "",
      returnDateSource: twDue,
      returnDateNote: "Article 71 of the Income Tax Act sets a filing period of 1 to 31 May for the preceding year. For an approved non-calendar fiscal year, enter the filing date yourself.",
      scope: "The rules cover profit-seeking enterprises, including partnerships, with controlled dealings. Alternative local evidence can be used below NT$300 million in total revenue or below NT$200 million in controlled transactions. Additional relief applies to certain enterprises with revenue from NT$300 million to below NT$500 million. For the master file both local annual revenue and cross-border controlled dealings must reach NT$3 billion and NT$1.5 billion respectively.",
      local: { kind: "returnFiled", detail: "Have the local transfer pricing report, or permitted substitute evidence, ready when filing the income tax return for the transaction year. Keep it for a written tax authority request." },
      master: { kind: "months", n: 12, detail: "File the master file within one year after fiscal year-end. An in-scope domestic constituent entity should already have it prepared when filing its income tax return. A designated domestic group member may act for the others." },
      sources: [twRules, twLocal, twMaster, twTax],
      filing: [{ type: "partial", detail: "When the disclosure conditions are met, the profit-seeking enterprise return reports relationships, counterparties and controlled transaction amounts on the prescribed schedules. In-scope group members also report the designated filing entity and relevant group details." }],
      other: "Submit the master file separately within one year of fiscal year-end.",
      professional: "Enterprises with revenue of NT$100 million or more, and financial, public and consolidated filers, must file a CPA-certified income tax return; the CPA reviews related-party transactions as part of this. The transfer pricing report itself needs no outside signature.",
      professionalSources: [source("Ministry of Finance · Rules on CPA-certified income tax returns", "https://law-out.mof.gov.tw/LawContent.aspx?id=FL005941")],
      request: "A requested local report is ordinarily due within one month of receiving the written notice."
    },
    VN: {
      name: "Vietnam",
      since: "2020-01-01",
      scope: "Corporate income taxpayers, including partnerships taxed as enterprises, must review their related-party dealings. File exemptions include revenue below VND 50 billion together with related dealings below VND 30 billion, APA-covered transactions, and qualifying routine businesses below VND 500 billion meeting the 5%, 10% or 15% activity-specific margin. Qualifying same-rate domestic dealings may also receive relief. Decree 255 applies from the 2026 corporate tax period.",
      local: { kind: "returnFiled", detail: "Complete the local file before submitting the annual corporate income tax finalization declaration. Retain the file and provide it if the tax authority requests it." },
      master: { kind: "returnFiled", detail: "Prepare the prescribed group file before submitting the annual corporate income tax finalization declaration, where the group documentation obligation applies." },
      sources: [vnRules, vnEarlier],
      ordinaryReturnDue: vietnamCompanyDue,
      returnDateSource: source("Decree 252/2026/ND-CP, articles 10(5)(a) and 3(7) (signed text)", "https://xdcs.cdnchinhphu.vn/446259493575335936/2026/7/15/252-ndcp-signed-17841052430171897600672.pdf"),
      returnDateNote: "The annual corporate income tax finalization return is due by the last day of the third month after year-end (Decree 252/2026, article 10(5)(a), under the Law on Tax Administration 108/2025, from 1 July 2026; the same rule as before). A deadline falling on a weekend or public holiday moves to the next working day; holidays are checked for 2026–2027 from the official public-sector holiday notices. There is no general extension; force majeure can give up to 60 days.",
      filing: [{ type: "partial", detail: "With the annual corporate tax finalization return, report relationships, transactions and any exemptions on Appendix I. Where required, complete Appendices II and III listing local and group file content. Retain the underlying reports for production on request." }]
    }
  });

  for (const [code, transparentLabel] of [["JP", "Income taxed directly to the partners"], ["KR", "Partnership taxation election applies"]]) {
    const { partnership, ...corporate } = globalThis.TPDeadlineCatalog[code];
    partnership.cases = [
      { id: "transparent", label: transparentLabel },
      { ...corporate, otherSources: corporate.otherSources || corporate.sources, id: "corporate", label: "Entity taxed as a corporation" }
    ];
  }

  const formP = source("IRB sample partnership Form P, YA 2025", "https://www.hasil.gov.my/wp-content/uploads/form_p2025_2.pdf");
  const formPT = source("IRB sample LLP Form PT, YA 2026, items F9–F10", "https://www.hasil.gov.my/wp-content/uploads/PT2026_2.pdf#page=18");
  const priorPT = source("IRB sample LLP Form PT, YA 2025", "https://www.hasil.gov.my/wp-content/uploads/samplerf_pt2025_2.pdf#page=18");
  const formDirectory = source("IRB return forms by taxpayer and year", "https://www.hasil.gov.my/en/muat-turun-borang/muat-turun-borang-selain-syarikat-selain-individu/");
  globalThis.TPDeadlineCatalog.MY.partnership.cases = [
    {id:"ordinary", label:"Ordinary partnership · Form P", versionByEnd:true, versions:[
      {since:"2025-01-01", filing:[{type:"none", detail:"The published YA 2025 Form P and its CP30 allocation statement do not request a local file, master file, TP extract or declaration that documentation exists.", sources:[formP]}]},
      {since:"2026-01-01", filing:[{type:"unverified", detail:"The most recent ordinary partnership return published in the IRB directory at review was YA 2025 Form P. It has no standard TP file or documentation-status field. The YA 2026 Form P was not yet listed.", sources:[formP,formDirectory]}]}
    ]},
    {id:"llp", label:"Limited liability partnership · Form PT", versionByEnd:true,
      scope:"For a Malaysian limited liability partnership, check the full, minimum and exempt documentation tests and use the filing date applicable to Form PT.",
      versions:[
      {since:"2025-01-01", filing:[
        {type:"none", detail:"The published YA 2025 and 2026 Form PT samples have no standard TP file attachment or statement that a local or master file exists.", sources:[formPT,priorPT]},
        {type:"otherQuestion", value:"Dealings with Labuan entities", detail:"Where applicable, item F9 identifies Labuan subsidiaries or related entities by name, registration number and TIN and asks whether the LLP transacted with each. Item F10 separately asks about payments to Labuan entities.", sources:[formPT,priorPT]}
      ]}
    ]}
  ];
})();
