(() => {
  'use strict';
  const source = (label, url) => ({label, url});
  const aeGuide = source('FTA transfer pricing guide, section 6', 'https://tax.gov.ae/en/content/transfer.pricing.guide.ctgtp1.aspx');
  const aeReturn = source('FTA corporate tax return guide, chapter 16', 'https://tax.gov.ae/datafolder/Files/Guides/CT/CT-Returns-EN-11-11-2024.pdf#page=117');
  const aeLaw = source('Corporate Tax Law, articles 16 and 55', 'https://tax.gov.ae/datafolder/Files/Legislation/Corporate%20Tax/CT%20law%20final/Federal-Decree-Law-No.47-24-10-2025.pdf');
  const aeTiming = {kind: 'returnFiled', detail: 'The FTA expects contemporaneous records when pricing the transaction or, at the latest, when submitting the tax return. This is the planning date for that expectation.'};
  const aeDue = source('FTA, corporate tax returns due within nine months of the tax period end', 'https://tax.gov.ae/en/media.centre/news/federal.tax.authority.urges.submission.of.corporate.tax.returns.and.settlement.of.corporate.tax.liabilities.within.nine.months.from.the.end.of.the.tax.period.aspx');
  const ilDue = source('PwC Worldwide Tax Summaries, Israel, tax administration (secondary source)', 'https://taxsummaries.pwc.com/israel/corporate/tax-administration');
  const israelForm = source('Israel Tax Authority, Form 1385', 'https://www.gov.il/en/service/itc-1385');
  const israelReg = source('Ministry of Finance, 2022 amendment to regulation 5', 'https://www.gov.il/he/departments/legalInfo/law10339');
  const kenyaAct = source('Kenya Income Tax Act, sections 18B–18F', 'https://kenyalaw.org/akn/ke/act/1973/16/eng@2026-07-01#part_IV__sec_18D');
  const kenyaRules = source('Kenya, Transfer Pricing Rules 2026, rules 8–9', 'https://kenyalaw.org/akn/ke/act/ln/2026/186/eng@2026-09-18/publication');
  const kenyaNotice = source('KRA notice on the company return, page 10', 'https://www.mygov.go.ke/sites/default/files/2024-09/MyGov%20JUNI%206%2C%202023.pdf#page=10');
  const kenyaTiming = {kind:'groupMonths', n:6, detail:'Section 18D(4) requires the completed file to be submitted within six months of the end of the multinational group’s reporting year. Use the group’s year-end. The 2026 TP Rules also require underlying pricing records at the time the transfer price is set.'};
  const luProfile = source('Luxembourg tax administration, country profile, documentation section', 'https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/transfer-pricing/transfer-pricing-country-profile-luxembourg.pdf#page=8');
  const luLaw = source('Luxembourg Income Tax Law, articles 56 and 56bis', 'https://impotsdirects.public.lu/dam-assets/fr/legislation/LIR/texte-coordonn-en-vigueur-au-1er-janvier-2026-ver-08052026.pdf');
  const luBill = source('Chamber of Deputies, bill 8186B', 'https://www.chd.lu/lu/dossier/8186B');
  const saLaw = source('ZATCA transfer pricing bylaws, articles 14–19', 'https://zatca.gov.sa/ar/RulesRegulations/Taxes/Documents/Transfer_Pricing_Bylaws_EN.pdf');
  const saGuide = source('ZATCA transfer pricing guidelines, documentation and disclosure form', 'https://zatca.gov.sa/en/HelpCenter/guidelines/Documents/Transfer%20Pricing%20Guidelines_Final_Manual.pdf');
  const saReform = source('ZATCA Board decision 8-2-23, Zakat transition', 'https://zatca.gov.sa/ar/RulesRegulations/Taxes/Documents/قرار%20مجلس%20الإدارة%20%20رقم%208-2-23.pdf');
  const saTiming = {kind:'earlierFiledDays', n:120, detail:'Have the file available when submitting the controlled transactions disclosure with the annual return. The ordinary filing limit is 120 days after year-end. An earlier submission brings the readiness date forward.'};
  const zaNotice = source('SARS Notice 1117, paragraphs 2–4', 'https://www.sars.gov.za/wp-content/uploads/Legal/SecLegis/LAPD-LSec-TAdm-PN-2017-02-CbC-report-and-Master-files-20-October-2017.pdf');
  const zaReturn = source('SARS ITR14 guide, transfer pricing sections', 'https://www.sars.gov.za/guide-to-complete-the-income-tax-return-itr14-for-companies/');
  const zaPartnership = source('SARS guidance on partnerships', 'https://www.sars.gov.za/businesses-and-employers/small-businesses-taxpayers/starting-a-business-and-tax/partnerships/');
  const zaGroup = {kind:'groupMonths', n:12, detail:'Paragraphs 2.1, 2.2 and 3.1 require the files to be submitted within twelve months of the group reporting fiscal year-end by a qualifying ultimate parent or local constituent filer.'};
  const zaTransparent = {kind:'text', value:'Assess each corporate partner', detail:'An ordinary South African partnership is fiscally transparent. Apply the applicable filing and recordkeeping tests to each corporate partner for its own period.'};

  Object.assign(globalThis.TPDeadlineCatalog, {
    AE: {
      name:'United Arab Emirates', since:'2023-06-01',
      ordinaryReturnDue: v => globalThis.TPDeadlineDates.monthsAfter(v.periodEnd, 9), returnDateSource: aeDue,
      returnDateNote: 'The corporate tax return is due within nine months of the end of the tax period.',
      scope:'Both files are required if the taxable person’s revenue is at least AED 200 million or it belongs to an MNE group with consolidated revenue of at least AED 3.15 billion in the relevant period. An unincorporated partnership generally applies the rules at partner level unless approved for entity-level taxation.',
      local:aeTiming, master:aeTiming, sources:[aeGuide, aeLaw, source('Ministry of Finance, Decision 97/2023','https://www.mof.gov.ae/wp-content/uploads/2023/05/Ministerial-Decision-No.-97-of-2023-for-the-Purposes-of-Federal-Decree-Law-No.-47-of-2022.pdf'), aeReturn],
      filing:[{type:'partial', detail:'The corporate tax return’s Related Party Transactions Schedule identifies related parties, transaction categories, amounts, market values and adjustments. It generally applies above AED 40 million in aggregate, with categories above AED 4 million disclosed. The Connected Persons Schedule separately covers payments or benefits above its AED 500,000 threshold. The files themselves are retained.',sources:[aeReturn,aeGuide]}]
    },
    IL: {
      name:'Israel', sinceEnd:'2022-12-31',
      ordinaryReturnDue: v => globalThis.TPDeadlineDates.monthsAfter(v.periodEnd, 5), returnDateSource: ilDue,
      returnDateNote: 'The statutory company return date is five months after the tax year ends (31 May for a calendar year). This date is taken from a secondary source and was not checked against the Ordinance. The Israel Tax Authority announces a yearly extension for companies filing through a tax representative, often to the autumn; check the announcement for your year.',
      scope:'For a taxpayer reporting a covered international related-party transaction under section 85A. The group-content requirement applies when the preceding year’s group turnover exceeded NIS 150 million. Apply this entry to the entity responsible for reporting the transaction.',
      local:{kind:'returnFiled',detail:'Use the filing date to plan for a Yes on Form 1385: the form asks whether the regulation 5 report exists on that date. The regulations separately require production within 30 days of a request.'},
      master:{kind:'returnFiled',detail:'Above the group threshold the regulation 5 report also covers group structure, business, intangibles, financing and financial position. The displayed date is the target for holding the complete report when signing Form 1385.'},
      sources:[israelForm,israelReg],
      filing:[{type:'partial',detail:'Attach Form 1385 for each reportable transaction. Identify the foreign party, describe the transaction, and give its amount, pricing method and applicable profit rate. Form 1585 separately identifies membership of a multinational group when applicable.',sources:[israelForm,source('Israel Tax Authority, Form 1585','https://www.gov.il/he/departments/legalInfo/law__tofes-1585')]},
        {type:'attestation',detail:'Form 1385 asks whether the taxpayer has the regulation 5 transfer pricing report at the date it files the return. It also includes an arm’s-length declaration.',sources:[israelForm]}]
    },
    KE: {
      name:'Kenya', sinceEnd:'2022-12-31',
      scope:'Section 18D(3) applies to an ultimate parent or constituent entity of a multinational enterprise group. Test membership under section 18F for a corporate or partnership business unit. The group’s reporting year determines the file deadlines.',
      local:kenyaTiming, master:kenyaTiming, sources:[kenyaAct,kenyaRules,kenyaNotice],
      filing:[{type:'partial',detail:'For companies, the iTax Income Tax Company Return (IT2C) asks about foreign related parties or controlled transactions. Sheet B2_Related_party_transaction captures the related-party transaction details, including transaction categories, values and pricing methods.',sources:[kenyaNotice]}],
      other:'Section 18D(3)–(4) requires both complete files to be filed with the Commissioner through the prescribed process. The B2 company-return schedule is a separate disclosure.',
      partnership:{scope:'For a partnership that qualifies as a constituent entity under section 18F, the same group-year filing clock applies. The KRA notice on sheet B2 specifically addresses the company return.',
        filing:[{type:'unverified',detail:'The KRA prescribes Form IT2P for partnerships. Its B2 notice covers the company return. A corresponding IT2P documentation question or attachment has not been verified.',sources:[kenyaNotice,source('KRA guide to partnership taxation and Form IT2P','https://www.kra.go.ke/images/publications/Taxation-of-Partnerships2-2.pdf')]}],
        other:'Both files are submitted under section 18D when the partnership is a qualifying constituent entity.'}
    },
    LU: {
      name:'Luxembourg', since:'2025-01-01', scope:'For businesses subject to the arm’s-length rules, including corporate partners where income is taxed at partner level. Taxpayers must substantiate the pricing of controlled transactions.',
      local:{kind:'text',value:'No prescribed local file deadline',detail:'Retain evidence of how arm’s-length pricing was established. The legislation reviewed does not set an annual OECD-format local file date.'},
      master:{kind:'text',value:'No prescribed master file deadline',detail:'The national profile identifies general substantiation duties. Bill 8186B is a legislative proposal.'},
      sources:[luLaw,luProfile,luBill], filing:[{type:'none',detail:'The national profile identifies no prescribed TP return or obligatory local/master file attachment or existence declaration under the standard regime. Ordinary tax-return questions and sector-specific information can still apply.'}]
    },
    SA: {
      name:'Saudi Arabia', since:'2024-01-01', scope:'For corporate income-tax payers and mixed taxpayers with controlled transactions, the ordinary file exemption is for aggregate arm’s-length controlled transactions of SAR 6 million or less in twelve months. Wholly Zakat-paying businesses keep the files if their controlled transactions exceed SAR 100 million (those between SAR 48 million and 100 million may opt in) for financial years starting in 2024 to 2026; from financial years starting in 2027 the threshold falls to SAR 48 million. Apply the rule to the business that files the Saudi return.',
      local:saTiming, master:saTiming, sources:[saLaw,saGuide,saReform],
      professional:'Outside certification required. A certificate from a licensed accountant in Saudi Arabia, confirming that the group’s transfer pricing policy has been applied consistently, is filed with the controlled transactions disclosure form and the return.',
      professionalSources:[saLaw,saGuide],
      filing:[{type:'partial',detail:'File the Disclosure Form of Controlled Transactions with the annual return. It identifies counterparties, controlled transaction categories, amounts and TP methods. A licensed public accountant’s affidavit on consistent application of the group TP policy accompanies it where required.'},
        {type:'attestation',detail:'The Disclosure Form also asks whether TP documentation is maintained. A file-threshold exemption can change the applicable response.',sources:[saLaw,saGuide,source('ZATCA, disclosure form FAQ 11','https://zatca.gov.sa/ar/HelpCenter/FAQs/Pages/Transfer-Pricing-FAQs-11.aspx')]}]
    },
    ZA: {
      name:'South Africa', since:'2025-01-01', scope:'For a resident above the R100 million potentially affected transaction test in Notice 1117, paragraph 2.3. Include reasonably expected totals without netting. Paragraphs 2.1 and 2.2 cover qualifying group reporting entities separately.',
      cases:[{id:'resident',label:'Resident company · transaction threshold'}, {id:'group',label:'Group reporting entity · Notice 1117, paragraphs 2.1–2.2',local:zaGroup,master:zaGroup,scope:'Use the group reporting fiscal year for the group filing obligation. A resident that also meets the separate paragraph 2.3 threshold should check that deadline using its own year-end.'}],
      local:{kind:'months',n:12,detail:'The separately filed local file is due within twelve months of the resident’s financial year-end. General transfer pricing recordkeeping duties also apply during the period.'},
      master:{kind:'months',n:12,detail:'Under paragraph 2.3, file by this date if the ultimate holding company is resident or another group member prepares a substantially OECD-conforming master file.'},
      sources:[zaNotice,zaReturn],filing:[{type:'partial',detail:'ITR14’s international and transfer pricing sections request information on affected transactions, including amounts paid or received by category, foreign parties and jurisdictions.',sources:[zaReturn]},
        {type:'attestation',detail:'Where the Transfer Pricing Supporting Information section applies, ITR14 asks whether the company has documentation supporting its pricing policy for the affected transactions.',sources:[zaReturn]}],
      other:'Submit the complete files required by Notice 1117 electronically through SARS eFiling, separately from ITR14.',otherSources:[zaNotice],
      partnership:{cases:[],scope:'For an ordinary South African partnership, each partner is taxed on its share. Select Corporation to assess a corporate partner.',local:zaTransparent,master:zaTransparent,other:'',sources:[zaPartnership,zaNotice],filing:[{type:'none',detail:'An ordinary partnership does not file a corporate ITR14 in its own right. Corporate partners assess their own return obligations.',sources:[zaPartnership,zaReturn]}]}
    }
  });
})();
