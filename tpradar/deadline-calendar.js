// Documentation calendar: run the deadline rules for several jurisdictions with one
// year-end, and turn the results into calendar entries, an Excel workbook and an .ics file.
// No browser APIs here, so the Node tests can load it next to the rule files.
(() => {
  'use strict';
  const dates = globalThis.TPDeadlineDates;
  const rules = globalThis.TPDeadlineRules;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'];
  // Rule values are written by dates.format ("30 June 2027") or as a range ("23–27 June 2027").
  const datePattern = new RegExp('\\b(\\d{1,2})(?:[–-]\\d{1,2})? (' + months.join('|') + ') (\\d{4})\\b');

  function periodFor(yearEnd) {
    if (!dates.valid(yearEnd)) return null;
    if (yearEnd.endsWith('-12-31')) {
      return {periodType: 'calendar', periodStart: yearEnd.slice(0, 4) + '-01-01', periodEnd: yearEnd};
    }
    return {periodType: 'fiscal', periodStart: '', periodEnd: yearEnd};
  }

  // Same defaulting as the single-country checker: every question keeps its first answer.
  function defaultAnswers(rule, period) {
    const values = {...period};
    const assumed = [];
    for (let round = 0; round < 10; round++) {
      let changed = false;
      for (const field of rule.fields(values)) {
        if (field.type !== 'select') continue;
        if (!field.options.some(option => option.value === values[field.id])) {
          values[field.id] = field.options[0].value;
          changed = true;
        }
      }
      if (!changed) break;
    }
    for (const field of rule.fields(values)) {
      if (field.type !== 'select') continue;
      const option = field.options.find(o => o.value === values[field.id]);
      // A corporation is the stated default for the whole calendar; unanswered questions are not assumptions.
      if (field.options.length < 2 || !option || !option.value || option.value === 'corporation') continue;
      assumed.push(field.label.replace(/\s*\(optional\)$/, '') + ': ' + option.label);
    }
    return {values, assumed};
  }

  function parseDate(text) {
    const match = datePattern.exec(text || '');
    if (!match) return '';
    const iso = match[3] + '-' + String(months.indexOf(match[2]) + 1).padStart(2, '0') + '-' + match[1].padStart(2, '0');
    return dates.valid(iso) ? iso : '';
  }

  // Keep the deadlines themselves. Questions about the return's content are not dates.
  function isDeadline(row, due) {
    if (row.disclosure || !row.value) return false;
    return Boolean(due) || /^(Local|Master|Prepare|TP form)/.test(row.title);
  }

  function build(codes, yearEnd) {
    const period = periodFor(yearEnd);
    if (!period) return {entries: [], jurisdictions: []};
    const entries = [];
    const jurisdictions = [];
    for (const code of codes) {
      const rule = rules[code];
      if (!rule) continue;
      const {values, assumed} = defaultAnswers(rule, period);
      const checker = 'deadlines.html?country=' + code;
      let count = 0;
      for (const row of rule.calculate(values)) {
        const due = parseDate(row.value);
        if (!isDeadline(row, due)) continue;
        count++;
        entries.push({
          code, jurisdiction: rule.name, item: row.title.replace(/ · if required\b/, ''),
          conditional: / · if required\b/.test(row.title), due, timing: row.value,
          detail: row.detail || '', sources: row.sources || [], checker
        });
      }
      jurisdictions.push({code, name: rule.name, assumed, count});
    }
    entries.sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')
      || a.jurisdiction.localeCompare(b.jurisdiction, 'en') || a.item.localeCompare(b.item, 'en'));
    return {entries, jurisdictions};
  }

  // ---- Excel (.xlsx): a minimal Office Open XML workbook in an uncompressed zip. ----
  const encoder = new TextEncoder();
  const crcTable = Array.from({length: 256}, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (const b of bytes) c = crcTable[(c ^ b) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {
    const parts = [];
    const central = [];
    let offset = 0;
    // Fixed DOS timestamp (1 Jan 2026) keeps the output reproducible.
    const time = 0, day = ((2026 - 1980) << 9) | (1 << 5) | 1;
    for (const [name, text] of files) {
      const nameBytes = encoder.encode(name);
      const data = encoder.encode(text);
      const crc = crc32(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
      local.setUint16(8, 0, true); local.setUint16(10, time, true); local.setUint16(12, day, true);
      local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
      local.setUint16(26, nameBytes.length, true); local.setUint16(28, 0, true);
      const head = new DataView(new ArrayBuffer(46));
      head.setUint32(0, 0x02014b50, true); head.setUint16(4, 20, true); head.setUint16(6, 20, true);
      head.setUint16(8, 0x0800, true); head.setUint16(10, 0, true); head.setUint16(12, time, true);
      head.setUint16(14, day, true); head.setUint32(16, crc, true); head.setUint32(20, data.length, true);
      head.setUint32(24, data.length, true); head.setUint16(28, nameBytes.length, true);
      head.setUint32(42, offset, true);
      parts.push(new Uint8Array(local.buffer), nameBytes, data);
      central.push(new Uint8Array(head.buffer), nameBytes);
      offset += 30 + nameBytes.length + data.length;
    }
    const size = central.reduce((n, p) => n + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, size, true); end.setUint32(16, offset, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of all) { out.set(p, at); at += p.length; }
    return out;
  }
  const xml = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
    // Characters XML 1.0 cannot carry.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  function column(i) {
    let s = '';
    for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s;
    return s;
  }
  function serial(iso) {
    return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 86400000);
  }

  function xlsx(result, {yearEnd, siteUrl = ''} = {}) {
    const header = ['Due date', 'Jurisdiction', 'Item', 'Applies', 'Deadline as stated', 'Notes',
      'Primary source', 'Source link', 'Deadline checker'];
    const widths = [13, 18, 34, 14, 36, 70, 44, 44, 44];
    const rows = [header, ...result.entries.map(e => [
      e.due ? {date: e.due} : 'No fixed date', e.jurisdiction, e.item, e.conditional ? 'If required' : '',
      e.timing, e.detail, e.sources[0]?.label || '', e.sources[0]?.url || '', siteUrl + e.checker])];
    const sheetRows = rows.map((row, r) => '<row r="' + (r + 1) + '">' + row.map((value, c) => {
      const ref = column(c) + (r + 1);
      if (r === 0) return '<c r="' + ref + '" t="inlineStr" s="1"><is><t>' + xml(value) + '</t></is></c>';
      if (value && value.date) return '<c r="' + ref + '" s="2"><v>' + serial(value.date) + '</v></c>';
      return '<c r="' + ref + '" t="inlineStr" s="3"><is><t xml:space="preserve">' + xml(value) + '</t></is></c>';
    }).join('') + '</row>').join('');
    const last = column(header.length - 1) + rows.length;
    const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
      + '<cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>'
      + '<sheetData>' + sheetRows + '</sheetData>'
      + '<autoFilter ref="A1:' + last + '"/></worksheet>';
    const assumptions = [['Jurisdiction', 'Deadlines listed', 'Answers assumed (change them in the deadline checker)'],
      ...result.jurisdictions.map(j => [j.name, String(j.count), j.assumed.join('; ') || 'None'])];
    const notes = [['TP Radar documentation calendar'],
      ['Year-end', yearEnd ? dates.format(yearEnd) : ''],
      ['Note', 'Ordinary dates are shown. Check local holiday adjustments, extensions and whether each file is required. Event-based items show no fixed date.'],
      [], ...assumptions];
    const notesRows = notes.map((row, r) => '<row r="' + (r + 1) + '">' + row.map((value, c) =>
      '<c r="' + column(c) + (r + 1) + '" t="inlineStr" s="' + (r === 0 || r === 4 ? 1 : 3) + '"><is><t xml:space="preserve">' + xml(value) + '</t></is></c>').join('') + '</row>').join('');
    const notesSheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<cols><col min="1" max="1" width="24" customWidth="1"/><col min="2" max="2" width="18" customWidth="1"/><col min="3" max="3" width="80" customWidth="1"/></cols>'
      + '<sheetData>' + notesRows + '</sheetData></worksheet>';
    const files = [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        + '<Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        + '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        + '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        + '</Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        + '<sheets><sheet name="Deadlines" sheetId="1" r:id="rId1"/><sheet name="About" sheetId="2" r:id="rId2"/></sheets>'
        + '<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Deadlines!$A$1:$' + column(header.length - 1) + '$' + rows.length + '</definedName></definedNames>'
        + '</workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
        + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
        + '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        + '</Relationships>'],
      ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + '<numFmts count="1"><numFmt numFmtId="164" formatCode="d mmm yyyy"/></numFmts>'
        + '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
        + '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'
        + '<borders count="1"><border/></borders>'
        + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        + '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
        + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" horizontal="left"/></xf>'
        + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>'
        + '</styleSheet>'],
      ['xl/worksheets/sheet1.xml', sheet],
      ['xl/worksheets/sheet2.xml', notesSheet]
    ];
    return zip(files);
  }

  // ---- Calendar file (.ics): one all-day event per dated deadline. ----
  function icsText(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function fold(line) {
    // Lines longer than 75 octets continue on the next line after a space (RFC 5545 §3.1).
    const out = [];
    let current = '', size = 0;
    for (const ch of line) {
      const n = encoder.encode(ch).length;
      if (size + n > (out.length ? 74 : 75)) { out.push(current); current = ''; size = 0; }
      current += ch; size += n;
    }
    out.push(current);
    return out.join('\r\n ');
  }
  function ics(result, {stamp, siteUrl = ''} = {}) {
    const now = (stamp || new Date().toISOString()).replace(/[-:]/g, '').replace(/\.\d+/, '').slice(0, 15) + 'Z';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TP Radar//Documentation calendar//EN',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:TP documentation deadlines'];
    for (const e of result.entries) {
      if (!e.due) continue;
      const start = e.due.replace(/-/g, '');
      const end = dates.addDays(e.due, 1).replace(/-/g, '');
      const description = [e.timing, e.conditional ? 'Applies if the file is required.' : '', e.detail,
        e.sources[0] ? 'Source: ' + e.sources[0].label + ' ' + e.sources[0].url : '',
        'Check assumptions: ' + siteUrl + e.checker].filter(Boolean).join('\n\n');
      lines.push('BEGIN:VEVENT',
        'UID:' + [e.code, e.due, e.item.replace(/[^A-Za-z0-9]+/g, '-')].join('-').toLowerCase() + '@tpradar.herr.net',
        'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + start, 'DTEND;VALUE=DATE:' + end,
        'SUMMARY:' + icsText('TP ' + e.jurisdiction + ': ' + e.item), 'DESCRIPTION:' + icsText(description),
        'TRANSP:TRANSPARENT', 'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  globalThis.TPDocCalendar = {build, parseDate, periodFor, xlsx, ics, crc32};
})();
