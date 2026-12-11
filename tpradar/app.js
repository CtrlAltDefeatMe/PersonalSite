'use strict';

const countries = {AE:'United Arab Emirates', CL:'Chile', CO:'Colombia', GR:'Greece', HK:'Hong Kong', KE:'Kenya', MY:'Malaysia', SA:'Saudi Arabia', VN:'Vietnam', AR:'Argentina', AT:'Austria', BE:'Belgium', ID:'Indonesia', KR:'South Korea', LU:'Luxembourg', PT:'Portugal', SE:'Sweden', TR:'Turkey', TW:'Taiwan', UA:'Ukraine', AU:'Australia', BR:'Brazil', CA:'Canada', CN:'China', DK:'Denmark', FR:'France', DE:'Germany', IE:'Ireland', IL:'Israel', IT:'Italy', JP:'Japan', MX:'Mexico', NL:'Netherlands', NZ:'New Zealand', PL:'Poland', SG:'Singapore', ZA:'South Africa', ES:'Spain', CH:'Switzerland', TH:'Thailand', GB:'United Kingdom', US:'United States'};
const groups = {Statute:'Statutes', Regulation:'Regulations', Notice:'Notices', 'IRS notice':'IRS notices', Announcement:'IRS announcements', Guidance:'Guidance', 'Chief Counsel memoranda':'IRS Chief Counsel memoranda', 'Revenue procedure':'IRS revenue procedures', 'Revenue ruling':'IRS revenue rulings', Treaty:'Treaties'};
const languages = {ar:'Arabic', fi:'Finnish', cs:'Czech', ro:'Romanian', sk:'Slovak', hr:'Croatian', no:'Norwegian', nb:'Norwegian', et:'Estonian', lv:'Latvian', ka:'Georgian', is:'Icelandic', hu:'Hungarian', ur:'Urdu', el:'Greek', ms:'Malay', vi:'Vietnamese', 'zh-hant':'Traditional Chinese', ko:'Korean', tr:'Turkish', id:'Indonesian', sv:'Swedish', uk:'Ukrainian', da:'Danish', de:'German', en:'English', es:'Spanish', fr:'French', he:'Hebrew', it:'Italian', ja:'Japanese', nl:'Dutch', pl:'Polish', pt:'Portuguese', th:'Thai', zh:'Chinese'};
const perPage = 12;
const indexURL = new URL('./data/index.json', document.baseURI);
indexURL.search = new URL(document.currentScript.src).search;
const $ = id => document.getElementById(id);
const dateFormat = new Intl.DateTimeFormat('en', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
const collator = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
const oecdProfileLinks = JSON.parse($('oecd-profile-links')?.textContent || '{}');
const oecdGuidelines = JSON.parse($('oecd-guidelines-status')?.textContent || '{}');

function guidelinesNote(code) {
  const status = oecdGuidelines.jurisdictions?.[code];
  if (!status) return null;
  const box = node('aside', 'guidelines-note');
  box.setAttribute('aria-label', 'Reference to the OECD Transfer Pricing Guidelines');
  const refs = kinds => status.references.filter(r => kinds.includes(r.kind));
  const list = (items) => {
    const span = node('span', '');
    items.forEach((ref, i) => {
      if (i) span.append('; ');
      span.append(ref.href ? Object.assign(node('a', '', ref.citation), {href: ref.href}) : ref.citation);
    });
    return span;
  };
  const heading = {
    statutory: 'OECD Guidelines: referred to in the law',
    administrative: 'OECD Guidelines: referred to in tax authority guidance, not in the law',
    incidental: 'OECD Guidelines: mentioned only for other matters',
    none: 'OECD Guidelines: no reference found'
  }[status.level];
  box.append(node('strong', '', heading));
  const line = text => { const p = node('p', '', text); box.append(p); return p; };
  if (status.level === 'statutory') {
    line('In the law: ').append(list(refs(['statutory'])));
    if (refs(['administrative']).length) line('Also in guidance: ').append(list(refs(['administrative'])));
  } else if (status.level === 'administrative') {
    line('In guidance: ').append(list(refs(['administrative', 'statutory'])));
    if (status.silent.length) line('Not mentioned in: ').append(list(status.silent.slice(0, 3)));
  } else if (status.level === 'incidental') {
    line('Mentioned for other matters only (such as CbC reporting or MAP): ').append(list(refs(['incidental', 'administrative', 'statutory'])));
    line('Nothing in these sources says the transfer pricing rules follow the Guidelines.');
  } else {
    line('None of the laws and guidance for this jurisdiction in TP Radar refers to the OECD Transfer Pricing Guidelines.');
  }
  if (status.confidence !== 'high') line('Some key texts may be missing from the library, so a reference may exist elsewhere.').className = 'guidelines-caveat';
  line(`Checked ${oecdGuidelines.checked}.`).className = 'guidelines-caveat';
  return box;
}
const shards = new Map();
const translations = new Map();
const originals = new Map();
const searchFiles = new Map();
let localPDF = '';
const subjects = new Map();
const subjectCounts = new Map();
let catalog, records, byId, drawId = 0, debounceTimer, currentQuery = '';
let state = readState();

// Saved documents live only in this browser (localStorage); nothing is sent anywhere.
const SAVED_KEY = 'tpradar.saved';
function readSaved() {
  try {
    const list = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(list) ? list.filter(entry => entry && typeof entry.id === 'string') : [];
  } catch { return []; }
}
let saved = readSaved();
const isSaved = id => saved.some(entry => entry.id === id);
const localToday = () => new Date().toLocaleDateString('en-CA');
function storeSaved() {
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); } catch {}
  updateSavedLink();
}
function updateSavedLink() {
  const link = $('saved-link');
  if (!link) return;
  link.textContent = saved.length ? 'Saved documents (' + saved.length + ')' : 'Saved documents';
  if (state.view === 'saved' && !state.doc) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
}
function saveButton(doc, style) {
  const button = node('button', style);
  button.type = 'button';
  const show = () => {
    const on = isSaved(doc.id);
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Remove from your saved documents' : 'Save to your list in this browser';
    button.replaceChildren(icon('star','small'), node('span', style === 'save-toggle' ? 'sr-only' : '', on ? 'Saved' : 'Save'));
    if (style === 'save-toggle') button.setAttribute('aria-label', (on ? 'Remove from saved: ' : 'Save: ') + (doc.title || doc.citation));
  };
  button.addEventListener('click', event => {
    event.stopPropagation();
    saved = isSaved(doc.id) ? saved.filter(entry => entry.id !== doc.id)
      : [{id: doc.id, title: doc.title || doc.citation, savedOn: localToday()}, ...saved];
    storeSaved();
    show();
    if (state.view === 'saved' && !state.doc) render();
  });
  show();
  return button;
}
window.addEventListener('storage', event => {
  if (event.key !== SAVED_KEY) return;
  saved = readSaved();
  updateSavedLink();
  if (state.view === 'saved' && !state.doc) render();
});

// One-line reference for memos and footnotes, with day-month-year dates.
const citeDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value)
  ? new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value + 'T00:00:00Z'))
  : dateLabel(value);
function citationText(doc) {
  const title = doc.title || doc.citation;
  const parts = [title];
  if (doc.citation && doc.citation !== title) parts.push(doc.citation);
  if (doc.publisher) parts.push(doc.publisher);
  const date = doc.revisionPublished || doc.published || doc.dated || doc.effective;
  if (date) parts.push(citeDate(date));
  const url = doc.url || doc.publisherPDF || doc.verifiedCopy || doc.treatyFullText || '';
  if (url) parts.push(new URL(url, document.baseURI).href);
  return parts.join(', ') + ' (accessed via TP Radar, ' + citeDate(localToday()) + ').';
}
async function copyText(button, text, done) {
  const label = button.querySelector('span') || button;
  const before = label.textContent;
  try { await navigator.clipboard.writeText(text); label.textContent = done; }
  catch {
    if (button.nextElementSibling?.classList.contains('copy-fallback')) button.nextElementSibling.remove();
    const box = node('textarea', 'copy-fallback');
    box.value = text; box.readOnly = true; box.setAttribute('aria-label', 'Text to copy');
    button.after(box); box.select();
    label.textContent = 'Press Ctrl+C or Cmd+C';
  }
  setTimeout(() => { label.textContent = before; }, 2500);
}

function node(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  return result;
}

function icon(name, extra = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('class', 'icon ' + extra);
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}

function action(label, handler, style = 'text-btn') {
  const button = node('button', style, label);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}

function dateLabel(value) {
  if (/^\d{4}$/.test(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value)) {
    const month = new Date(value + '-01T00:00:00Z');
    return new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(month);
  }
  const date = new Date(value + 'T00:00:00Z');
  return Number.isNaN(date.valueOf()) ? value : dateFormat.format(date);
}

function countryName(code) {
  if (code === 'OECD') return 'OECD';
  if (code === 'UN') return 'United Nations';
  if (code === 'EU') return 'European Union';
  if (countries[code]) return countries[code];
  try { return new Intl.DisplayNames(['en'], {type:'region'}).of(code) || code; }
  catch { return code; }
}

function documentCountries(doc) {
  return doc.treatyParties || [doc.country];
}

const {fold} = searchIndex;

function terms(query) {
  return [...query.matchAll(/"([^"]+)"|([^\s"]+)/g)]
    .map(match => fold(match[1] || match[2])).filter(Boolean);
}

function irsCitationAliases(citation) {
  const match = /^(Notice|Announcement) (\d{2}|\d{4})-(\d+)$/i.exec(citation);
  if (!match) return [];
  const year = match[2].length === 2 ? '19' + match[2] : match[2];
  const number = String(Number(match[3]));
  const years = year.startsWith('19') ? [year.slice(2), year] : [year];
  return years.flatMap(y => [number, number.padStart(2, '0')].map(n => 'IRS ' + match[1] + ' ' + y + '-' + n));
}

// A displayed character can span several search characters, e.g. "…" folds to "...".
function foldedPositions(text, limit = Infinity) {
  const offsets = [];
  let folded = '', pos = 0;
  for (const [cluster] of text.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
    const value = /\s/.test(cluster) ? (folded.endsWith(' ') ? '' : ' ') : fold(cluster);
    folded += value;
    for (let n = 0; n < value.length; n++) offsets.push(pos);
    pos += cluster.length;
    if (folded.length >= limit) break;
  }
  offsets.push(pos);
  return {folded, offsets};
}

function highlight(element, text, needles) {
  if (!needles.length || !text) { element.textContent = text; return; }
  const {folded, offsets} = foldedPositions(text);
  let from = 0, written = 0;
  while (from < folded.length) {
    let bestIndex = Infinity, bestLength = 0;
    for (const term of needles) {
      const i = folded.indexOf(term, from);
      if (i >= 0 && (i < bestIndex || (i === bestIndex && term.length > bestLength))) {
        bestIndex = i; bestLength = term.length;
      }
    }
    if (!Number.isFinite(bestIndex)) break;
    const start = offsets[bestIndex], end = offsets[bestIndex + bestLength];
    if (end > written) {
      element.append(text.slice(written, start), node('mark', '', text.slice(start, end)));
      written = end;
    }
    from = bestIndex + bestLength;
  }
  element.append(text.slice(written));
}

function readState() {
  const params = new URL(location.href).searchParams;
  const sort = params.get('sort');
  return {q:(params.get('q') || '').slice(0,350), country:/^(?:[A-Z]{2}|OECD)$/.test(params.get('country') || '') ? params.get('country') : '',
    type:Object.hasOwn(groups, params.get('type')) ? params.get('type') : '', sort:['title','country'].includes(sort) ? sort : 'recent',
    partner:params.get('type') === 'Treaty' && /^[A-Z]{2}$/.test(params.get('partner') || '') ? params.get('partner') : '',
    series:params.get('type') === 'Revenue ruling' && ['substantive','rates'].includes(params.get('series')) ? params.get('series') : '',
    topic:params.get('topic') || '', view:['subjects','saved'].includes(params.get('view')) ? params.get('view') : '', find:(params.get('find') || '').slice(0,150),
    page:Math.max(1, parseInt(params.get('page'),10) || 1), doc:params.get('doc') || '',
    lang:params.has('doc') && ['en','original'].includes(params.get('lang')) ? params.get('lang') : ''};
}

function urlFor(next) {
  const url = new URL(location.href);
  for (const name of ['q','country','partner','type','series','topic','sort','page','doc','view','find','lang']) {
    const value = name === 'lang' && !next.doc ? '' : next[name];
    if (!value || (name === 'sort' && value === 'recent') || (name === 'page' && value === 1)) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  url.hash = '';
  return url;
}

function navigate(change, {replace = false, focusResults = false, focusLanguage = false} = {}) {
  clearTimeout(debounceTimer);
  const next = {...state, ...change};
  if (!next.doc) next.lang = '';
  if (next.type !== 'Treaty') next.partner = '';
  if (next.type !== 'Revenue ruling') next.series = '';
  const url = urlFor(next);
  if (url.href !== location.href) {
    if (!replace) history.replaceState({...history.state, scrollY:window.scrollY}, '', location.href);
    const entry = replace ? history.state : {fromLibrary:!state.doc && !!next.doc};
    history[replace ? 'replaceState' : 'pushState'](entry, '', url);
  }
  state = next;
  render({focusResults, focusReader:!!next.doc, focusLanguage});
}

function linkTo(label, next, className, {backToLibrary=false, focusResults=false}={}) {
  const a = node('a', className, label);
  a.href = urlFor(next);
  a.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (backToLibrary && history.state?.fromLibrary) history.back();
    else navigate(next,{focusResults});
  });
  return a;
}

async function loadJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Unable to load library data');
  return response.json();
}

function loadCountry(country, english = false) {
  const path = (english ? catalog.englishTexts : catalog.texts)?.[country];
  if (!path) return Promise.resolve(null);
  if (!shards.has(path)) {
    const request = loadJSON(new URL(path, indexURL))
      .then(texts => ({texts, folded:new Map()}))
      .catch(error => { shards.delete(path); throw error; });
    shards.set(path, request);
  }
  return shards.get(path);
}

function loadVersioned(files, path) {
  if (!files.has(path)) {
    files.set(path, loadJSON(new URL(path, indexURL)).catch(error => {
      files.delete(path);
      throw error;
    }));
  }
  return files.get(path);
}

async function loadOriginal(doc) {
  if (doc.sourceText) return loadVersioned(originals, doc.sourceText);
  return (await loadCountry(doc.country))?.texts[doc.id];
}

function loadTranslation(doc) {
  const asset = new URL(doc.translation, indexURL);
  if (asset.origin !== indexURL.origin || !asset.pathname.startsWith(new URL('.', indexURL).pathname)) {
    throw new Error('Unexpected translation location');
  }
  if (!translations.has(asset.href)) {
    const request = loadJSON(asset).then(data => {
      if (typeof data.text !== 'string' || !data.text.trim() || typeof data.title !== 'string' || !data.title.trim()) {
        throw new Error('Incomplete translation');
      }
      return data;
    }).catch(error => { translations.delete(asset.href); throw error; });
    translations.set(asset.href, request);
  }
  return translations.get(asset.href);
}

function searchable(record, shard) {
  if (!shard?.texts[record.id]) return [];
  if (!shard.folded.has(record.id)) {
    const text = shard.texts[record.id];
    const fields = typeof text === 'string' ? [text] : [text.title, text.text];
    shard.folded.set(record.id, fields.map(fold));
  }
  return shard.folded.get(record.id);
}

async function limitedMap(items, task) {
  let next = 0;
  await Promise.all(Array.from({length:Math.min(8,items.length)}, async () => {
    while (next < items.length) await task(items[next++]);
  }));
}

function recordMatch(record, needles, inOriginal, inEnglish) {
  if (!needles.every((term, i) => inOriginal[i] || inEnglish[i] || record.lookup.some(field => field.includes(term)))) {
    return null;
  }
  return {record, english:inEnglish.some((hit, i) => hit && !inOriginal[i])};
}

async function searchDocuments(candidates, needles, attempt, version) {
  const countries = [...new Set(candidates.map(record => record.country))];
  const indexes = new Map();
  await Promise.all(countries.map(async country => {
    const path = catalog.searchIndexes?.[country];
    const index = path && await attempt(() => loadVersioned(searchFiles, path));
    if (!index) {
      const [original, english] = await Promise.all([false, true].map(lang => attempt(() => loadCountry(country, lang))));
      indexes.set(country, {original, english});
      return;
    }
    indexes.set(country, {
      slots: new Map(index.documents.map((id, i) => [id, 2 * i])),
      hits: searchIndex.lookup(index, needles),
    });
  }));
  if (version !== drawId) return [];

  const phrases = needles.map(term => term.includes(' '));
  const matches = [];
  await limitedMap(candidates, async record => {
    if (version !== drawId) return;
    const {slots, hits, original, english} = indexes.get(record.country);
    let inOriginal, inEnglish;
    if (slots) {
      const slot = slots.get(record.id);
      inOriginal = hits.map((set, i) => (!phrases[i] || record.readable) && set.has(slot));
      inEnglish = hits.map(set => set.has(slot + 1));
      if (!recordMatch(record, needles, inOriginal, inEnglish)) return;
      // Word postings give exact substring matches. A phrase also needs the original word order.
      const needsText = hit => hit.some((value, i) => value && phrases[i]);
      const checkOriginal = needsText(inOriginal), checkEnglish = needsText(inEnglish);
      if (checkOriginal || checkEnglish) {
        const [source, translated] = await Promise.all([
          checkOriginal ? attempt(() => loadOriginal(record)) : null,
          checkEnglish ? attempt(() => loadTranslation(record)) : null,
        ]);
        const sourceText = fold(source);
        const englishFields = translated ? [fold(translated.title), fold(translated.text)] : [];
        inOriginal = inOriginal.map((hit, i) => hit && (!phrases[i] || sourceText.includes(needles[i])));
        inEnglish = inEnglish.map((hit, i) => hit && (!phrases[i] || englishFields.some(field => field.includes(needles[i]))));
      }
    } else {
      const sourceFields = searchable(record, original);
      const englishFields = searchable(record, english);
      inOriginal = needles.map((term, i) => (record.readable || !phrases[i]) && sourceFields.some(field => field.includes(term)));
      inEnglish = needles.map(term => englishFields.some(field => field.includes(term)));
    }
    const match = recordMatch(record, needles, inOriginal, inEnglish);
    if (match) matches.push(match);
  });
  return matches;
}

function pageSort(a, b) {
  const alpha = () => collator.compare(a.title, b.title) || collator.compare(a.citation,b.citation) || collator.compare(a.id, b.id);
  if (state.sort === 'title') return alpha();
  if (state.sort === 'country') return collator.compare(countryName(a.country), countryName(b.country)) || alpha();
  const observed = (b.firstSeen || '').localeCompare(a.firstSeen || '');
  const published = (b.revisionPublished || b.published || b.dated || '').localeCompare(a.revisionPublished || a.published || a.dated || '');
  return observed || published || alpha();
}

function positionTypeHelp(help) {
  const panel = help.lastElementChild;
  const anchor = help.getBoundingClientRect();
  const right = document.documentElement.clientWidth - 8;
  const above = anchor.top - 8;
  const below = window.innerHeight - anchor.bottom - 8;
  panel.style.left = Math.min(0, right - anchor.left - panel.offsetWidth) + 'px';
  panel.style.maxHeight = Math.max(above, below) + 'px';
  panel.classList.toggle('above', panel.offsetHeight > below && above > below);
}

function documentTypeIndicator(record) {
  const label = record.type || record.group;
  const key = record.irsNotice ? 'IRS notice' : label;
  const role = catalog.documentRoles?.[record.country]?.[key];
  const trigger = node(role ? 'summary' : 'span', 'type-label');
  trigger.append(icon('doc'), label);
  if (!role) return trigger;

  const help = node('details', 'type-help');
  help.name = 'document-type-explanation';
  const panel = node('div', 'type-explanation');
  const description = node('span', '', role.text);
  description.id = 'type-role-' + drawId + '-' + record.id;
  trigger.setAttribute('aria-describedby', description.id);
  panel.append(description, officialLink(role.source, 'Official source'));
  help.append(trigger, panel);

  const show = () => { help.open = true; positionTypeHelp(help); };
  trigger.addEventListener('click', event => {
    event.preventDefault();
    if (help.open) help.open = false;
    else show();
  });
  help.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(); });
  help.addEventListener('pointerleave', () => {
    if (!help.contains(document.activeElement)) help.open = false;
  });
  trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) show(); });
  help.addEventListener('focusout', event => {
    if (!help.contains(event.relatedTarget)) help.open = false;
  });
  return help;
}

function badges(record) {
  const row = node('div', 'doc-meta');
  const country = node('span','country-tag',documentCountries(record).map(countryName).join(' · '));
  row.append(country,documentTypeIndicator(record));
  const status = record.memoStatus || record.announcementStatus || record.noticeStatus || record.rulingStatus || record.procedureStatus;
  if (status) row.append(node('span','procedure-status',status));
  return row;
}

function configureFilters() {
  const present = [...new Set(records.flatMap(documentCountries))].map(code=>({code,name:countryName(code)}));
  const countryRows = [{code:'',name:'All sources'}, ...present.sort((a,b)=>collator.compare(a.name,b.name))];
  for (const {code, name} of countryRows) {
    const label = node('label','country');
    const input = node('input');
    input.type = 'radio'; input.name = 'country'; input.value = code;
    input.addEventListener('change', () => navigate({country:code, q:$('query').value.trim(), page:1}));
    const count = code ? records.filter(doc=>documentCountries(doc).includes(code)).length : records.length;
    const countLabel = node('span','count',String(count));
    countLabel.setAttribute('aria-hidden','true');
    const badge = code && !['OECD','UN','EU'].includes(code) ? node('span','code',code) : icon('globe');
    badge.setAttribute('aria-hidden','true');
    label.append(input,badge,node('span','',name),countLabel);
    $('countries').append(label);
  }
  for (const [key, name] of Object.entries(groups)) {
    if (key !== 'Treaty' || records.some(doc=>doc.group === 'Treaty')) $('type').add(new Option(name,key));
  }
  const partners = [...new Set(records.flatMap(doc=>doc.treatyParties || []))];
  for (const code of partners.sort((a,b)=>collator.compare(countryName(a),countryName(b)))) {
    $('partner').add(new Option(countryName(code),code));
  }
  for (const {id,label} of subjects.values()) $('topic').add(new Option(label,id));
  $('index-link').hidden = $('topic-filter').hidden = !subjects.size;
}

function topicLinks(record) {
  const links = node('ul','topic-links');
  links.setAttribute('aria-label','Subjects');
  for (const id of record.subjects) {
    const item = node('li');
    item.append(linkTo(subjects.get(id).label,{...state,doc:'',topic:id,page:1},'topic-link',{focusResults:true}));
    links.append(item);
  }
  return links;
}

function renderSubjectIndex(restoredScroll) {
  document.title = 'Subject index · TP Radar';
  if ($('find-subject').value !== state.find) $('find-subject').value = state.find;
  const words = terms(state.find);
  const entries = [];
  for (const {id,label,aliases} of subjects.values()) {
    const searchable = [label,...aliases].map(fold);
    if (!words.every(word=>searchable.some(field=>field.includes(word)))) continue;
    const link = linkTo('',{...state,view:'',find:'',q:'',country:'',type:'',topic:id,page:1,doc:''},'subject-entry',{focusResults:true});
    const count = subjectCounts.get(id) || 0;
    link.append(node('span','subject-name',label),node('span','subject-count',count + (count===1?' document':' documents')),icon('chevron','small'));
    const item = node('li');
    item.append(link);
    entries.push(item);
  }
  $('subject-entries').replaceChildren(...entries);
  $('subject-announcement').textContent = entries.length + (entries.length===1?' subject':' subjects');
  $('no-subjects').hidden = !!entries.length;
  if (typeof restoredScroll==='number') window.scrollTo(0,restoredScroll);
}

function resultSnippet(record, needles, original, english) {
  const summary = record.summary || record.excerpt || '';
  if (!needles.length) return summary.slice(0,420);
  const sources = english ? [english.text] : [summary];
  if (record.englishReadingGuide) sources.push(record.englishReadingGuide);
  if (!english && record.readable && original) sources.push(original);
  for (const source of sources) {
    // Use the same whitespace normalization as search, including line-wrapped phrases.
    const raw = source.replace(/\s+/g,' ').trim();
    const normal = fold(raw);
    let first = Infinity, match = '';
    for (const term of needles) {
      const index = normal.indexOf(term);
      if (index >= 0 && index < first) { first = index; match = term; }
    }
    if (!match) continue;
    let last = first + match.length;
    if (fold(raw.slice(first,last)) !== match) {
      const {offsets} = foldedPositions(raw,last);
      first = offsets[first]; last = offsets[last];
    }
    const start = Math.max(0,first-58), end = Math.min(raw.length,Math.max(start+260,last+100));
    return (start ? '…' : '') + raw.slice(start,end).trim() + (end < raw.length ? '…' : '');
  }
  return (english ? english.text : summary).slice(0,400);
}

function resultCard(record, needles, original, english) {
  const item = node('article','result-item');
  const meta = badges(record); meta.className = 'result-meta';
  const published = record.revisionPublished || record.published;
  if (published) {
    const time = node('time','', dateLabel(published)); time.dateTime = published;
    time.title = record.revisionPublished ? 'Revision published' : 'Published';
    meta.append(time);
  }
  meta.append(saveButton(record, 'save-toggle'));
  const heading = node('h3');
  const link = record.treatyFullText ? node('a','result-link')
    : linkTo('',{...state,doc:record.id,lang:english ? 'en' : ''},'result-link');
  if (record.treatyFullText) link.href = record.treatyFullText;
  highlight(link,english?.title || record.title || record.citation,needles);
  heading.append(link); item.append(meta,heading);
  if (record.citation && record.citation!==record.title) {
    const cite=node('p','citation'); highlight(cite,record.citation,needles); item.append(cite);
  }
  const snippet = resultSnippet(record,needles,original,english);
  if (snippet) {
    const excerpt = node('p','excerpt'); highlight(excerpt,snippet,needles); item.append(excerpt);
  }
  if (record.subjects.length) item.append(topicLinks(record));
  if (record.treatySections && (needles.length || state.topic)) {
    const matches = record.treatySections.filter(section => {
      if (state.topic && !section.subjects.includes(state.topic)) return false;
      const source = typeof original === 'string' ? original : '';
      const topicWords = section.subjects.flatMap(id=>{
        const subject = subjects.get(id);
        return subject ? [subject.label,...subject.aliases] : [];
      });
      const fields = [section.label, source.slice(section.start, section.end),...topicWords].map(fold);
      return needles.every(term => fields.some(field=>field.includes(term)) ||
        documentCountries(record).some(code=>[fold(countryName(code)),fold(code)].includes(term)));
    });
    if (matches.length) {
      const nav = node('nav','article-hits');
      nav.setAttribute('aria-label','Matching treaty articles');
      for (const section of matches) {
        const anchor = node('a','',section.label);
        anchor.href = record.treatyPage + '#' + section.anchor;
        nav.append(anchor);
      }
      item.append(nav);
    }
  }
  item.append(icon('chevron','result-arrow'));
  return item;
}

function emptyState(title, detail, label, handler) {
  const box = node('div','empty-state');
  box.append(icon('search'),node('h3','',title),node('p','',detail));
  if (label) box.append(action(label,handler,'primary-btn'));
  return box;
}

function showFlag(code) {
  const flag = $('results-flag');
  flag.hidden = !code || code === 'OECD';
  if (!flag.hidden) {
    flag.onerror = () => { flag.hidden = true; };
    flag.src = './assets/flags/' + code.toLowerCase() + '.svg';
  }
}

let authorityData = null;
function authorityNote(code) {
  const box = node('aside', 'authority-note-box');
  box.hidden = true;
  authorityData ||= fetch('./data/authorities.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
  authorityData.then(notes => {
    const note = notes[code];
    if (!note) return;
    box.setAttribute('aria-label', 'Tax authority and transfer pricing organisation');
    box.append(node('strong', '', 'Tax authority: ' + note.authority.name));
    box.append(node('p', '', note.summary));
    const more = node('a', '', 'Audits, competent authority, APAs and sources →');
    more.href = './?c=' + code + '&tab=authority';
    box.append(more);
    box.hidden = false;
  });
  return box;
}

function resetFilters() {
  navigate({q:'',country:'',partner:'',type:'',topic:'',page:1,doc:''});
}

async function renderList(version, focusResults, restoredScroll) {
  document.title = 'TP Radar · Transfer pricing library';
  if ($('query').value !== state.q) $('query').value = state.q;
  currentQuery = state.q;
  $('type').value = state.type; $('sort').value = state.sort; $('topic').value = state.topic;
  $('partner-filter').hidden = state.type !== 'Treaty';
  $('partner').value = state.partner;
  $('series-filter').hidden = state.type !== 'Revenue ruling';
  $('series').value = state.series;
  for (const input of $('countries').querySelectorAll('input')) input.checked = state.country === input.value;
  $('reset').hidden = !(state.q || state.country || state.type || state.topic);
  const contents = $('collection-contents');
  contents.replaceChildren();
  if (Object.hasOwn(countries, state.country)) {
    const checker = node('a', 'back-link', 'Check documentation deadlines');
    checker.href = './deadlines.html?country=' + state.country;
    contents.append(checker);
  }
  if (Object.hasOwn(countries, state.country) && !state.q && !state.type && !state.topic && !state.view) contents.append(authorityNote(state.country));
  const guidelines = !state.q && !state.type && !state.topic && !state.view ? guidelinesNote(state.country) : null;
  if (guidelines) contents.append(guidelines);
  const profileURL = oecdProfileLinks[state.country];
  if (profileURL) {
    const profile = officialLink(profileURL, 'OECD transfer pricing profile (PDF)');
    profile.className = 'back-link';
    contents.append(profile);
  }
  const editions = {
    OECD: [['tpg-2022','2022 Guidelines contents'], ['amount-b-2025','Amount B report contents']],
    UN: [['un-manual-2021','2021 Manual contents'], ['un-manual-2017','2017 Manual contents'], ['un-manual-2013','2013 Manual contents']]
  };
  if (editions[state.country] && !state.q && !state.topic && !state.type) {
    for (const [edition, label] of editions[state.country]) {
      const overview = records.find(r=>r.edition === edition && r.editionOrder === 0);
      if (overview) contents.append(linkTo(label, {...state,doc:overview.id}, 'back-link'));
    }
    if (state.country === 'UN') {
      const guides = records.filter(r=>r.country === 'UN' && r.type === 'UN Tax Committee guide')
        .sort((a,b)=>a.title.localeCompare(b.title));
      if (guides.length) {
        const menu = node('details','edition-contents guide-menu');
        menu.append(node('summary','','Tax Committee guides'));
        const list = node('ul','');
        for (const guide of guides) {
          const item = node('li','');
          item.append(linkTo(guide.title,{...state,doc:guide.id}));
          list.append(item);
        }
        menu.append(list);
        contents.append(menu);
      }
    }
  }
  if (state.view === 'saved') {
    contents.append(linkTo('All documents',{...state,view:'',page:1},'back-link'));
    const kept = saved.map(entry => byId.get(entry.id)).filter(Boolean);
    if (kept.length) {
      const copyAll = action('',()=>copyText(copyAll, kept.map((doc,i)=>(i+1)+'. '+citationText(doc)).join('\n'),'Citations copied'),'plain-btn');
      copyAll.replaceChildren(icon('copy','small'),node('span','','Copy all citations'));
      const clear = action('Clear list',()=>{
        if (!confirm('Remove all ' + saved.length + ' saved documents from this browser?')) return;
        saved = []; storeSaved(); render();
      },'text-btn');
      contents.append(copyAll, clear);
    }
    const missing = saved.length - kept.length;
    if (missing > 0) contents.append(node('p','saved-missing', missing + (missing === 1 ? ' saved document is' : ' saved documents are') + ' no longer in the library.'));
  }
  contents.hidden = !contents.childElementCount;
  updateFilterToggle();
  const needles = terms(state.q);
  let failed = false;
  const attempt = async task => {
    try { return await task(); }
    catch { failed = true; return null; }
  };
  const savedIds = new Set(saved.map(entry => entry.id));
  const candidates = records.filter(r=>(state.view !== 'saved' || savedIds.has(r.id)) && (!state.country || documentCountries(r).includes(state.country)) &&
    (!state.series || r.rulingSeries === state.series) &&
    (!state.partner || (r.treatyParties?.includes(state.partner) && state.partner !== state.country)) &&
    (!state.type || state.type === r.group || state.type === r.type || (state.type === 'IRS notice' && r.irsNotice) ||
      (state.type === 'Chief Counsel memoranda' && r.memoSeries) || (state.type === 'Treaty' && r.treatyParties)));
  $('list').setAttribute('aria-busy','true');
  $('search-message').replaceChildren();
  if (needles.length) $('search-message').textContent = 'Searching original texts and English translations…';
  const matches = needles.length ? await searchDocuments(candidates, needles, attempt, version)
    : candidates.map(record => ({record}));
  if (version !== drawId) return;
  const counts = new Map();
  for (const {record} of matches) for (const id of record.subjects) counts.set(id,(counts.get(id) || 0)+1);
  for (const option of $('topic').options) {
    option.textContent = option.value ? subjects.get(option.value).label + ' (' + (counts.get(option.value) || 0) + ')' : 'All subjects (' + matches.length + ')';
  }
  const hits = matches.filter(({record})=>!state.topic || record.subjects.includes(state.topic))
    .sort((a,b) => pageSort(a.record,b.record));
  const pages = Math.max(1, Math.ceil(hits.length/perPage));
  if (state.page > pages) {
    state.page = pages; history.replaceState(history.state,'',urlFor(state));
  }
  $('results-label').textContent = (state.view === 'saved' ? 'Saved documents' : state.topic ? subjects.get(state.topic)?.label || 'Subject results' : state.q ? 'Search results' : state.country ? countryName(state.country) + ' documents' : state.type ? groups[state.type] : 'All documents');
  showFlag(state.country && !state.q && !state.topic && state.view !== 'saved' ? state.country : '');
  $('total').textContent = hits.length; $('total').hidden = false;
  $('result-announcement').textContent = hits.length + (hits.length===1 ? ' document' : ' documents') + (state.q ? ' found for ' + state.q : ' available');
  const from=(state.page-1)*perPage;
  const cards = await Promise.all(hits.slice(from,from+perPage).map(async ({record, english}) => {
    const summary = fold(record.summary || record.excerpt);
    const translated = english ? await attempt(() => loadTranslation(record)) : null;
    const original = needles.length && record.readable && !translated && !needles.some(term => summary.includes(term))
      ? await attempt(() => loadOriginal(record)) : null;
    return resultCard(record, needles, original, translated);
  }));
  if (version !== drawId) return;
  $('search-message').replaceChildren();
  if (failed) $('search-message').append('Some original texts or translations could not be loaded. ',action('Retry',()=>render()));
  if (hits.length) $('list').replaceChildren(...cards);
  else if (state.view === 'saved' && !saved.length) $('list').replaceChildren(emptyState('No saved documents yet',
    'Use the star on any document to keep it here. Your list stays in this browser on this device.','Browse all documents',()=>navigate({view:'',page:1})));
  else $('list').replaceChildren(emptyState('No matching documents','Try another search term or change your filters.','Clear search and filters',resetFilters));
  $('list').setAttribute('aria-busy','false');
  $('pagination').replaceChildren();
  if (pages>1) {
    const buttons = node('div','page-buttons');
    const previous = action('Previous',()=>navigate({page:state.page-1},{focusResults:true}),'');
    const next = action('Next',()=>navigate({page:state.page+1},{focusResults:true}),'');
    previous.disabled=state.page===1; next.disabled=state.page===pages; buttons.append(previous,next);
    $('pagination').append(node('span','', (from+1)+'–'+Math.min(from+perPage,hits.length)+' of '+hits.length),buttons);
  }
  if (typeof restoredScroll==='number') window.scrollTo(0,restoredScroll);
  else if (focusResults) { $('results-title').focus({preventScroll:true}); $('results-title').scrollIntoView({block:'start'}); }
}

function officialLink(url, label) {
  const a = node('a','',label);
  try { if (['https:','http:'].includes(new URL(url).protocol)) a.href = url; }
  catch { return a; }
  a.target='_blank'; a.rel='noopener noreferrer'; a.append(icon('external','small'));
  return a;
}

function languageSwitch(doc, english) {
  const group = node('nav','language-switch');
  group.setAttribute('aria-label','Document language');
  group.append(icon('globe','small'));
  const original = (languages[doc.language] || doc.language) + ' (original)';
  const originalLang = doc.readable ? '' : 'original';
  for (const [lang, label] of [[originalLang,original],['en','English']]) {
    const link = node('a','',label);
    link.href = urlFor({...state,lang});
    if ((lang === 'en') === english) link.setAttribute('aria-current','true');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (state.lang !== lang) navigate({lang},{replace:true,focusLanguage:true});
    });
    group.append(link);
  }
  return group;
}

function renderEmbeddedSource(doc, section) {
  const frame = node('iframe','publisher-frame');
  frame.src = doc.sourceEmbed;
  frame.title = doc.title + ' — ' + doc.publisher;
  frame.referrerPolicy = 'no-referrer';
  const toolbar = node('div','publisher-frame-bar');
  toolbar.append(node('span','',doc.publisher), officialLink(doc.url,'Open full page'));
  section.append(toolbar,frame);
}

function printedPages(doc) {
  const url = new URL(doc.printedOriginal, document.baseURI);
  if (doc.memoSeries || doc.irsNotice || ['Announcement','Revenue procedure','Revenue ruling'].includes(doc.type)) url.search = indexURL.search;
  const details = node('details','printed-pages');
  const label = doc.officialAnnex ? 'Official form (PDF)' : 'Original printed pages (PDF)';
  details.append(node('summary','',label));
  const toolbar = node('div','publisher-frame-bar');
  toolbar.append(officialLink(url.href, 'Open PDF in a new tab'));
  if (doc.officialAnnex) toolbar.append(officialLink(doc.officialAnnex,'Form on the publisher’s website'));
  details.append(toolbar);
  details.addEventListener('toggle',()=>{
    if (!details.open || details.querySelector('iframe')) return;
    const frame = node('iframe','publisher-frame');
    frame.src=url.href; frame.title=label+' · '+doc.citation;
    details.append(frame);
  });
  return details;
}

function editionContents(doc) {
  const chapters = records.filter(r=>r.edition === doc.edition).sort((a,b)=>a.editionOrder-b.editionOrder);
  const details = node('details','edition-contents');
  details.open = doc.editionOrder === 0;
  details.append(node('summary','','Table of contents'));
  const list = node('ul','');
  for (const chapter of chapters) {
    const item = node('li','');
    const entry = chapter.id === doc.id ? node('span','',chapter.title) :
      linkTo(chapter.title, {...state,doc:chapter.id,lang:''}, '');
    if (chapter.id === doc.id) entry.setAttribute('aria-current','page');
    item.append(entry);
    list.append(item);
  }
  details.append(list);
  return details;
}

function localPDFReader(doc, section) {
  const label = node('label','','Read your PDF here');
  const input = node('input','publisher-address');
  input.type='file'; input.accept='.pdf,application/pdf';
  label.append(input);
  const status=node('p',''); status.setAttribute('role','status');
  const display=node('div','');
  input.addEventListener('change',async()=>{
    const file=input.files[0];
    if (!file) return;
    try {
      if (file.size>30*1024*1024) throw Error('edition mismatch');
      const hash=await hexDigest(await file.arrayBuffer());
      if (hash!==doc.pdfHash) throw Error('edition mismatch');
      if (!section.isConnected) return;
      if (localPDF) URL.revokeObjectURL(localPDF);
      localPDF=URL.createObjectURL(file);
      const frame=node('iframe','publisher-frame'); frame.title=doc.citation; frame.src=localPDF;
      const open=node('a','','Open PDF in its own tab'); open.href=localPDF; open.target='_blank'; open.rel='noopener';
      display.replaceChildren(open,frame);
      status.textContent='Verified publisher PDF. Use your PDF viewer to find words in the guide.';
    } catch { status.textContent='This file does not match the current publisher PDF. Choose the edition identified above.'; }
    input.value='';
  });
  section.append(label,status,display);
}

async function renderReader(version, shouldFocus, focusLanguage) {
  const reader = $('reader'), doc=byId.get(state.doc);
  const back = linkTo('',{...state,doc:''},'back-link',{backToLibrary:true,focusResults:true});
  back.append(icon('arrowback','small'),'Back to documents');
  reader.replaceChildren(back);
  if (!doc) {
    document.title='Document unavailable · TP Radar';
    reader.append(emptyState('Document unavailable','This record could not be found in the current library.','View documents',()=>navigate({doc:''})));
    window.scrollTo(0,0); return;
  }
  const canTranslate = !!doc.translation;
  const english = canTranslate && (state.lang === 'en' || (!state.lang && !doc.readable));
  document.title=(doc.citation || doc.title)+' · TP Radar';
  const head=node('header','reader-head'), title=node('h1','',doc.title || doc.citation);
  title.id='reader-title'; title.tabIndex=-1; title.dir='auto';
  const top = node('div','reader-heading-bar');
  top.append(badges(doc));
  if (canTranslate) top.append(languageSwitch(doc,english));
  else if (doc.translationPending) {
    const editions = node('nav','language-switch');
    editions.setAttribute('aria-label','Document language');
    const current = node('a','',(languages[doc.language] || doc.language)+' (original)');
    current.href = urlFor(state); current.setAttribute('aria-current','true');
    const unavailable = node('span','language-unavailable','English');
    unavailable.setAttribute('aria-disabled','true');
    unavailable.title = 'English translation not yet available';
    editions.append(icon('globe','small'),current,unavailable);
    top.append(editions);
  }
  else if (doc.englishSource && !doc.readable) {
    const editions = node('nav','language-switch');
    editions.setAttribute('aria-label','Published language editions');
    editions.append(icon('globe','small'),officialLink(doc.publisherPDF || doc.url,(languages[doc.language] || doc.language)+' (original)'),
      officialLink(doc.englishSource,'English (publisher)'));
    top.append(editions);
  }
  head.append(top,title);
  if (doc.treatyPage) {
    const nav = node('nav','article-hits');
    nav.setAttribute('aria-label','Treaty navigation');
    const whole = node('a','','Read the full convention'); whole.href = doc.treatyPage;
    nav.append(whole);
    if (doc.treatyArticleLink) {
      const article = node('a','',(doc.treatyArticleLabel || 'Article') + ' in the convention'); article.href = doc.treatyArticleLink;
      nav.append(article);
    }
    head.append(nav);
  }
  if (doc.citation && (english || doc.citation!==doc.title)) head.append(node('p','reader-citation',doc.citation));
  if (doc.authorityNote) head.append(node('p','reader-citation',doc.authorityNote));
  if (doc.bulletinCitation) head.append(node('p','reader-citation',doc.bulletinCitation));
  const historyEntries = doc.memoHistory || doc.announcementHistory || doc.noticeHistory || doc.rulingHistory || doc.procedureHistory;
  if (historyEntries?.length) {
    const links = node('nav','article-hits');
    links.setAttribute('aria-label',doc.memoSeries ? 'Memorandum history' : doc.type === 'Announcement' ? 'Announcement history' : doc.irsNotice ? 'Notice history' : doc.rulingHistory ? 'Ruling history' : 'Procedure history');
    for (const entry of historyEntries) {
      const target = records.find(r=>r.country === 'US' && r.citation === entry.citation);
      const label = entry.action + ' ' + entry.citation;
      links.append(target ? linkTo(label,{...state,doc:target.id,lang:''}) : officialLink(entry.url,label));
    }
    head.append(links);
  }
  if (doc.transcribed) head.append(node('p','reader-citation','Searchable transcription. The original printed pages are available below to check wording and figures.'));
  if (doc.subjects.length) head.append(topicLinks(doc));
  const layout=node('div','reader-layout'), main=node('div','reader-body'), side=node('aside','reader-tools');
  if (doc.edition) main.append(editionContents(doc));
  if (doc.summary) {
    const summary=node('section','reader-summary');
    summary.append(node('h2','','English summary'),node('p','',doc.summary)); main.append(summary);
  }
  if (doc.englishReadingGuide) {
    const guide = node('section','reader-summary');
    guide.lang = 'en';
    guide.append(node('h2','','English reading guide'),node('h3','',doc.englishGuideTitle));
    for (const paragraph of doc.englishReadingGuide.split(/\n\s*\n/)) guide.append(node('p','',paragraph));
    main.append(guide);
  }
  const textSection=node('section'), body=node('div','official-body');
  textSection.append(node('h2','',english ? 'English translation' : doc.readerHeading || 'Source text'));
  if (doc.translationPending) textSection.append(node('p','translation-pending','An English translation of this text is not yet available. ' + (doc.readable ? 'The original-language text is shown.' : 'The original-language text is available from the publisher.')));
  if (english) {
    const label = doc.translationKind === 'publisher' || doc.translationKind === 'official'
      ? 'English text from the publisher.' : 'AI translation from ' + (languages[doc.language] || doc.language) + '.';
    const credit = node('p','translation-credit',label);
    if (doc.englishSource) credit.append(' ', officialLink(doc.englishSource,'Published English edition'));
    textSection.append(credit);
  }
  const inline = english || doc.readable;
  if (inline) {
    body.setAttribute('aria-busy','true');
    body.textContent = english ? 'Loading English translation…' : 'Loading source text…';
    textSection.append(body);
  } else if (doc.publisherPDF) {
    textSection.firstChild.textContent = doc.language === 'es' ? 'Read the Spanish original' : 'Read the publication';
    if (doc.referenceAccess) textSection.append(node('p','',doc.referenceAccess));
    const primary = doc.verifiedCopy || doc.publisherPDF;
    textSection.append(officialLink(primary,doc.verifiedCopy ? 'Read a verified copy of the publisher PDF' : 'Read the publisher PDF'));
    if (doc.englishSource) textSection.append(' · ',officialLink(doc.englishSource,'Read the published English edition'));
    if (doc.indexedEnglish) textSection.append(node('p','translation-credit','English keywords also search the complete English text.'));
    if (doc.readingIndex?.length) {
      const contents = node('details','edition-contents');
      contents.append(node('summary','','Find a section in the PDF'));
      const list = node('ul','');
      for (const item of doc.readingIndex) {
        const pageURL = new URL(primary);
        pageURL.hash = 'page=' + item.page;
        const entry = node('li','');
        entry.append(officialLink(pageURL.href,item.topic + ' · PDF p. ' + item.page));
        list.append(entry);
      }
      contents.append(list);
      textSection.append(contents);
    }
  } else if (doc.referenceAccess) {
    textSection.firstChild.textContent = 'Where to read this publication';
    textSection.append(node('p','',doc.referenceAccess));
    if (doc.publisherAddress) {
      const address = node('input','publisher-address');
      address.readOnly = true; address.value = doc.publisherAddress;
      address.setAttribute('aria-label','Publisher’s PDF address');
      const copy = action('Copy PDF address',async()=>{
        try { await navigator.clipboard.writeText(address.value); copy.textContent='Address copied'; }
        catch { address.focus(); address.select(); }
      });
      textSection.append(address,copy,node('p','',doc.pdfPages+' PDF pages'));
      if (doc.pdfHash) localPDFReader(doc,textSection);
      if (doc.readingIndex?.length) {
        const list=node('ul');
        for (const item of doc.readingIndex) list.append(node('li','',item.topic+' · p. '+item.page));
        textSection.append(node('h2','','Find a topic in the guide'),list);
      }
    }
  } else if (doc.sourceEmbed) {
    renderEmbeddedSource(doc,textSection);
  } else {
    body.textContent = 'Read the complete text on the publisher’s website.';
    textSection.append(body, officialLink(doc.verifiedCopy || doc.url,'Read the original'));
    if (doc.englishSource) textSection.append(' · ',officialLink(doc.englishSource,'Read the published English edition'));
  }
  if (doc.printedOriginal) {
    const pages = printedPages(doc);
    if (inline) textSection.insertBefore(pages,body); else textSection.append(pages);
  }
  main.append(textSection);
  if ((inline || doc.sourceEmbed || doc.country === 'UN' || doc.publisherPDF || doc.indexedEnglish) && (doc.attribution || doc.licenseUrl)) {
    const credits=node('p','source-attribution',doc.attribution || '');
    if (doc.licenseUrl) credits.append(' ',officialLink(doc.licenseUrl,'Source terms'));
    main.append(credits);
  }
  side.setAttribute('aria-label','Document details');
  if (doc.url && doc.url !== doc.publisherPDF) side.append(officialLink(doc.url,doc.sourceLabel || 'Official source'));
  if (doc.publisherPDF) {
    const pdfLink = node('div','');
    pdfLink.append(officialLink(doc.publisherPDF,'Publisher PDF'));
    side.append(pdfLink);
  }
  if (doc.officialAnnex) side.append(officialLink(doc.officialAnnex,'Official form (PDF)'));
  if (doc.verifiedCopy) side.append(officialLink(doc.verifiedCopy,'Verified publisher copy'));
  if (doc.illustratedURL) {
    side.append(officialLink(doc.illustratedURL,'Illustrated ATO edition'));
    if (doc.figures?.length) {
      const details=node('details',''), list=node('ol','');
      details.append(node('summary','','Figures in this publication'));
      for (const [i,figure] of doc.figures.entries()) {
        const entry=node('li',''); entry.append(officialLink(figure.url,figure.caption || 'Figure '+(i+1))); list.append(entry);
      }
      details.append(list); side.append(details);
    }
  }
  const copy=action('Copy link',async()=>{
    try { await navigator.clipboard.writeText(location.href); copy.lastChild.textContent='Link copied'; }
    catch { const url=node('input');url.readOnly=true;url.value=location.href;url.setAttribute('aria-label','Document link');copy.replaceWith(url);url.select(); }
  },'plain-btn');
  copy.replaceChildren(icon('link','small'),node('span','','Copy link'));
  const cite=action('',()=>copyText(cite,citationText(doc),'Citation copied'),'plain-btn');
  cite.replaceChildren(icon('copy','small'),node('span','','Copy citation'));
  cite.title=citationText(doc);
  const tools=node('div','reader-actions');
  tools.append(copy,cite,saveButton(doc,'plain-btn'));
  side.append(tools);
  const dl=node('dl');
  const details=[['Publisher',doc.publisher],['Source language',languages[doc.language] || doc.language],
    ['Published',doc.published],['Revision published',doc.revisionPublished],['Dated',doc.dated],
    ['Rate month',doc.rateMonth],['Effective',doc.effective],['Applies from',doc.appliesFrom],['In force through',doc.validThrough],
    ['Text as of',doc.asOf],['First indexed',doc.firstSeen]];
  if (doc.pdfPageStart) details.splice(2,0,['PDF pages',doc.pdfPageStart === doc.pdfPageEnd
    ? String(doc.pdfPageStart) : doc.pdfPageStart + '–' + doc.pdfPageEnd]);
  for (const [key,val] of details) if(val) dl.append(node('dt','',key),node('dd','',/^\d{4}(?:-\d{2}){0,2}$/.test(val)?dateLabel(val):val));
  side.append(dl); layout.append(main,side); reader.append(head,layout);
  if (focusLanguage) head.querySelector('.language-switch [aria-current]')?.focus({preventScroll:true});
  else {
    window.scrollTo(0,0);
    if(shouldFocus) title.focus({preventScroll:true});
  }
  if (!inline) return;
  try {
    if (english) {
      const translation = await loadTranslation(doc);
      if (version!==drawId) return;
      title.lang = body.lang = 'en';
      title.textContent = translation.title;
      document.title = (doc.citation || translation.title) + ' · TP Radar';
      if (typeof translation.sourceNote === 'string' && translation.sourceNote.trim()) {
        textSection.insertBefore(node('p','translation-credit',translation.sourceNote),body);
      }
      body.textContent = translation.text;
    } else {
      const text=await loadOriginal(doc);
      if (version!==drawId) return;
      if(typeof text!=='string' || !text.trim()) throw new Error('Missing source text');
      body.lang=doc.language || 'en'; body.dir=['ar','he'].includes(doc.language) ? 'rtl' : 'auto';
      if (doc.rateMonth) body.classList.add('rate-text');
      body.textContent=text;
    }
  } catch {
    if (version!==drawId) return;
    const fallback = english ? action('Read the original',()=>navigate({lang:doc.readable ? '' : 'original'},{replace:true,focusLanguage:true}))
                             : officialLink(doc.url,'Read the original');
    body.replaceChildren(english ? 'The translation could not be loaded. ' : 'The source text could not be loaded. ',
                         action('Retry',()=>render()), ' or ',fallback);
  } finally {
    if (version===drawId) body.setAttribute('aria-busy','false');
  }
}

function render({focusResults=false,focusReader=false,focusLanguage=false,restoredScroll}={}) {
  if (!catalog) return;
  const openHelp = document.querySelector('.type-help[open]');
  if (openHelp) openHelp.open = false;
  if (localPDF) { URL.revokeObjectURL(localPDF); localPDF=''; }
  const version=++drawId;
  const indexView = subjects.size>0 && state.view==='subjects' && !state.doc;
  $('subject-index').hidden = !indexView;
  $('library').hidden = !!state.doc || indexView;
  $('reader').hidden = !state.doc;
  if (indexView) {
    $('index-link').setAttribute('aria-current','page');
    updateSavedLink();
    renderSubjectIndex(restoredScroll);
    return;
  }
  $('index-link').removeAttribute('aria-current');
  updateSavedLink();
  if (state.doc) renderReader(version,focusReader,focusLanguage);
  else renderList(version,focusResults,restoredScroll);
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const help = document.querySelector('.type-help[open]');
  if (help) {
    if (help.contains(document.activeElement)) help.firstElementChild.focus({preventScroll:true});
    help.open = false;
  }
});
document.addEventListener('pointerdown', event => {
  const help = document.querySelector('.type-help[open]');
  if (help && !help.contains(event.target)) help.open = false;
});
window.addEventListener('resize', () => {
  const help = document.querySelector('.type-help[open]');
  if (help) positionTypeHelp(help);
});

$('search-form').addEventListener('submit', event=>{
  event.preventDefault(); navigate({q:$('query').value.trim(),page:1});
});
$('query').addEventListener('input',()=>{
  clearTimeout(debounceTimer);
  debounceTimer=setTimeout(()=>{
    const q=$('query').value;
    if (q!==currentQuery) navigate({q,page:1},{replace:true});
  },290);
});
$('sort').addEventListener('change',()=>navigate({sort:$('sort').value,q:$('query').value.trim(),page:1}));
$('type').addEventListener('change',()=>navigate({type:$('type').value,q:$('query').value.trim(),page:1}));
$('series').addEventListener('change',()=>navigate({series:$('series').value,q:$('query').value.trim(),page:1}));
$('partner').addEventListener('change',()=>navigate({partner:$('partner').value,q:$('query').value.trim(),page:1}));
$('topic').addEventListener('change',()=>navigate({topic:$('topic').value,q:$('query').value.trim(),page:1}));
$('find-subject').addEventListener('input',()=>navigate({find:$('find-subject').value},{replace:true}));
$('reset').addEventListener('click',resetFilters);
$('saved-link')?.addEventListener('click',event=>{
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !catalog) return;
  event.preventDefault();
  navigate({view:'saved',doc:'',q:'',country:'',partner:'',type:'',series:'',topic:'',page:1},{focusResults:true});
});
updateSavedLink();
function updateFilterToggle() {
  const count = [state.country,state.partner,state.type,state.series,state.topic].filter(Boolean).length;
  const opened = $('filter-body').classList.contains('is-open');
  $('filter-toggle').firstChild.textContent = opened?'Hide filters ':count?'Show filters (' + count + ') ':'Show filters ';
}
$('filter-toggle').addEventListener('click',()=>{
  const opened=$('filter-body').classList.toggle('is-open');
  $('filter-toggle').setAttribute('aria-expanded',opened);
  updateFilterToggle();
});
window.addEventListener('popstate',event=>{
  clearTimeout(debounceTimer); state=readState(); render({restoredScroll:event.state?.scrollY || 0});
});

async function init() {
  try {
    catalog=await loadJSON(indexURL);
    records=catalog.documents;
    for (const subject of [...(catalog.subjects || [])].sort((a,b)=>collator.compare(a.label,b.label))) {
      subjects.set(subject.id,{...subject,aliases:subject.aliases || []});
    }
    for (const doc of records) {
      doc.subjects=[...new Set(doc.subjects || [])].filter(id=>subjects.has(id));
      const topicTerms=[];
      for (const id of doc.subjects) {
        const {label,aliases}=subjects.get(id);
        topicTerms.push(label,...aliases);
        subjectCounts.set(id,(subjectCounts.get(id) || 0)+1);
      }
      const aliases = doc.country === 'US' ? irsCitationAliases(doc.citation) : [];
      if (doc.treatyParties) aliases.push('bilateral tax treaty','double taxation agreement','DTA',
        ...doc.treatyParties, ...doc.treatyParties.map(countryName));
      if (doc.country === 'AE') aliases.push('UAE');
      if (doc.country === 'SA') aliases.push('KSA');
      if (doc.country === 'VN') aliases.push('Viet Nam');
      const memo = /^AM-(\d{4})-(\d{3})$/i.exec(doc.citation);
      if (memo) aliases.push('IRS GLAMs','AM ' + memo[1] + '-' + memo[2], 'GLAM ' + memo[1] + '-' + memo[2]);
      if (doc.type === 'Revenue ruling') aliases.push(doc.citation.replace('Rev. Rul.', 'Revenue Ruling'),doc.citation.replace('Rev. Rul.', 'Rev Rul'),doc.rulingStatus || '',doc.bulletinCitation || '',doc.rateMonth || '');
      if (doc.type === 'Revenue procedure') aliases.push(doc.citation.replace('Rev. Proc.', 'Revenue Procedure'),doc.procedureStatus || '',doc.bulletinCitation || '');
      if (doc.irsNotice) aliases.push('IRS ' + doc.citation, doc.noticeStatus || '', doc.bulletinCitation || '');
      if (doc.memoSeries) aliases.push('IRS Chief Counsel memoranda', doc.memoSeries, doc.memoStatus || '',
        doc.memoSeries + ' ' + doc.citation.split(' ').at(-1), ...(doc.memoHistory || []).map(entry=>entry.action + ' ' + entry.citation));
      if (doc.type === 'Announcement') aliases.push(doc.announcementStatus || '', doc.bulletinCitation || '', doc.reportPeriod || '');
      doc.lookup=[doc.title,doc.citation,doc.summary,doc.excerpt,doc.publisher,doc.type,countryName(doc.country),doc.englishSearchTitle || '',doc.englishGuideTitle || '',doc.englishReadingGuide || '',...(doc.indexTerms || []),...(doc.readingIndex || []).map(item=>item.topic),...(doc.topics || []),...topicTerms,...aliases].map(fold);
    }
    byId=new Map(records.map(r=>[r.id,r]));
    configureFilters(); render();
  } catch {
    catalog=null; $('list').setAttribute('aria-busy','false');
    $('list').replaceChildren(emptyState('Library unavailable','The document index could not be loaded.','Try again',init));
  }
}
async function hexDigest(bytes) {
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
}
init();
