(() => {
  'use strict';
  const source = (label, url) => ({label, url});
  const timing = (value, detail) => ({kind: 'text', value, detail});
  const filing = (type, detail, ...sources) => ({type, detail, ...(sources.length ? {sources} : {})});

  const deLaw = source('German Fiscal Code §90(3)–(4)', 'https://www.gesetze-im-internet.de/ao_1977/__90.html');
  const deRecords = source('German record-keeping regulation §§1, 3 and 6', 'https://www.gesetze-im-internet.de/gaufzv_2017/BJNR236700017.html');
  const deAudit = source('Federal Ministry of Finance, transaction matrix and audit deadlines', 'https://www.bundesfinanzministerium.de/Content/EN/Downloads/Taxation/External-Tax-Relations/transaction-matrix.pdf?__blob=publicationFile&v=2');
  const frLaw = source('French Tax Procedures Code, article L13 AA', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048838902');
  const frAudit = source('DGFiP, documentation and audit timing, paragraphs 570–590', 'https://bofip.impots.gouv.fr/bofip/11463-PGP.html/identifiant=BOI-BIC-BASE-80-10-40-20251210');
  const frGuide = source('DGFiP transfer pricing guide, including form 2257-SD', 'https://www.impots.gouv.fr/sites/default/files/media/3_Documentation/guides_notices/guide_prix_transfert_pme.pdf');
  const gbLaw = source('UK Transfer Pricing Records Regulations 2023', 'https://www.legislation.gov.uk/uksi/2023/818');
  const gbScope = source('HMRC, qualifying multinational groups', 'https://www.gov.uk/hmrc-internal-manuals/international-manual/intm450020');
  const gbTiming = source('HMRC, timing for local and master files', 'https://www.gov.uk/hmrc-internal-manuals/international-manual/intm450050');
  const gbReturn = source('HMRC Form CT600, page 1', 'https://assets.publishing.service.gov.uk/media/69c543424a06660f085442bd/ct600.pdf#page=1');
  const gbSchedule = source('UK International Controlled Transaction Reporting Regulations 2026', 'https://www.legislation.gov.uk/uksi/2026/1156/made');
  const gbPeriod = source('HMRC, maximum corporation tax period', 'https://www.gov.uk/corporation-tax-accounting-period');
  const gbDue = source('HMRC, ordinary and exceptional company return filing dates', 'https://www.gov.uk/hmrc-internal-manuals/cotax-manual/com130070');
  const dkAgency = source('Danish Tax Agency, documentation, filing and return questions', 'https://skat.dk/en-us/businesses/companies-and-foundations/companies-and-foundations/transfer-pricing');
  const dkAmend = source('Danish Act 750 of 2025, section 3', 'https://www.retsinformation.dk/eli/lta/2025/750/pdf');
  const dkTiming = source('Danish Tax Agency, preparation and submission deadlines', 'https://info.skat.dk/data.aspx?oid=2232523');
  const dkPartner = source('Danish Tax Agency, taxation of partnerships', 'https://info.skat.dk/data.aspx?oid=1921971');
  const nlLaw = source('Dutch Corporate Income Tax Act, article 29g', 'https://wetten.overheid.nl/BWBR0002672/2026-01-01#HoofdstukVIIa_Artikel29g');
  const nlGuide = source('Dutch Tax Administration, group reporting and documentation', 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/internationaal/vermogen/country_by_country_reporting/');
  const nlCV = source('Dutch Tax Administration, limited partnerships from 2025', 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/ondernemen/onderneming_starten/rechtsvorm/commanditaire-vennootschap-cv');
  const nlDue = source('Dutch Tax Administration, ordinary, broken and short financial years', 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/vennootschapsbelasting/aangifte-vennootschapsbelasting-doen/');
  const nlWeekend = source('Dutch administrative tax decree, filing periods set by the inspector', 'https://zoek.officielebekendmakingen.nl/stcrt-2023-31898.html');
  const ieLaw = source('Irish Finance Act 2019, section 27, inserting section 835G', 'https://www.irishstatutebook.ie/eli/2019/act/45/section/27/enacted/en/html');
  const ieGuide = source('Irish Revenue, transfer pricing documentation requests', 'https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-35a/35a-01-05.pdf');
  const ieCT1 = source('Irish Revenue, 2025 Form CT1, transfer pricing panel', 'https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-38/38-02-01J.pdf#page=5');
  const ieCT12020 = source('Irish Revenue, 2020 Form CT1, transfer pricing panel', 'https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-38/38-02-01E.pdf#page=6');
  const iePartner = source('Irish Revenue, relevant persons and partnerships', 'https://www.revenue.ie/en/tax-professionals/tdm-wm/income-tax-capital-gains-tax-corporation-tax/part-35a/35a-01-01.pdf');
  const ieFirms = source('Irish Revenue, partnership return Form 1 (Firms) 2025', 'https://www.revenue.ie/en/self-assessment-and-self-employment/documents/form1-firms.pdf');
  const ieDue = source('Irish Revenue, company return dates and ROS, section 1.1', 'https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-47/47-06-08.pdf#page=2');
  const ieDueLaw = source('Irish Finance Act 2012, Schedule 4 inserting section 959A', 'https://www.irishstatutebook.ie/eli/2012/act/9/schedule/4/enacted/en/html');
  const plLaw = source('Polish CIT Act, articles 11k–11t', 'https://eli.gov.pl/api/acts/DU/1992/86/text/U/D19920086Lj.pdf#page=53');
  const plGuide = source('Polish Ministry of Finance, documentation and TPR', 'https://podatki.gov.pl/ceny-transferowe');
  const plForms = source('Polish Ministry of Finance, TPR questions and answers', 'https://podatki.gov.pl/media/vuxkgygv/informator-tpr-2025-wersja-finalna.pdf');
  const plCalendar = source('Polish Tax Ordinance, article 12(5)', 'https://eli.gov.pl/api/acts/DU/2026/622/text/T/D20260622L.pdf#page=8');
  const plHolidays = source('Polish statutory holidays, article 1', 'https://eli.gov.pl/api/acts/DU/1951/28/text/U/D19510028Lj.pdf#page=1');
  const esLaw = source('Spanish Corporate Income Tax Regulation, articles 13, 15 and 16', 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-7771#a13');
  const esFOV = source('Spanish Tax Agency, FOV and the Form 200 reference', 'https://sede.agenciatributaria.gob.es/Sede/ayuda/consultas-informaticas/impuesto-sobre-sociedades-ayuda-tecnica/formulario-operaciones-vinculadas.html');
  const es232 = source('Spanish Tax Agency, Form 232 instructions', 'https://sede.agenciatributaria.gob.es/static_files/Sede/Procedimiento_ayuda/GI43/Instrucciones_Modelo_232.pdf');
  const esPartner = source('Spanish Tax Agency, entities and income attribution', 'https://sede.agenciatributaria.gob.es/Sede/irpf/empresarios-individuales-profesionales/entidades-regimen-atribucion-renta.html');
  const es184 = source('Spanish Tax Agency, annual Form 184', 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GI04.shtml');
  const esDue = source('Spanish Tax Agency, corporate return deadlines and local holidays', 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/4-impuesto-sobre-sociedades/4_9-declaracion/4_9_1-plazo-presentacion.html');
  const itLaw = source('Italian Revenue Agency, order no. 360494, sections 5, 6 and 8', 'https://www.agenziaentrate.gov.it/portale/documents/20143/2794495/Provv_prot_0360494_del_23112020.pdf/87a55907-b275-a3b5-1bc7-a6e316b70fef');
  const itGuide = source('Italian Revenue Agency, Circular 15/E of 2021', 'https://www.agenziaentrate.gov.it/portale/documents/20143/3930122/Circolare+oneri+documentali+TP+26+11+21+h.+13.20+-+REV.pdf/5f23fab7-0853-68c6-cb5d-868fdfed9490');
  const itSC = source('Italian Ministry of Finance, corporate return RS106', 'https://www.finanze.gov.it/export/sites/finanze/.galleries/Documenti/Varie/Relazione-evasione-fiscale-e-contributiva-2023_26set-finale.pdf#page=108');
  const chGuide = source('Swiss Federal Tax Administration, transfer pricing, section 6', 'https://www.estv.admin.ch/dam/en/sd-web/Krpr5POhdBY7/b-verrechnungspreise.pdf#page=19');
  const chFAQ = source('Swiss Federal Tax Administration, transfer pricing questions', 'https://www.estv.admin.ch/en/questions-and-answers');
  const itDue = source('Italian Revenue Agency, Redditi SC instructions, general part (filing deadline)', 'https://www.agenziaentrate.gov.it/portale/documents/20143/5770302/Parte+generale_SC.pdf/edbb003a-a32f-6256-4ff4-3baac5f0fb5a');
  const beDue = source('FPS Finance, deadlines for filing the corporate income tax return (with PwC and EY summaries, 2026)', 'https://finance.belgium.be/en/E-services/biztax/deadline-filing-returns');
  const nlExtension = source('Dutch Tax Administration, extension scheme for tax advisers (corporate income tax)', 'https://download.belastingdienst.nl/belastingdienst/docs/uitstel_belastingconsulent_vpb1061z51fd.pdf');
  const nlExtensionLink = source('Dutch Parliament, Kamerstuk 34651 no. 14 (files due by the extended filing term)', 'https://zoek.officielebekendmakingen.nl/kst-34651-14.html');
  const atDue = source('Austrian Federal Fiscal Code (BAO), section 134a (quota system)', 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10003940&Paragraf=134a');
  const dkDue = source('Danish Tax Agency, tax return for companies and foundations (deadlines)', 'https://skat.dk/en-us/businesses/companies-and-foundations/companies-and-foundations/tax-return-for-companies-and-foundations');
  const atLaw = source('Austrian Transfer Pricing Documentation Act, sections 3, 8 and 15', 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20009608');
  const atGuide = source('Austrian Ministry of Finance, Transfer Pricing Guidelines 2021, 2025 edition', 'https://findok.bmf.gv.at/findok/iwg/80/80297/80297.2.pdf');
  const beLocal = source('Belgian Income Tax Code, article 321/5, local file', 'https://www.minfin.fgov.be/myminfin-web/pages/public/fisconet/document/9b3d1e8e-06d4-4ef2-9e73-7068e9d12bda');
  const beMaster = source('Belgian Income Tax Code, article 321/4, master file', 'https://www.minfin.fgov.be/myminfin-web/pages/public/fisconet/document/48758c6b-cc09-4590-9a06-4cf1d9b3612f');
  const beEntity = source('Belgian Income Tax Code, article 321/1, constituent entities', 'https://www.minfin.fgov.be/myminfin-web/pages/public/fisconet/document/129baa26-7ae9-4297-b283-0995bac32b1b');
  const beTaxpayer = source('Belgian FPS Finance, entities filing a corporate return', 'https://finances.belgium.be/fr/entreprises/impot_des_societes/declaration');
  const beReturn = source('Belgian corporate tax return, assessment year 2026, page 15', 'https://finances.belgium.be/sites/default/files/downloads/121-declaration-isoc-2026.pdf#page=15');
  const beForms = source('Belgian FPS Finance, current BEPS 13 forms and XML', 'https://finances.belgium.be/fr/E-services/beps13/comment-cr%C3%A9er-les-fichiers-beps-13-au-format-xml');
  const beNotices = source('Belgian FPS Finance, form-specific filing notices', 'https://finance.belgium.be/en/E-services/beps13');
  const esOptionalFOV = filing('filingConfirmation', 'Submit the FOV electronically before Form 200, then enter its NRS receipt number in the return. The FOV identifies related parties, transactions, amounts and valuation method.', esFOV, esLaw);
  const transparent = timing('No entity-level corporate filing date', 'Check the corporate partner’s own tax year and scope if the partner needs documentation.');

  function ukReturnDate({periodEnd}) {
    const dates = globalThis.TPDeadlineDates;
    if (!dates.valid(periodEnd) || periodEnd < '2023-04-01') return '';
    const nextYear = dates.addMonths(periodEnd, 12);
    return dates.isMonthEnd(periodEnd) ? dates.endOfMonth(nextYear) : nextYear;
  }

  function dutchReturnDate({periodStart, periodEnd}) {
    const dates = globalThis.TPDeadlineDates;
    if (!dates.valid(periodEnd) || periodEnd < '2023-12-31' || !dates.valid(periodStart)) return '';
    // A stub uses a different return calendar. Without a start, the filing notice is needed.
    if (periodStart !== dates.addDays(dates.addMonths(periodEnd, -12), 1)) return '';
    if (periodEnd.endsWith('-12-31')) return dates.endOfMonth(dates.addMonths(periodEnd, 5));
    const fiveMonths = dates.addMonths(periodEnd, 5);
    return dates.isMonthEnd(periodEnd) ? dates.endOfMonth(fiveMonths) : fiveMonths;
  }

  function irishReturnDate({periodEnd}) {
    const dates = globalThis.TPDeadlineDates;
    if (!dates.valid(periodEnd) || periodEnd < '2023-01-01') return '';
    const nineMonths = dates.addMonths(periodEnd, 9);
    if (!nineMonths) return '';
    return nineMonths.slice(-2) > '23' ? nineMonths.slice(0, 8) + '23' : nineMonths;
  }

  function spanishReturnDate({periodEnd}) {
    const dates = globalThis.TPDeadlineDates;
    // For other periods the adoption date of the relevant Form 200 can affect the deadline.
    if (!dates.valid(periodEnd) || !periodEnd.endsWith('-12-31') || periodEnd < '2024-12-31') return '';
    const july25 = dates.addDays(dates.addMonths(periodEnd, 6), 25);
    if (!july25) return '';
    const weekDay = new Date(july25 + 'T00:00:00Z').getUTCDay();
    if (weekDay === 6) return dates.addDays(july25, 2);
    if (weekDay === 0) return dates.addDays(july25, 1);
    return july25;
  }

  // Western Easter dates (2022–2035) from the US Census Bureau's Gregorian tables.
  const easterInPoland = [
    '04-17', '04-09', '03-31', '04-20', '04-05', '03-28', '04-16',
    '04-01', '04-21', '04-13', '03-28', '04-17', '04-09', '03-25'
  ];
  const fixedPolishHolidays = new Set(['01-01', '01-06', '05-01', '05-03', '08-15', '11-01', '11-11', '12-25', '12-26']);

  function polishWorkingDay(iso) {
    const dates = globalThis.TPDeadlineDates;
    while (dates.valid(iso)) {
      const year = Number(iso.slice(0, 4));
      if (year < 2022 || year > 2035) return '';
      const easter = year + '-' + easterInPoland[year - 2022];
      const day = iso.slice(5);
      const weekday = new Date(iso + 'T00:00:00Z').getUTCDay();
      const holiday = fixedPolishHolidays.has(day) || (year >= 2025 && day === '12-24')
        || iso === dates.addDays(easter, 1) || iso === dates.addDays(easter, 60);
      if (weekday !== 0 && weekday !== 6 && !holiday) return iso;
      iso = dates.addDays(iso, 1);
    }
    return '';
  }

  Object.assign(globalThis.TPDeadlineCatalog, {
    DE: {
      name: 'Germany', since: '2025-01-01',
      scope: 'Cross-border business dealings covered by section 90(3). Smaller enterprises satisfying both limits (goods up to €6 million and other dealings up to €600,000) can use the simplified evidence rules in section 6 GAufzV. The master file threshold is tested separately.',
      local: timing('No fixed annual date for ordinary transactions', 'Keep evidence of the facts and pricing analysis. For extraordinary transactions, records prepared within six months after the end of the financial year qualify as timely under section 3 GAufzV.'),
      master: timing('Be ready for an audit or request', 'An enterprise in a multinational group needs a master file if its own prior-year turnover was at least €100 million. Section 90 sets a production clock. It gives no general year-end preparation date.'),
      filing: [filing('none', 'Section 90 documentation is produced on request or audit. The local file, master file and transaction matrix are outside the ordinary return package.', deLaw, deAudit)],
      request: 'For audit orders notified from 1 January 2025, the matrix, required master file and extraordinary-transaction records normally reach the authority within 30 days of notification, even for earlier periods. Other local records are due within 30 days of a request. Special audits and justified extensions can differ.',
      sources: [deLaw, deRecords, deAudit], requestSources: [deLaw, deAudit],
      cases: [{id: 'ordinary', label: 'Ordinary transactions'}, {
        id: 'extraordinary', label: 'Extraordinary transactions',
        local: {kind: 'months', n: 6, detail: 'For the extraordinary transaction, section 3 GAufzV treats records prepared within six months after its financial year-end as contemporaneous. The ordinary local file retains its separate production rules.', sources: [deRecords, deLaw]}
      }]
    },
    FR: {
      name: 'France', since: '2024-01-01',
      scope: 'French legal entities with cross-border dealings with associated entities. Article L13 AA applies from €150 million of turnover excluding VAT or gross balance-sheet assets, including qualifying controlling or controlled entities and tax-group members.',
      local: timing('When setting prices and at audit opening', 'Prepare or update the analysis as prices are set. Have the electronic local file available on the opening date stated in the accounting audit or examination notice. Review transaction data annually.'),
      master: timing('When setting prices and at audit opening', 'Maintain the group overview alongside the local file. DGFiP recommends annual review and updating. Both files must be available at the opening of the audit.'),
      filing: [filing('none', 'The article L13 AA files are held for tax examination. The annual TP declaration has a separate filing deadline.', frAudit, frGuide)],
      other: 'Form 2257-SD is an electronic summary of group pricing policies and local transactions due within six months after the annual results-return deadline. Its separate €50 million test and group/control rules may apply even below the documentation threshold.',
      sources: [frLaw, frAudit, frGuide],
      partnership: {scope: 'Check whether the partnership qualifies as a French legal entity, or has an in-scope French establishment, under article L13 AA. The thresholds, related dealings and group conditions still apply.'}
    },
    GB: {
      name: 'United Kingdom', since: '2023-04-01', maxPeriodDays: 366,
      ordinaryReturnDue: ukReturnDate, returnDateSource: gbDue,
      returnDateNote: 'Assumes the company’s accounts close on the selected tax period end and HMRC issued its filing notice in time. A longer period of accounts or later notice can produce a later filing date.',
      scope: 'UK corporation tax periods starting on or after 1 April 2023. The specified records regime applies to qualifying MNE groups meeting the €750 million group-revenue test with material controlled transactions. UK-to-UK and advance pricing agreement exemptions can apply.',
      local: {kind: 'returnDue', detail: 'HMRC expects the local file to be finalised by the due date of the UK return. The regulations impose record-keeping duties. HMRC uses the filing date as the earliest date for a formal notice.'},
      master: {kind: 'parentReturnDue', detail: 'HMRC cites the ultimate parent’s return due date as the benchmark for reviewing and updating the group master file. The UK entity still needs access to the file for an HMRC notice.'},
      filing: [filing('none', 'Keep the two files for an HMRC notice. Neither file is routinely attached to CT600, and its transfer pricing boxes do not certify that the files are complete.', gbTiming, gbReturn),
        filing('adjustment', 'Use CT600 box 70 if a compensating adjustment is claimed. Box 75 concerns entitlement to the SME exemption.', gbReturn)],
      request: 'HMRC generally regards 30 days as reasonable. Use the time stated in the information notice.', requestSources: [gbTiming],
      versions: [{since: '2027-01-01', other: 'Qualifying reporting entities submit an International Controlled Transactions Schedule. For ordinary periods ending by 30 September 2027, the deadline is the later of 30 September 2028 and the date specified by HMRC notice. Later periods normally follow the corresponding return deadline.', otherSources: [gbSchedule]}],
      sources: [gbTiming, gbLaw, gbScope, gbPeriod],
      partnership: {since: '2024-04-06', scope: 'For UK income tax the rules start in tax year 2024–25 (6 April 2024). Use the partnership return filing deadline where the partnership belongs to a qualifying MNE group. The obligation falls on the person required to make the partnership return.',
        local: {kind: 'returnDue', inputLabel: 'Statutory partnership return due date', detail: 'HMRC treats the partnership return filing date as the local-file benchmark and the earliest date for a notice.'},
        filing: [filing('none', 'The specified records are kept for an HMRC notice. The record regulations do not require the two files or a statement about their preparation on the partnership return.', gbLaw, gbTiming)]}
    },
    DK: {
      name: 'Denmark', since: '2025-01-01',
      ordinaryReturnDue: v => globalThis.TPDeadlineDates.monthsAfter(v.periodEnd, 6), returnDateSource: dkDue,
      returnDateNote: 'The Danish Tax Agency gives the usual company return deadline as six months after the income year ends; the exact date for the company is shown in E-tax. Holidays and individual extensions are not adjusted.',
      scope: 'Companies with controlled transactions within the written-documentation rules. From income year 2025, test both the DKK 5 million transaction and DKK 50 million year-end receivable/debt limits, including special exceptions for intangibles and certain jurisdictions. Smaller groups may have limited obligations.',
      local: {kind: 'afterReturnDays', n: 60, detail: 'Prepare the file throughout the income year as transactions take place. The displayed 60-day date is the outer limit to finalise and separately submit it. Check the applicable business-day deadline or extension in DIAS.', sources: [dkTiming, dkAgency]},
      master: {kind: 'afterReturnDays', n: 60, detail: 'Prepare the group file throughout the year. The 60-day date is the ordinary outer limit for a completed file and separate submission. If the current file is unavailable, SKAT accepts a recent prior-year file under specified conditions, then requires the current file. Check the applicable date in DIAS.', sources: [dkTiming, dkAgency]},
      filing: [filing('partial', 'In the DIAS corporate tax return, complete the Controlled transactions section on the dealings (fields 503, 503a/b, 505a, 542 and 542a as applicable). Hydrocarbon taxpayers using the hydrocarbon forms attach 05.022.', dkAgency),
        filing('obligation', 'State in the DIAS return whether the company is subject to the written-documentation obligation. This controls access to the separate upload module.', dkAgency)],
      other: 'Submit the full files separately via the DIAS transfer pricing module within 60 days after the return deadline. From income year 2025 an extension of the company’s return deadline also shifts this deadline. Verify the date in DIAS.',
      sources: [dkAgency, dkAmend, dkTiming],
      partnership: {scope: 'For an ordinary transparent I/S or K/S, taxation rests with the partners. Check a Danish corporate partner using its own company return and period. A reclassified, independently taxable entity needs its own scope assessment.',
        local: transparent, master: transparent, other: '', sources: [dkPartner, dkAgency],
        filing: [filing('none', 'A transparent partnership has no corporate income tax return of its own. In-scope corporate partners report through the controlled-transactions section of their returns.', dkPartner, dkAgency)]}
    },
    NL: {
      name: 'Netherlands', since: '2016-01-01',
      // Extended term for a return filed through a tax adviser: up to the end of the 16th month after year-end.
      ordinaryReturnDue: v => {
        const d = globalThis.TPDeadlineDates;
        return dutchReturnDate(v) ? d.endOfMonth(d.addMonths(v.periodEnd.slice(0, 8) + '01', 16)) : '';
      },
      returnDateSource: nlExtension, returnDateLabel: 'return due date with tax-adviser extension',
      returnDateNote: 'The ordinary return is due five months after year-end (before 1 June for a calendar year). A company can ask for five more months itself; through a tax adviser’s extension scheme the term runs to the end of the sixteenth month after year-end (30 April of the second following year for a calendar year), and that later date is shown. The Tax Administration can call in an individual return earlier. The State Secretary confirmed that the files are due by the end of the extended filing term, even if the return is filed earlier (Kamerstuk 34651 no. 14). For a short or uncertain period, use the deadline on the filing invitation.',
      scope: 'Dutch corporate income taxpayers in an MNE group with consolidated group revenue of at least €50 million in the immediately preceding reporting year. The general article 8b pricing-evidence obligation also reaches transactions below that threshold.',
      local: {kind: 'returnDue', detail: 'Include the local file for cross-border group transactions and applicable permanent-establishment profit allocations in the taxpayer’s records within the period allowed for the corporate return.'},
      master: {kind: 'returnDue', detail: 'Keep the group file for the return year in the Dutch taxpayer’s records by the same filing deadline.'},
      filing: [filing('none', 'Article 29g requires both files to be kept in the taxpayer’s own records. They are available to the Tax Administration upon request.', nlLaw, nlGuide)],
      sources: [nlLaw, nlGuide, nlWeekend, nlExtensionLink],
      partnership: {since: '2025-01-01', scope: 'Since 1 January 2025, a Dutch limited partnership (CV) generally has no separate corporate tax liability. A CV independently taxable under another provision, for example as a reverse hybrid, applies its own article 29g tests.', sources: [nlCV, nlLaw],
        cases: [{id: 'transparent', label: 'Ordinary transparent CV', local: transparent, master: transparent,
          filing: [filing('none', 'An ordinary transparent CV has no separate corporate income tax return.', nlCV)]},
          {id: 'taxable', label: 'CV independently subject to corporate tax'}]}
    },
    IE: {
      name: 'Ireland', since: '2020-01-01',
      ordinaryReturnDue: irishReturnDate, returnDateSource: ieDue,
      returnDateNote: 'Assumes a timely electronic CT1 and payment through ROS. Use the earlier of nine months after period-end and the 23rd of that month. Winding up, recognised relief or a different filing route can change the date.',
      scope: 'Relevant persons with arrangements subject to Part 35A. Test MNE group revenue in the fiscal year corresponding, or substantially coinciding, with the chargeable period. Local file from €50 million, master file from €250 million. The SME exemption and statutory exclusions can apply.',
      local: {kind: 'returnDue', detail: 'Prepare the local file by the date the relevant person’s return for the chargeable period is required, if the €50 million group threshold is met.'},
      master: {kind: 'returnDue', detail: 'Prepare the master file by that same statutory return date if the €250 million group threshold is met.'},
      filing: [filing('none', 'Retain the files for Revenue. The CT1 requires neither file, an extract, nor a certification that the files have been prepared.', ieLaw, ieCT1),
        filing('obligation', 'The Form CT1 transfer pricing panel asks whether a local file and a master file are required. The 2025 form also asks about the SME exemption and CbC reporting.', ieCT1, ieCT12020)],
      request: 'Provide the requested records within 30 days of an Irish Revenue written request.', requestSources: [ieLaw, ieGuide],
      sources: [ieLaw, ieGuide, ieCT1, ieDueLaw],
      partnership: {scope: 'Identify the corporate partner chargeable on the activities. The file deadlines below use that relevant person’s return due date if its group meets the thresholds. Form 1 (Firms) is the partnership return.', sources: [ieLaw, iePartner, ieFirms],
        local: {kind: 'returnDue', inputLabel: 'Applicable corporate partner’s statutory return due date', detail: 'For an in-scope corporate partner, section 835G uses the due date of its return for the chargeable period, subject to the €50 million group threshold.'},
        master: {kind: 'returnDue', detail: 'Use the same corporate partner return deadline if its group meets the €250 million master-file threshold.'},
        filing: [filing('none', 'The 2025 partnership Form 1 (Firms) has no local-file or master-file attachment or preparation question. An in-scope corporate partner answers the documentation-obligation questions on its own CT1. Verify other years against the relevant Form 1.', ieFirms, ieCT1)]}
    },
    PL: {
      name: 'Poland', since: '2022-01-01',
      scope: 'A homogeneous controlled transaction generally exceeds PLN 10 million for goods or financing, or PLN 2 million for services or other transactions. Exemptions and special tax-haven thresholds apply. The master-file test includes consolidation and prior consolidated revenues above PLN 200 million.',
      local: {kind: 'monthEnd', n: 10, adjust: polishWorkingDay, detail: 'Complete the electronic local file by the end of the tenth month after the tax year. A Saturday, Sunday or statutory holiday rolls to the next working day. The calendar covers due dates in 2022–2035 under current law.', sources: [plLaw, plCalendar, plHolidays]},
      master: {kind: 'monthEnd', n: 12, adjust: polishWorkingDay, detail: 'Where the entity has a local-file duty and is fully or proportionately consolidated in a qualifying group, append the group file by the end of the twelfth month after its tax year. The working-day calendar covers deadlines in 2022–2035.', sources: [plLaw, plCalendar, plHolidays]},
      filing: [filing('none', 'The local file and master file are kept for a request. The TP information and the declaration about the local documentation belong in the separate TPR filing.', plLaw, plForms)],
      other: 'The separate electronic TPR-C or TPR-P is generally due by the end of the eleventh month after tax year-end. It identifies transactions and their pricing, with the statutory declaration on the local file and arm’s-length terms where applicable.',
      request: 'Supply the applicable files within 14 days of service of a standard records request.', requestSources: [plLaw],
      sources: [plLaw, plGuide, plForms],
      partnership: {scope: 'Use the partnership’s relevant reporting period. The Ministry confirms that Polish limited partnerships and limited joint-stock partnerships report under CIT using TPR-C. A general partnership’s form depends on its tax status. See question 26 in the Ministry’s TPR guidance.'}
    },
    ES: {
      name: 'Spain', since: '2016-01-01',
      ordinaryReturnDue: spanishReturnDate, returnDateSource: esDue,
      returnDateNote: 'For a 31 December year-end, the ordinary Form 200 deadline is 25 July, moved to the next working day. Saturdays and Sundays are included in the adjustment. Confirm any regional or local holiday, special extension or other fiscal year-end.',
      scope: 'Spanish corporate taxpayers or Spanish permanent establishments with non-exempt related-party transactions. Article 13 excludes, among others, dealings of up to €250,000 with the same related person at market value, subject to the statutory regime. Group documentation applies from €45 million net turnover. Local documentation can be simplified below that threshold.',
      local: {kind: 'returnDue', detail: 'Have the taxpayer-specific documentation available from the end of the voluntary return filing period. Eligible smaller businesses may instead use the standardised FOV procedure before filing Form 200.'},
      master: {kind: 'returnDue', detail: 'If group documentation is required, have the article 15 group information available from the end of the voluntary corporate return filing period.'},
      filing: [filing('none', 'The ordinary Form 200 filer retains the required files for AEAT. Eligible smaller businesses can choose the FOV procedure.', esLaw, esFOV)],
      cases: [{id: 'ordinary', label: 'Ordinary Form 200 filer'}, {
        id: 'fov', label: 'Eligible small entity choosing the standardised FOV',
        local: {kind: 'returnFiled', detail: 'Complete and transmit the standardised FOV before actually submitting Form 200. Both steps may take place on the date shown if the FOV is filed first.', sources: [esFOV, esLaw]},
        master: timing('Group documentation threshold not met', 'This simplified route assumes the turnover test for small enterprises in article 101 and eligibility under article 16.4. Check group turnover and the exclusions for specific transaction types.'),
        filing: [filing('none', 'The FOV is transmitted before Form 200. The corporate return itself contains the receipt reference.', esFOV), esOptionalFOV]
      }],
      other: 'Form 232 is a separate information return for qualifying related-party transactions and other reportable cases. Its ordinary filing month is the month after ten months following period-end.',
      sources: [esLaw, esFOV, es232],
      partnership: {scope: 'Select the entity’s tax treatment. A Spanish civil partnership with legal personality and a commercial purpose can be a corporate taxpayer. An ordinary income-attribution entity reports its members’ shares separately.', sources: [esPartner, es184, esLaw],
        cases: [{id: 'transparent', label: 'Ordinary income-attribution entity', local: transparent, master: transparent,
          other: 'Where applicable, submit the separate annual information return on income attribution (Form 184).',
          filing: [filing('none', 'An ordinary income-attribution entity has no corporate Form 200 of its own. Check the obligations of corporate partners on their own returns.', esPartner, es184)]},
          {id: 'taxable', label: 'Partnership independently subject to corporate tax'},
          {id: 'fov', label: 'Corporate taxpayer using the eligible FOV option',
            local: {kind: 'returnFiled', detail: 'Transmit the standardised FOV before submitting the corporate Form 200.'},
            master: timing('Group documentation threshold not met', 'This route assumes eligibility for the article 16.4 simplified form after applying the small-entity tests.'),
            filing: [filing('none', 'The FOV is filed separately before the return.', esFOV), esOptionalFOV]}]}
    },
    IT: {
      name: 'Italy', sinceEnd: '2020-11-23',
      ordinaryReturnDue: v => {
        // Last day of the tenth month; a weekend or fixed national holiday moves it to the next working day.
        const d = globalThis.TPDeadlineDates;
        const holidays = ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'];
        let due = d.nextWeekday(d.endOfMonth(d.addMonths(v.periodEnd, 10)));
        while (due && holidays.includes(due.slice(5))) due = d.nextWeekday(d.addDays(due, 1));
        return due;
      }, returnDateSource: itDue,
      returnDateNote: 'Modello Redditi SC is due by the last day of the tenth month after the tax period ends (DPR 322/1998, article 2(2)), moved to the next working day after a weekend or national holiday (Easter Monday is not checked). There is no general extension. A return filed within 90 days after the deadline is still valid but penalised.',
      scope: 'Taxpayers choosing the documentation regime for penalty protection on covered cross-border dealings. The 2020 order applies from the tax period in progress on 23 November 2020. The ordinary case assumes a timely original return. Special late, corrective and remedial filings have conditions.',
      local: {kind: 'returnFiled', detail: 'For the ordinary election, the authorised representative or delegate must electronically sign and timestamp the Documentazione Nazionale no later than the date the income tax return is actually submitted.'},
      master: {kind: 'returnFiled', detail: 'The authorised representative or delegate must also electronically sign and timestamp the master file by submission of that return. A group-prepared master file still needs the prescribed formalities.'},
      filing: [filing('attestation', 'In the annual Modello Redditi transfer-pricing section of Quadro RS, tick “Possesso documentazione” to communicate possession for penalty protection. Retain the signed files.', itLaw, itGuide),
        filing('partial', 'The transfer pricing panel also reports aggregate positive and negative income components for covered dealings. For companies, the Ministry illustrates these at RS106 columns 5 and 6. Use the line for the filer’s form and year.', itGuide, itSC)],
      request: 'Deliver the files within 20 days of a tax authority request. Circular 15/E addresses late declarations, corrections and remissione in bonis separately.', requestSources: [itLaw, itGuide],
      sources: [itLaw, itGuide],
      partnership: {scope: 'An in-scope business partnership claiming penalty protection should use the actual filing date of Modello Redditi SP where applicable.',
        filing: [filing('attestation', 'Tick the possession-of-documentation box in the partnership return’s Quadro RS transfer pricing panel to claim protection. Retain the signed files.', itLaw, itGuide),
          filing('partial', 'Report aggregate positive and negative income components on the partnership form’s transfer pricing panel. Verify the line in the applicable Modello Redditi SP instructions.', itGuide)]}
    },
    CH: {
      name: 'Switzerland', since: '2024-01-01',
      scope: 'Federal Swiss transfer pricing rules. The administration can require support for an arm’s-length price. The separate country-by-country reporting regime and cantonal return-specific questions have their own scope.',
      local: timing('No prescribed federal local-file date', 'Swiss federal law does not prescribe a formal OECD local file. Keep transaction evidence sufficient to support the pricing when the authority examines it.'),
      master: timing('No prescribed federal master-file date', 'Swiss federal law does not prescribe a formal OECD master file. A qualifying multinational group can separately be subject to country-by-country reporting.'),
      filing: [filing('none', 'No federal obligation to attach an OECD local or master file. The selected canton’s return and targeted requests may require other supporting information.', chGuide, chFAQ)],
      sources: [chGuide, chFAQ]
    },
    AT: {
      name: 'Austria', since: '2016-01-01',
      ordinaryReturnDue: v => globalThis.TPDeadlineDates.nextWeekday(String(Number(v.periodEnd.slice(0, 4)) + 2).padStart(4, '0') + '-03-31'), returnDateSource: atDue,
      returnDateLabel: 'return due date with tax-adviser extension',
      returnDateNote: 'Without a tax adviser the electronic return is due by 30 June of the year after the calendar year in which the financial year ends (BAO section 134(1)). A company represented by a tax adviser under the quota system (section 134a) can file until 31 March of the second following year; that later date is shown, moved to Monday after a weekend. The office can set an earlier date for an individual return.',
      scope: 'An Austrian constituent entity normally enters the VPDG local/master regime after its own sales exceed €50 million in each of two preceding financial years. It exits after two successive years at or below the threshold. A foreign group entity’s master-file obligation can separately trigger production in Austria.',
      local: {kind: 'returnFiled', detail: 'Use the actual filing of the corporation tax return as the readiness point. Section 8(2) allows the office to demand the local file from filing onward, with 30 days to supply it.'},
      master: {kind: 'returnFiled', detail: 'Use the actual return filing as the readiness point. From then on, the office can request the master file with 30 days to supply it. Section 3(3) can apply below the Austrian turnover threshold.'},
      filing: [filing('none', 'Section 8(2) provides for local and master file delivery on the tax office’s request after filing. Neither file is an ordinary tax return annex.', atLaw)],
      sources: [atLaw, atGuide],
      partnership: {scope: 'For an Austrian partnership that is a constituent entity, section 8(2) expressly uses the filing of its declaration for determination of income (Feststellung von Einkünften). Enter that filing date. The VPDG thresholds and group conditions still apply.',
        local: {kind: 'returnFiled', detail: 'Use the filing of the partnership’s income determination return. The office can then demand the local file within 30 days.'},
        master: {kind: 'returnFiled', detail: 'Use the filing of the partnership’s income determination return. The office can then demand the master file within 30 days.'}}
    },
    BE: {
      name: 'Belgium', since: '2025-01-01',
      // Year-ends from 31 December to the end of February: the date FPS Finance sets for the return form (30 September
      // in recent years, often extended later). Other year-ends: the legal date, the last day of the seventh month.
      ordinaryReturnDue: v => {
        const d = globalThis.TPDeadlineDates, month = v.periodEnd.slice(5, 7), year = Number(v.periodEnd.slice(0, 4));
        if (['12', '01', '02'].includes(month)) return d.nextWeekday(String(month === '12' ? year + 1 : year).padStart(4, '0') + '-09-30');
        return d.nextWeekday(d.endOfMonth(d.addMonths(v.periodEnd.slice(0, 8) + '01', 7)));
      },
      returnDateSource: beDue, returnDateLabel: 'return due date, see note',
      returnDateNote: 'The legal deadline (article 310 of the Income Tax Code) is the last day of the seventh month after the month in which the financial year ends: 31 July for a 31 December year-end. For year-ends from 31 December to the end of February, FPS Finance sets one later collective date on the return form each year, in recent years 30 September (as reported by PwC and EY), and has often extended it further: to 17 October 2022, 10 October 2023, 7 October 2024, 10 October 2025 and 15 October 2026. The date shown is 30 September; check the FPS Finance deadline page for the date and any extension for your year. Other year-ends use the legal date.',
      scope: 'Belgian constituent entity whose prior statutory accounts exceed €50 million recurring operating and financial income, €1 billion balance sheet, or 100 average full-time-equivalent staff. Use the Belgian year for the local file and the multinational group’s reporting period for the master file.',
      local: {kind: 'returnDue', inputLabel: 'Applicable Belgian 275 LF due date (normally the return deadline)', detail: 'Use the return deadline unless a form-specific extension applies. In 2026 FPS Finance granted extra time for the new 275 LF. Confirm the applicable date in MyMinfin. Complete the detailed transactional part for each business unit exceeding €1 million of cross-border intragroup dealings.', sources: [beLocal, beNotices]},
      master: {kind: 'groupMonths', n: 12, detail: 'Submit the group information on Form 275 MF within twelve months after the last day of the multinational group’s reporting period.'},
      filing: [filing('full', 'Article 321/5 treats the completed prescribed Form 275 LF as a return annex. Transmit the form through MyMinfin by the corporate return deadline. It covers the local entity and applicable business-unit transactions, pricing methods and financial data.', beLocal, beForms),
        filing('filingConfirmation', 'Tick the 275 LF declaration on the corporate return to confirm the company has filed or will file the prescribed local file by the deadline. The box and electronic file have separate submission steps.', beReturn)],
      other: 'File the 275 MF separately using the group reporting year. It describes the group structure, business, intangibles, financing and financial/tax position.',
      sources: [beLocal, beMaster, beForms, beReturn],
      partnership: {scope: 'Article 321/1 requires a Belgian tax-resident constituent entity. Check the legal and tax status of the partnership and any Belgian permanent establishment. The corporate return declaration applies to qualifying corporate filers.', sources: [beEntity, beTaxpayer, beLocal, beMaster],
        cases: [{id: 'taxable', label: 'Taxable Belgian constituent with a corporate return'},
          {id: 'transparent', label: 'Transparent partnership with no Belgian corporate return', local: transparent, master: transparent, other: '',
            filing: [filing('none', 'An arrangement without its own Belgian corporate return does not complete the 275 LF checkbox in its own name. Check each taxable constituent and any Belgian permanent establishment.', beEntity, beTaxpayer, beReturn)]}]}
    }
  });
})();
