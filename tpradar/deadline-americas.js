// Published preparation rules and return disclosures. Standalone declarations are described separately.
(() => {
  'use strict';
  const source = (label, url) => ({label, url});
  const text = (value, detail) => ({kind: 'text', value, detail});
  const dates = globalThis.TPDeadlineDates;
  const digitField = (id, label) => ({
    id, label, type: 'select',
    options: [{value: '', label: 'Show all dates'}, ...Array.from({length: 10}, (_, i) => ({value: String(i), label: String(i)}))]
  });

  const arOld = source('ARCA · RG 4717, arts. 43–51', 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-4717-2020-337567/actualizacion');
  const arThreshold = source('ARCA · RG 5798/2025, arts. 1 and 3', 'https://www.boletinoficial.gob.ar/detalleAviso/primera/336274/20251216');
  const arNew = source('ARCA · RG 5903/2026, arts. 58–75', 'https://www.argentina.gob.ar/normativa/nacional/norma-430681/texto');
  const arCalendar = source('ARCA · Published due dates by CUIT', 'https://seti.afip.gob.ar/av/viewVencimientosSintetica.do');
  const arHolidays = source('Argentina · Official 2026 holiday calendar', 'https://www.argentina.gob.ar/node/488437');
  const arBusinessDays = 'A holiday or non-working day moves that deadline and the subsequent deadlines in sequence. Check the published CUIT calendar.';
  function arDate(values, months, firstDay) {
    const month = dates.addMonths(values.periodEnd, months).slice(0, 7);
    if (!month) return 'Date outside the supported range';
    const verified = firstDay === 23 && {'2026-06': [23, 24, 25, 26, 29], '2026-12': [23, 24, 28, 29, 30]}[month];
    const days = verified || Array.from({length: 5}, (_, i) => firstDay + i);
    const format = day => dates.format(month + '-' + String(day).padStart(2, '0'));
    const digit = String(values.arDigit ?? '');
    const date = /^[0-9]$/.test(digit) ? format(days[Math.floor(Number(digit) / 2)])
      : days[0] + '–' + format(days[4]);
    return date + (verified ? '' : ' (before business-day adjustments)');
  }
  globalThis.TPDeadlineArDate = arDate;
  const arMaster = {...text('Days 23–27 of the twelfth month after year-end', 'File the master report or, where eligible, a ratification with the required attachments. The last CUIT digit determines the nominal day: 0/1 → 23, 2/3 → 24, 4/5 → 25, 6/7 → 26, 8/9 → 27. ' + arBusinessDays), calendar: v => arDate(v, 12, 23)};

  const brLaw = source('Receita Federal · IN RFB 2161/2023, arts. 54–60', 'https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=133782');
  const brService = source('Receita Federal · Submit transfer pricing documentation', 'https://www.gov.br/pt-br/servicos/entregar-documentacao-de-precos-de-transferencia');
  const brEcf = source('Receita Federal · Ordinary and special ECF deadlines', 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/perguntas-frequentes/sped/ecf/ecf/qual-e-a-data-limite-regular');
  function brOrdinaryDue({periodEnd}) {
    if (!periodEnd.endsWith('-12-31')) return '';
    const julyEnd = dates.addMonths(periodEnd, 7);
    if (!julyEnd) return '';
    const day = new Date(julyEnd + 'T00:00:00Z').getUTCDay();
    return day === 6 ? dates.addDays(julyEnd, -1) : day === 0 ? dates.addDays(julyEnd, -2) : julyEnd;
  }
  const brScope = 'The rules cover entities subject to Brazilian corporate income taxation with controlled transactions. For a partnership, confirm that the entity is itself within IRPJ/CSLL. Both files are exempt below BRL 15 million of controlled transactions in the preceding calendar year, before transfer pricing adjustments. From BRL 15 million to below BRL 500 million the local file is simplified. At BRL 500 million or more the full local file applies.';
  // A weekend date moves back to Friday: the deadline is generally read as the last business day of October.
  const previousWeekday = iso => { const day = new Date(iso + 'T00:00:00Z').getUTCDay(); return day === 6 ? dates.addDays(iso, -1) : day === 0 ? dates.addDays(iso, -2) : iso; };
  const brNormal = (name) => ({kind: 'afterReturnDue', n: 3, inputLabel: 'Statutory ECF transmission deadline', adjust: previousWeekday,
    detail: 'Submit the ' + name + ' in the electronic tax case within three months after the statutory ECF transmission deadline for this calendar year, generally the last business day of October; a weekend date is moved back to Friday. Check Receita Federal’s filing calendar for holidays or any special extension.'});

  const clLaw = source('SII · Resolution 101/2020, paragraphs 1–4 and 9', 'https://www.sii.cl/normativa_legislacion/resoluciones/2020/reso101.pdf#page=3');
  const clLocal = source('SII · DJ 1951 instructions', 'https://www.sii.cl/ayudas/ayudas_por_servicios/renta/2026/instrucciones_dj1951.pdf');
  const clMaster = source('SII · DJ 1950 instructions', 'https://www.sii.cl/ayudas/ayudas_por_servicios/renta/2026/instrucciones_dj1950.pdf');
  const cl2023 = source('SII · Resolution 70/2023, three-month extension', 'https://www.sii.cl/normativa_legislacion/resoluciones/2023/reso70.pdf#page=2');
  const clExtension = source('SII · Standing extension, Resolution 64/2024', 'https://www.sii.cl/normativa_legislacion/resoluciones/2024/reso64.pdf#page=2');
  function clExtended(id, instructions) {
    return {kind: 'fixed', month: 9, day: 30, offset: 1,
      detail: 'Submit DJ ' + id + ', its descriptive annex and supporting documents. June is the original filing deadline. Filing from 1 July through 30 September automatically invokes the three-month extension, with no separate application. Use the Chilean reporting year for the transactions.',
      sources: [cl2023, clExtension, instructions]};
  }
  const clExtendedFiles = {local: clExtended('1951', clLocal), master: clExtended('1950', clMaster)};
  const coLaw = source('DIAN · Tax Statute, art. 260-5', 'https://normograma.dian.gov.co/dian/compilacion/docs/estatuto_tributario.htm#260-5');
  const coDecree = source('Colombia · Decree 1625 as amended, arts. 1.6.1.13.2.28–29', 'https://normograma.sena.edu.co/compilacion/docs/decreto_1625_2016_pr034.htm#1.6.1.13.2.29');
  const coRules = source('DIAN · Decree 1625/2016, art. 1.2.2.1.2', 'https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1625_2016.htm');
  const coCalendar = source('DIAN · Filing calendar for the 2025 tax year', 'https://www.dian.gov.co/Prensa/Paginas/NG-En-septiembre-comienzan-los-vencimientos-del-Regimen-de-Precios-de-Transferencia-para-el-anio-gravable-2025.aspx');
  const coDue = '7th–16th working day of September in the following year';
  const coDigit = 'Use the last NIT digit before the verification digit. The schedule runs from 1 on the seventh business day through 9 on the fifteenth and 0 on the sixteenth. Check DIAN’s calendar for the year and any special short-period filing.';
  const coHolidays = source('Colombia · National holidays, Law 51 of 1983', 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4954');
  function coDate(values) {
    if (!values.periodEnd.endsWith('-12-31')) return 'Confirm the DIAN September filing cycle for this short period';
    const year = Number(values.periodEnd.slice(0, 4)) + 1;
    if (year > 9999) return 'Date outside the supported range';
    const workdays = [];
    for (let day = 1; workdays.length < 16; day++) {
      const iso = year + '-09-' + String(day).padStart(2, '0');
      const weekday = new Date(iso + 'T00:00:00Z').getUTCDay();
      if (weekday > 0 && weekday < 6) workdays.push(iso);
    }
    const digit = String(values.coDigit ?? '');
    if (!/^[0-9]$/.test(digit)) return Number(workdays[6].slice(-2)) + '–' + dates.format(workdays[15]);
    return dates.format(workdays[digit === '0' ? 15 : Number(digit) + 5]);
  }

  const mxLaw = source('Mexico · Income Tax Law, arts. 76 and 76-A', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf#page=88');
  const mxCode = source('Mexico · Federal Tax Code, arts. 12, 32-A and 32-H', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf');
  const mxIssif = source('SAT · ISSIF related-party schedules', 'https://wwwmat.sat.gob.mx/cs/Satellite?blobcol=urldata&blobkey=id&blobtable=MungoBlobs&blobwhere=1461176417238&ssbinary=true#page=12');
  const ptLaw = source('Portugal · Portaria 268/2021, arts. 3 and 17–19', 'https://diariodarepublica.pt/dr/detalhe/portaria/268-2021-174969198');
  const ptCode = source('AT · Corporate Income Tax Code, arts. 63, 121 and 130', 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/Cod_download/Documents/CIRC_07_2025.pdf');
  const ptGuidance = source('AT · Transfer pricing dossier and deadline', 'https://info.portaldasfinancas.gov.pt/pt/Grandes_Contribuintes/Precos_de_Transferencia/Documents/DPT_contribuintesCGC_2022_folheto.pdf');
  const pt2024 = source('AT · July 2024 dossier extension', 'https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Despacho_43_2024_XXIV_27062024.aspx');
  const pt2025 = source('AT · July 2025 IES and dossier extension', 'https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Despacho_SEAF_2_2025_XXV.aspx');
  const ptJulyExtensions = iso => ({'2024-07-15': '2024-07-31', '2025-07-15': '2025-07-25'})[iso] || iso;
  const grLaw = source('AADE · Law 5104/2024, art. 25', 'https://aade.gr/sites/default/files/2024-04/5104_2024_a58.pdf#page=18');
  const grReturn = source('AADE · Form N FAQ, ordinary deadlines', 'https://www.aade.gr/sites/default/files/2026-03/FAQS_N_13032026_0.pdf#page=7');
  const gr2024 = source('AADE · Extended 2024 return deadline', 'https://www.aade.gr/sites/default/files/2025-07/a1094_2025_fek.pdf');
  const gr2025 = source('AADE · Extended 2025 return deadline', 'https://aade.gr/sites/default/files/2026-07/fek%20A%201140_0.pdf#page=2');
  function grOrdinaryDue({periodEnd}) {
    const verified = {'2024-12-31': '2025-07-21', '2025-12-31': '2026-07-24', '2026-06-30': '2026-12-31'};
    if (verified[periodEnd]) return verified[periodEnd];
    if (!periodEnd.endsWith('-12-31') || periodEnd < '2026-12-31') return '';
    const july = dates.addMonths(periodEnd, 7);
    if (!july) return '';
    const july15 = july.slice(0, 8) + '15';
    const day = new Date(july15 + 'T00:00:00Z').getUTCDay();
    return day > 0 && day < 6 ? july15 : '';
  }
  const seLaw = source('Sweden · Tax Procedure Act, ch. 39 §§ 16–16f', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/skatteforfarandelag-20111244_sfs-2011-1244/#K39P16');
  const seGuide = source('Skatteverket · Transfer pricing documentation guidance', 'https://www.skatteverket.se/servicelankar/otherlanguages/englishengelska/businessesandemployers/startingandrunningaswedishbusiness/payingtaxesbusinesses/transferpricingandprofitattribution.4.676f4884175c97df4191fd1.html');
  const sePartnership = source('Skatteverket · Documentation for Swedish partnerships', 'https://www4.skatteverket.se/rattsligvagledning/edition/2026.14/331434.html');
  const seReturn = source('Skatteverket · Corporate return calendar', 'https://www.skatteverket.se/servicelankar/otherlanguages/englishengelska/businessesandemployers/startingandrunningaswedishbusiness/declaringtaxesbusinesses/incometax/filingataxreturnforalimitedcompanyoraneconomicassociation.4.676f4884175c97df4191467.html');
  const sePartnerReturn = source('Skatteverket · Partnership return calendar', 'https://www.skatteverket.se/foretagochorganisationer/inkomstdeklaration/deklareraforetthandelsbolag.4.309a41aa1672ad0c837988b.html');
  function seOrdinaryDue({periodEnd}) {
    // These dates cover the year-end bands published by Skatteverket.
    if (periodEnd >= '2025-09-01' && periodEnd <= '2025-12-31') return '2026-08-03';
    if (periodEnd >= '2026-01-01' && periodEnd <= '2026-04-30') return '2026-12-01';
    if (periodEnd >= '2026-05-01' && periodEnd <= '2026-06-30') return '2027-01-15';
    if (periodEnd >= '2026-07-01' && periodEnd <= '2026-08-31') return '2027-04-01';
    if (periodEnd >= '2026-09-01' && periodEnd <= '2026-12-31') return '2027-08-02';
    if (periodEnd >= '2027-01-01' && periodEnd <= '2027-04-30') return '2027-12-01';
    return '';
  }
  const seExemption = 'The group is exempt if the previous year had fewer than 250 employees and either turnover of at most SEK 450 million or a balance-sheet total of at most SEK 400 million. Separate materiality rules apply to transactions.';
  const trLaw = source('GİB · General Communiqué on Transfer Pricing, §§ 7.2–7.5 and Annex 3', 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Ffileadmin%2Fuser_upload%2FTebligler%2F5520%2Ftransferteblig1degisen3.pdf#page=30');
  const trReturn = source('GİB · Corporate return dates, including special accounting periods', 'https://gib.gov.tr/vergi-konulari/2/19_kurumlar_vergisinin_beyani/19/129/675');
  const tr2023 = source('GİB · 2023 corporate return extension', 'https://gib.gov.tr/mevzuat/kanun/434/sirkuler/674');
  const tr2024 = source('GİB · 2024 corporate return extension', 'https://gib.gov.tr/mevzuat/kanun/434/sirkuler/1122');
  function trOrdinaryDue({periodEnd}) {
    const verified = {'2023-12-31': '2024-05-06', '2024-12-31': '2025-05-05', '2025-12-31': '2026-04-30', '2026-12-31': '2027-04-30'};
    return verified[periodEnd] || '';
  }
  const uaLaw = source('Ukraine · Tax Code, art. 39.2 and 39.4', 'https://zakon.rada.gov.ua/laws/show/2755-17#Text');
  const uaGuide = source('State Tax Service · Documentation and request deadlines', 'https://od.tax.gov.ua/media-ark/news-ark/1062577.html');

  Object.assign(globalThis.TPDeadlineCatalog, {
    AR: {
      name: 'Argentina', sinceEnd: '2021-01-01', extraFields: [digitField('arDigit', 'Last digit of the CUIT (optional)')],
      scope: 'For covered Argentine businesses, including qualifying partnerships under RG 4717 art. 2, test related foreign and specified low-tax or non-cooperative jurisdiction transactions. For periods ending from 31 October 2025, the local study threshold is over ARS 150 million in total or ARS 15 million individually. The master report also requires prior consolidated group income above ARS 100 billion and foreign related dealings above the transaction threshold. Earlier thresholds were ARS 3 million, ARS 300,000 and ARS 4 billion respectively. Check the simplified-regime conditions separately.',
      local: {...text('Days 23–27 of the sixth month after year-end', 'File the certified transfer pricing study. The last CUIT digit determines the nominal day: 0/1 → 23, 2/3 → 24, 4/5 → 25, 6/7 → 26, 8/9 → 27. ' + arBusinessDays), calendar: v => arDate(v, 6, 23)},
      master: arMaster,
      filing: [{type: 'adjustment', detail: 'Corporate income tax Form F.713 includes a field for transfer pricing adjustments. The current web return also identifies corresponding adjustments separately. The study and master report follow their own filing process.', sources: [source('ARCA · Form F.713 web guide, module 4', 'https://www.arca.gob.ar/gananciasYBienes/documentos/Manual-GPJ.pdf#page=12'), source('AFIP · F.713 desktop return, tax adjustments', 'https://www.afip.gov.ar/Aplicativos/gciasPersonasFisicasSociedades/documentos/APINSGananciasPersonasJuridicas.pdf#page=155')]}],
      other: 'Form F.2668 reports international transactions. The transfer pricing study is submitted on F.4501. A simplified F.2672 may replace the ordinary filing where all conditions are met.',
      sources: [arOld, arThreshold, arCalendar, arHolidays],
      professional: 'Outside certification required. The transfer pricing study must be certified by an independent public accountant or economist, whose signature is authenticated by the professional council (Consejo Profesional de Ciencias Económicas). Where a foreign related party is the tested party, its financial statements must also be certified. The certification does not cover the master report.',
      professionalSources: [arNew],
      versions: [{
        since: '2026-10-01',
        scope: 'For covered Argentine businesses and partnerships, the local study is required if qualifying transactions exceed ARS 3 billion in total or ARS 600 million individually, or if a country-by-country reporting group member must file F.2668 under art. 58(b). The master report requires prior consolidated group income above ARS 500 billion and foreign related transactions above ARS 3 billion in total or ARS 600 million individually. Check indexed amounts in later years and any simplified-regime eligibility.',
        local: {...text('Days 2–6 of the seventh month after year-end', 'File the certified transfer pricing study. The last CUIT digit determines the nominal day: 0/1 → 2, 2/3 → 3, 4/5 → 4, 6/7 → 5, 8/9 → 6. ' + arBusinessDays), calendar: v => arDate(v, 7, 2)},
        sources: [arNew, arCalendar],
        other: 'F.2668 reports international transactions, F.4501 carries the certified local study and F.2673 carries the master report or eligible ratification. F.2672 is available to eligible simplified-regime filers.'
      }]
    },
    BR: {
      name: 'Brazil', since: '2023-01-01', versionByEnd: true,
      scope: 'For calendar 2023 this regime applies only to taxpayers who opted in early. ' + brScope,
      local: text('Last business day of 2024, for 2023 early adopters', 'IN 2161 art. 56 §2 sets the one-off filing deadline for the local file.'),
      master: text('Last business day of 2024, for 2023 early adopters', 'The same transition applies to the global file.'),
      filing: [{type: 'partial', detail: 'The ECF, the annual corporate tax accounting filing, includes selected local-file data under art. 56 §1. In the calendar 2025 layout, record X370 identifies the counterparty, controlled transaction, amount and pricing method. Use the layout for the year being filed.', sources: [brLaw, source('Receita Federal · ECF layout 12, record X370', 'https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/ecf/manuais-e-documentos-tecnicos/manual_ecf_leiaute_12_20_05_2026_ac_2025_sit_esp_2026.pdf')]}],
      other: 'Submit both files through an electronic case at Receita Federal. The ECF disclosures do not constitute delivery of the two files.',
      sources: [brLaw, brService],
      versions: [{
        since: '2024-01-01', scope: brScope,
        local: text('Last business day of 2025', 'Art. 56 §2 sets this transitional submission deadline for calendar 2024.'),
        master: text('Last business day of 2025', 'The same calendar 2024 transition applies to the global file.')
      }, {
        since: '2025-01-01', scope: brScope, local: brNormal('local file'), master: brNormal('global file'),
        ordinaryReturnDue: brOrdinaryDue, returnDateSource: brEcf,
        returnDateNote: 'The ordinary ECF deadline is the last working day of July following the calendar year. Reorganisations and closures can produce a different ECF deadline.'
      }]
    },
    CL: {
      name: 'Chile', since: '2020-01-01', versionByEnd: true,
      scope: 'A taxable entity, including a qualifying Chilean partnership, files DJ 1951 if all three conditions apply at 31 December: SII large-enterprise status, a parent required to file a country-by-country report, and covered transactions with foreign related parties exceeding CLP 200 million. DJ 1950 applies to a Chilean tax-resident ultimate parent meeting the EUR 750 million consolidated group threshold or a Chilean resident designated as the sole surrogate country-by-country reporter.',
      local: {...text('Last working day of June after the commercial year', 'Submit sworn return DJ 1951, its descriptive annex and the supporting documents. Check the SII calendar and any approved extension.'), sources: [clLaw, clLocal]},
      master: {...text('Last working day of June after the commercial year', 'Submit sworn return DJ 1950, its descriptive annex and the supporting documents. Check the SII calendar and any approved extension.'), sources: [clLaw, clMaster]},
      filing: [{type: 'unverified', detail: 'SII prescribes separate declarations for the files. The material reviewed does not establish all transfer pricing fields or attestations on income tax Form 22.'}],
      other: 'DJ 1907 is the separate related-party information return for taxpayers within its scope. DJ 1950 and DJ 1951 each have their own filing obligation.',
      sources: [clLaw, clLocal, clMaster],
      versions: [{since: '2022-01-01', ...clExtendedFiles}, {
        since: '2024-11-01', ...clExtendedFiles,
        filing: [{type: 'adjustment', detail: 'For transactions covered by the amended art. 41 E from 1 November 2024, a taxpayer that makes a self-adjustment includes the increase in its first-category income tax base. For example, Form 22 for tax year 2026 identifies the amount in box 12, code 1991, for taxpayers using that box.', sources: [source('SII · Form 22, tax year 2026, box 12', 'https://www.sii.cl/ayudas/formularios/f22_at2026.pdf#page=5'), source('SII · Circular 10/2025, self-adjustments and effective date', 'https://www.sii.cl/normativa_legislacion/circulares/2025/circu10.pdf#page=17')]}]
      }]
    },
    CO: {
      name: 'Colombia', sinceEnd: '2023-12-31', extraFields: [digitField('coDigit', 'Last NIT digit before the verification digit (optional)')],
      scope: 'The ordinary test for income-tax taxpayers with covered related dealings is year-end gross assets of at least 100,000 UVT or annual gross income of at least 61,000 UVT. Local documentation applies by transaction type above 45,000 UVT. Dealings with designated low-tax, non-cooperative or preferential regimes have a separate 10,000 UVT test independent of those asset and income thresholds. The master report applies to local-report filers in a multinational group. For partnerships and joint arrangements, identify the Colombian income-tax taxpayer.',
      local: {...text(coDue, 'Submit the local report electronically. ' + coDigit), calendar: coDate},
      master: {...text(coDue, 'Where applicable, submit the master report electronically. ' + coDigit), calendar: coDate},
      filing: [{type: 'adjustment', detail: 'Where an arm’s-length adjustment applies, reflect it in the corporate income tax return. The applicable fiscal reconciliation (Form 2516, an annex to Form 110) also reports the adjustment and, where electronic submission is required, must be transmitted before the return.', sources: [source('DIAN · Transfer pricing adjustments on the income tax return', 'https://www.dian.gov.co/Prensa/Paginas/NG-Ajustes-por-precios-de-transferencia-en-la-declaracion-de-renta-2025-para-grandes-contribuyentes.aspx'), source('DIAN · Timing of Form 2516', 'https://www.dian.gov.co/Prensa/Paginas/NG-Publicados-prevalidadores-para-reporte-de-conciliacion-fiscal-AG-2025.aspx')]}],
      other: 'Form 120 is the separate annual transfer pricing information return. Its filing threshold can apply even if a transaction type falls below the local-report threshold.',
      sources: [coLaw, coRules, coDecree, coCalendar, coHolidays],
      professional: 'The income tax return must be signed by a public accountant (contador público), or by the statutory auditor (revisor fiscal) where the company has one. Without that signature the return counts as not filed. The segmented financial information in the local report must also be certified by the revisor fiscal or a public accountant. This is a signature on the return and the figures, not an opinion on the pricing.',
      professionalSources: [source('DIAN · Tax Statute, art. 596', 'https://www.dian.gov.co/impuestos/personas/RentaNaturales/2015/Herramientas/Paginas/Articulo596.aspx'), source('DIAN · Decree 2120/2017 (Decree 1625/2016, art. 1.2.2.2.1.5)', 'https://normograma.dian.gov.co/dian/compilacion/docs/decreto_2120_2017.htm')]
    },
    MX: {
      name: 'Mexico', since: '2022-01-01',
      scope: 'Mexican corporate taxpayers, including entities classified as personas morales, must obtain and keep related-party support under art. 76 IX. Its general exemption covers preceding-year business income up to MXN 13 million or professional-service income up to MXN 3 million, subject to specified exceptions. The extra local and master declarations apply only to related-party taxpayers in art. 76-A, including specified audit and ISSIF categories under Federal Tax Code arts. 32-A and 32-H.',
      local: {kind: 'fixed', month: 5, day: 15, offset: 1, adjust: iso => dates.nextWeekday(iso), detail: 'File the annual local related-party information declaration by 15 May of the following year if art. 76-A applies. Art. 76 IX separately requires obtaining and keeping support. A taxpayer answering the ISSIF documentation question should assess the support it holds when filing the income tax return. Check non-working days under Tax Code art. 12.'},
      master: {kind: 'fixed', month: 12, day: 31, offset: 1, adjust: iso => dates.nextWeekday(iso), detail: 'File the annual master related-party information declaration by 31 December of the following year if art. 76-A applies. Check non-working days under Tax Code art. 12.'},
      filing: [{type: 'partial', detail: 'For taxpayers subject to ISSIF, the annual tax return includes the statement of tax situation with schedules for related-party transactions and information about them. The exact schedules depend on the taxpayer category.', sources: [mxCode, mxIssif]},
        {type: 'attestation', detail: 'The applicable ISSIF questionnaire asks whether the taxpayer holds the supporting documentation required by art. 76 IX. Follow the SAT instructions for a yes, no or inapplicable response.', sources: [mxCode, source('SAT · ISSIF questionnaire and response instructions', 'https://wwwmat.sat.gob.mx/cs/Satellite?blobcol=urldata&blobkey=id&blobtable=MungoBlobs&blobwhere=1461176417238&ssbinary=true#page=40')]}],
      other: 'The art. 76-A declarations are submitted independently. Article 76 X also requires the applicable related-party transaction information return by 15 May.',
      sources: [mxLaw, mxCode],
      professional: 'Large taxpayers (prior-year revenue above an indexed threshold, about MXN 2 billion for 2026 according to practitioner sources) and listed companies must have their financial statements audited for tax purposes by a registered public accountant (dictamen fiscal). The dictamen includes related-party annexes, and SAT can sanction the accountant. Other companies above a lower threshold may opt in. The local file and the ISSIF remain the taxpayer’s own.',
      professionalSources: [mxCode]
    },
    PT: {
      name: 'Portugal', since: '2021-01-01',
      scope: 'IRC taxpayers, including partnerships subject to IRC, generally need a dossier for controlled operations if annual income reaches EUR 10 million. An exemption for small controlled dealings requires no more than EUR 100,000 per counterparty and EUR 500,000 in total. Check the overriding rules for clearly more favourable tax regimes and eligibility for a simplified dossier.',
      local: {kind: 'monthDay', n: 7, day: 15, adjust: ptJulyExtensions, detail: 'Complete the specific dossier by the IES annual information deadline, ordinarily the 15th day of month seven after period-end. Large Taxpayers Unit entities also submit the dossier by that date. The calculation includes the July 2024 and July 2025 extensions.'},
      master: {kind: 'monthDay', n: 7, day: 15, adjust: ptJulyExtensions, detail: 'Complete the principal dossier under the ordinary two-file regime by the same IES deadline. Eligible taxpayers may use simplified documentation. The calculation includes the July 2024 and July 2025 extensions.'},
      filing: [{type: 'adjustment', detail: 'A taxpayer making a positive arm’s-length correction for dealings with a nonresident related party includes the adjustment in its periodic income tax return (Modelo 22) under art. 3 of Portaria 268/2021.'}],
      other: 'The separate IES/DA annual information declaration reports related-party transactions, methods and documentation status under CIRC art. 63(7), through Annex H when applicable.',
      sources: [ptLaw, ptCode, ptGuidance, pt2024, pt2025]
    },
    GR: {
      name: 'Greece', since: '2024-01-01',
      ordinaryReturnDue: grOrdinaryDue, returnDateSource: grReturn,
      returnDateNote: 'For December year-ends, the ordinary deadline is 15 July of the following year. AADE extended it to 21 July 2025 for the 2024 year and 24 July 2026 for the 2025 year. Other year-ends generally use the last working day of the sixth month.',
      scope: 'Covered taxpayers, including taxable partnerships and relevant permanent establishments, apply the annual aggregate test to related transactions and transfers of functions. The threshold is over EUR 100,000 for turnover up to EUR 5 million or over EUR 200,000 for turnover above EUR 5 million. Article 25 provides specific exemptions.',
      local: {kind: 'returnDue', detail: 'Complete the Greek documentation file by the annual income tax return deadline. Keep it available to produce within 30 days of an AADE request.'},
      master: {kind: 'returnDue', detail: 'Where the basic (master) file applies, complete it by the same annual income tax return deadline. The law specifies the documentation components according to the case.'},
      filing: [{type: 'adjustment', detail: 'Where an adjustment applies, Form N code 446 reports additional profit from intragroup transactions under Income Tax Code art. 50(1).', sources: [source('AADE · Form N instructions, code 446', 'https://www.aade.gr/sites/default/files/2025-03/odigies_entypou%20N_forologikou_2024_0.pdf#page=33')]}],
      other: 'Submit the electronic Summary Information Table to AADE by the annual income tax return deadline. The local and basic files are retained for inspection.',
      sources: [grLaw, gr2024, gr2025]
    },
    SE: {
      name: 'Sweden', since: '2017-04-01',
      ordinaryReturnDue: seOrdinaryDue, returnDateSource: seReturn,
      returnDateNote: 'Skatteverket publishes deadlines by the month the entity’s financial year ends.',
      scope: 'The rules cover qualifying cross-border dealings with associated enterprises and profit attribution to covered permanent establishments. ' + seExemption,
      local: {kind: 'returnDue', detail: 'Have the company-specific documentation ready by the due date for the company’s income tax return.'},
      master: {kind: 'parentReturnDue', detail: 'Have the group-wide documentation ready by the statutory deadline for the parent company’s own income tax return.'},
      filing: [{type: 'none', detail: 'The Tax Agency requires covered taxpayers to retain the transfer pricing documentation and supply it on request. Its documentation rules prescribe no routine return attachment or documentation-status declaration.'}],
      sources: [seGuide, seLaw],
      partnership: {
        ordinaryReturnDue: seOrdinaryDue, returnDateSource: sePartnerReturn,
        returnDateNote: 'Skatteverket publishes the partnership deadline by the month its financial year ends.',
        scope: 'Swedish trading partnerships (handelsbolag) are covered in the domestic and cross-border ownership or permanent-establishment cases specified in ch. 39 §16. Check whether a partner liable to Swedish tax has the ownership and associated-enterprise relationship required by the statute. ' + seExemption,
        local: {kind: 'returnDue', inputLabel: 'Due date for the partnership’s special information return', detail: 'Complete the company-specific file by the deadline for the special information (särskilda uppgifter) supplied for assessing the partners.'},
        sources: [sePartnership, seLaw]
      }
    },
    TR: {
      name: 'Türkiye', since: '2020-01-01',
      ordinaryReturnDue: trOrdinaryDue, returnDateSource: trReturn,
      returnDateNote: 'The usual return deadline is the end of the fourth month after year-end. The statute sets the 25th of that month; GİB moved filing to the month-end payment date under its power in Tax Procedure Law article 28 (repeated), in VUK Circular 115 from 1 April 2019. GİB extended the deadlines for calendar 2023 and 2024. Confirm any later notice or taxpayer-specific relief.',
      scope: 'Corporate income tax taxpayers generally document foreign related-party transactions. Large Taxpayers Office registrants also document domestic related dealings. Free-zone and foreign-branch dealings have special rules. For a partnership, confirm that the relevant entity is a Turkish corporate tax taxpayer. The master file applies to members of multinational groups if both prior-period assets and net sales reach TRY 500 million.',
      local: {kind: 'returnDue', detail: 'Prepare the annual transfer pricing report by the corporate income tax return deadline and provide it on request thereafter.'},
      master: text('End of the following accounting period', 'Prepare the general report by the end of the accounting period following the period covered. For successive calendar years this is 31 December of the following year. Provide it on request thereafter.'),
      filing: [{type: 'partial', detail: 'The annual corporate income tax return carries the applicable sections of Annex 3 on transfer pricing, controlled foreign companies and thin capitalisation. Report covered related parties, transaction amounts and pricing methods. The form has its own de minimis rule.'}],
      sources: [trLaw, tr2023, tr2024],
      professional: 'No outside sign-off is required. A sworn financial adviser (YMM) may certify the return (full certification), which is optional and makes the adviser jointly liable for tax lost through an incorrect certification.'
    },
    UA: {
      name: 'Ukraine', since: '2021-01-01',
      scope: 'Corporate profits taxpayers, including qualifying entities and nonresident permanent establishments, test controlled transactions under art. 39.2. The general thresholds are annual income above UAH 150 million and covered dealings above UAH 10 million per counterparty, excluding indirect taxes. The PE test has distinct conditions. Check which taxpayer reports for a partnership. A master-file request requires multinational group consolidated income of at least EUR 50 million for the preceding financial year.',
      local: text('Prepare annually and supply within 30 calendar days of request', 'Maintain documentation for each reporting period with controlled transactions. The authority can first request it on 1 October of the year following that calendar year. Article 39.4 does not specify a separate fixed annual completion date.'),
      master: text('90 calendar days after a valid master-file request', 'The authority can request the global documentation 12 to 36 months after the group financial year ends, or after the calendar year where the group financial year is unavailable.'),
      filing: [{type: 'partial', detail: 'A taxpayer that self-adjusts a controlled transaction includes Appendix TC (ТЦ) with its corporate profits tax return. It gives the relevant transaction and adjustment amounts.', sources: [source('State Tax Service · Appendix TC to the corporate profits return', 'https://zak.tax.gov.ua/media-ark/news-ark/1072765.html')]}],
      other: 'The controlled-transactions report and applicable multinational group membership notification are standalone annual submissions, ordinarily due before 1 October of the following year. Confirm any temporary relief applicable to the taxpayer.',
      sources: [uaLaw, uaGuide]
    }
  });
})();
