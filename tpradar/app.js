'use strict';

const countries = {AU:'Australia', CA:'Canada', FR:'France', DE:'Germany', NZ:'New Zealand', GB:'United Kingdom', US:'United States'};
const groups = {Statute:'Statutes', Regulation:'Regulations', Notice:'Notices', Guidance:'Guidance'};
const languages = {de:'German', en:'English', fr:'French'};
const perPage = 12;
const indexURL = new URL('./data/index.json', document.baseURI);
const $ = id => document.getElementById(id);
const dateFormat = new Intl.DateTimeFormat('en', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
const collator = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
const shards = new Map();
let catalog, records, byId, drawId = 0, debounceTimer, currentQuery = '';
let state = readState();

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
  const date = new Date(value + 'T00:00:00Z');
  return Number.isNaN(date.valueOf()) ? value : dateFormat.format(date);
}

function fold(value) {
  return (value || '').normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase()
    .replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/[’‘]/g, "'")
    .replace(/[‐‑‒–—]/g, '-').replace(/\s+/g, ' ').trim();
}

function terms(query) {
  return [...query.matchAll(/"([^"]+)"|([^\s"]+)/g)]
    .map(match => fold(match[1] || match[2])).filter(Boolean);
}

function highlight(element, text, needles) {
  if (!needles.length || !text) { element.textContent = text; return; }
  // Map folded character positions back to the displayed spelling, including accents.
  const offsets = [];
  let folded = '', pos = 0;
  for (const ch of text) {
    const value = /\s/.test(ch) ? (folded.endsWith(' ') ? '' : ' ') : fold(ch);
    folded += value;
    for (let n = 0; n < value.length; n++) offsets.push(pos);
    pos += ch.length;
  }
  offsets.push(text.length);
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
  return {q:(params.get('q') || '').slice(0,350), country:Object.hasOwn(countries, params.get('country')) ? params.get('country') : '',
    type:Object.hasOwn(groups, params.get('type')) ? params.get('type') : '', sort:['title','country'].includes(sort) ? sort : 'recent',
    page:Math.max(1, parseInt(params.get('page'),10) || 1), doc:params.get('doc') || ''};
}

function urlFor(next) {
  const url = new URL(location.href);
  for (const name of ['q','country','type','sort','page','doc']) {
    const value = next[name];
    if (!value || (name === 'sort' && value === 'recent') || (name === 'page' && value === 1)) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  url.hash = '';
  return url;
}

function navigate(change, {replace = false, focusResults = false} = {}) {
  clearTimeout(debounceTimer);
  const next = {...state, ...change};
  const url = urlFor(next);
  if (url.href !== location.href) {
    if (!replace) history.replaceState({...history.state, scrollY:window.scrollY}, '', location.href);
    history[replace ? 'replaceState' : 'pushState']({fromLibrary:!state.doc && !!next.doc}, '', url);
  }
  state = next;
  render({focusResults, focusReader:!!next.doc});
}

function linkTo(label, next, className) {
  const a = node('a', className, label);
  a.href = urlFor(next);
  a.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!next.doc && state.doc && history.state?.fromLibrary) history.back();
    else navigate(next);
  });
  return a;
}

async function loadJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Unable to load library data');
  return response.json();
}

function loadCountry(country) {
  if (!shards.has(country)) {
    const asset = new URL(catalog.texts[country], indexURL);
    const request = loadJSON(asset).then(texts => {
      const folded = new Map();
      return {texts, folded};
    }).catch(error => { shards.delete(country); throw error; });
    shards.set(country, request);
  }
  return shards.get(country);
}

function searchable(record, shard) {
  if (!shard.folded.has(record.id)) shard.folded.set(record.id, fold(shard.texts[record.id]));
  return shard.folded.get(record.id);
}

function pageSort(a, b) {
  const alpha = () => collator.compare(a.title, b.title) || collator.compare(a.citation,b.citation) || collator.compare(a.id, b.id);
  if (state.sort === 'title') return alpha();
  if (state.sort === 'country') return collator.compare(countries[a.country], countries[b.country]) || alpha();
  const observed = (b.firstSeen || '').localeCompare(a.firstSeen || '');
  const published = (b.revisionPublished || b.published || b.dated || '').localeCompare(a.revisionPublished || a.published || a.dated || '');
  return observed || published || alpha();
}

function badges(record) {
  const row = node('div', 'doc-meta');
  const country = node('span','country-tag',countries[record.country] || record.country);
  const type = node('span','type-label');
  type.append(icon('doc'),record.type || record.group);
  row.append(country,type);
  return row;
}

function configureFilters() {
  const countryRows = [{code:'',name:'All jurisdictions'}, ...Object.entries(countries).map(([code,name])=>({code,name}))];
  for (const {code, name} of countryRows) {
    const label = node('label','country');
    const input = node('input');
    input.type = 'radio'; input.name = 'country'; input.value = code;
    input.addEventListener('change', () => navigate({country:code, q:$('query').value.trim(), page:1}));
    const count = code ? records.filter(doc=>doc.country===code).length : records.length;
    const countLabel = node('span','count',String(count));
    countLabel.setAttribute('aria-hidden','true');
    const badge = code ? node('span','code',code) : icon('globe');
    badge.setAttribute('aria-hidden','true');
    label.append(input,badge,node('span','',name),countLabel);
    $('countries').append(label);
  }
  for (const [key, name] of Object.entries(groups)) $('type').add(new Option(name,key));
}

function resultSnippet(record, needles, shard) {
  const summary = record.summary || record.excerpt || '';
  if (!needles.length) return summary.slice(0,420);
  const sources = [summary];
  if (shard && record.readable && shard.texts[record.id]) sources.push(shard.texts[record.id]);
  for (const source of sources) {
    // Limit mapping work to individual paragraphs and prefer an excerpt with a term in context.
    for (const line of source.split('\n')) {
      const normal = fold(line);
      const positions = needles.map(t=>normal.indexOf(t)).filter(i=>i>=0);
      if (!positions.length) continue;
      const index = Math.min(...positions);
      const raw = line.replace(/\s+/g,' ').trim();
      const start = Math.max(0,index-58), end = Math.min(raw.length,Math.max(260,index-start+150)+start);
      return (start ? '…' : '') + raw.slice(start,end).trim() + (end < raw.length ? '…' : '');
    }
  }
  return summary.slice(0,400);
}

function resultCard(record, needles, shard) {
  const item = node('article','result-item');
  const meta = badges(record); meta.className = 'result-meta';
  const published = record.revisionPublished || record.published;
  if (published) {
    const time = node('time','', dateLabel(published)); time.dateTime = published;
    time.title = record.revisionPublished ? 'Revision published' : 'Published';
    meta.append(time);
  }
  const heading = node('h3');
  const link = linkTo('',{...state,doc:record.id},'result-link');
  highlight(link,record.title || record.citation,needles);
  heading.append(link); item.append(meta,heading);
  if (record.citation && record.citation!==record.title) {
    const cite=node('p','citation'); highlight(cite,record.citation,needles); item.append(cite);
  }
  const snippet = resultSnippet(record,needles,shard);
  if (snippet) {
    const excerpt = node('p','excerpt'); highlight(excerpt,snippet,needles); item.append(excerpt);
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

function resetFilters() {
  navigate({q:'',country:'',type:'',page:1,doc:''});
}

async function renderList(version, focusResults, restoredScroll) {
  $('library').hidden = false; $('reader').hidden = true;
  document.title = 'TP Radar · Transfer pricing library';
  if ($('query').value !== state.q) $('query').value = state.q;
  currentQuery = state.q;
  $('type').value = state.type; $('sort').value = state.sort;
  for (const input of $('countries').querySelectorAll('input')) input.checked = state.country === input.value;
  $('reset').hidden = !(state.q || state.country || state.type);
  $('filter-toggle').firstChild.textContent = $('filter-body').classList.contains('is-open') ? 'Hide filters ' :
    state.country || state.type ? 'Show filters (' + [state.country,state.type].filter(Boolean).length + ') ' : 'Show filters ';
  const needles = terms(state.q), loaded = new Map(), failed = [];
  const candidates = records.filter(r=>(!state.country || state.country === r.country) && (!state.type || state.type === r.group));
  $('list').setAttribute('aria-busy','true');
  $('search-message').replaceChildren();
  if (needles.length) {
    $('search-message').textContent = 'Searching source texts…';
    await Promise.all([...new Set(candidates.map(r=>r.country))].map(async c => {
      try { loaded.set(c,await loadCountry(c)); } catch { failed.push(c); }
    }));
  }
  if (version !== drawId) return;
  $('search-message').replaceChildren();
  if (failed.length) {
    $('search-message').append('Some source texts could not be searched. ',action('Retry',()=>render()));
  }
  const hits = candidates.filter(r=>{
    if (!needles.length) return true;
    const shard=loaded.get(r.country);
    const haystack = shard ? searchable(r,shard) : '';
    return needles.every(t => r.lookup.some(field=>field.includes(t)) || ((r.readable || !t.includes(' ')) && haystack.includes(t)));
  }).sort(pageSort);
  const pages = Math.max(1, Math.ceil(hits.length/perPage));
  if (state.page > pages) {
    state.page = pages; history.replaceState(history.state,'',urlFor(state));
  }
  $('results-title').firstChild.nodeValue = (state.q ? 'Search results' : state.country ? countries[state.country] + ' documents' : state.type ? groups[state.type] : 'All documents') + ' ';
  $('total').textContent = hits.length; $('total').hidden = false;
  $('result-announcement').textContent = hits.length + (hits.length===1 ? ' document' : ' documents') + (state.q ? ' found for ' + state.q : ' available');
  const from=(state.page-1)*perPage;
  if (hits.length) $('list').replaceChildren(...hits.slice(from,from+perPage).map(r=>resultCard(r,needles,loaded.get(r.country))));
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

async function renderReader(version, shouldFocus) {
  $('library').hidden = true; $('reader').hidden = false;
  const reader = $('reader'), doc=byId.get(state.doc);
  const back = linkTo('',{...state,doc:''},'back-link');
  back.append(icon('arrowback','small'),'Back to documents');
  reader.replaceChildren(back);
  if (!doc) {
    document.title='Document unavailable · TP Radar';
    reader.append(emptyState('Document unavailable','This record could not be found in the current library.','View documents',()=>navigate({doc:''})));
    window.scrollTo(0,0); return;
  }
  document.title=(doc.citation || doc.title)+' · TP Radar';
  const head=node('header','reader-head'), title=node('h1','',doc.title || doc.citation);
  title.id='reader-title'; title.tabIndex=-1;
  head.append(badges(doc),title);
  if (doc.citation && doc.citation!==doc.title) head.append(node('p','reader-citation',doc.citation));
  const layout=node('div','reader-layout'), main=node('div','reader-body'), side=node('aside','reader-tools');
  if (doc.summary) {
    const summary=node('section','reader-summary');
    summary.append(node('h2','','English summary'),node('p','',doc.summary)); main.append(summary);
  }
  const textSection=node('section'), body=node('div','official-body',doc.readable?'Loading source text…':'Read the complete text on the publisher’s website.');
  textSection.append(node('h2','','Source text'),body); main.append(textSection);
  if (!doc.readable) textSection.append(officialLink(doc.url,'Read the original'));
  if (doc.readable && (doc.attribution || doc.licenseUrl)) {
    const credits=node('p','source-attribution',doc.attribution || '');
    if (doc.licenseUrl) credits.append(' ',officialLink(doc.licenseUrl,'Source terms'));
    main.append(credits);
  }
  side.setAttribute('aria-label','Document details');
  side.append(officialLink(doc.url,'Official source'));
  const copy=action('Copy link',async()=>{
    try { await navigator.clipboard.writeText(location.href); copy.lastChild.textContent='Link copied'; }
    catch { const url=node('input');url.readOnly=true;url.value=location.href;url.setAttribute('aria-label','Document link');copy.replaceWith(url);url.select(); }
  },'plain-btn');
  copy.replaceChildren(icon('link','small'),node('span','','Copy link')); side.append(copy);
  const dl=node('dl');
  const details=[['Publisher',doc.publisher],['Language',languages[doc.language] || doc.language],
    ['Published',doc.published],['Revision published',doc.revisionPublished],['Dated',doc.dated],
    ['Effective',doc.effective],['Text as of',doc.asOf],['First indexed',doc.firstSeen]];
  for (const [key,val] of details) if(val) dl.append(node('dt','',key),node('dd','',/^\d{4}-\d{2}-\d{2}$/.test(val)?dateLabel(val):val));
  side.append(dl); layout.append(main,side); reader.append(head,layout);
  window.scrollTo(0,0); if(shouldFocus) title.focus({preventScroll:true});
  if (doc.readable) {
    try {
      const shard=await loadCountry(doc.country);
      if (version!==drawId) return;
      const text=shard.texts[doc.id];
      if(typeof text!=='string' || !text.trim()) throw new Error('Missing source text');
      body.lang=doc.language || 'en'; body.textContent=text;
    } catch {
      if (version!==drawId) return;
      body.replaceChildren('The source text could not be loaded. ',action('Retry',()=>render()),' or ',officialLink(doc.url,'Read the original'));
    }
  }
}

function render({focusResults=false,focusReader=false,restoredScroll}={}) {
  if (!catalog) return;
  const version=++drawId;
  if (state.doc) renderReader(version,focusReader);
  else renderList(version,focusResults,restoredScroll);
}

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
$('reset').addEventListener('click',resetFilters);
$('filter-toggle').addEventListener('click',()=>{
  const opened=$('filter-body').classList.toggle('is-open');
  $('filter-toggle').setAttribute('aria-expanded',opened);
  $('filter-toggle').firstChild.textContent=opened?'Hide filters ':'Show filters ';
});
window.addEventListener('popstate',event=>{
  clearTimeout(debounceTimer); state=readState(); render({restoredScroll:event.state?.scrollY || 0});
});

async function init() {
  try {
    catalog=await loadJSON(indexURL);
    records=catalog.documents;
    for (const doc of records) doc.lookup=[doc.title,doc.citation,doc.summary,doc.excerpt,doc.publisher,doc.type,countries[doc.country],...(doc.topics || [])].map(fold);
    byId=new Map(records.map(r=>[r.id,r]));
    configureFilters(); render();
  } catch {
    catalog=null; $('list').setAttribute('aria-busy','false');
    $('list').replaceChildren(emptyState('Library unavailable','The document index could not be loaded.','Try again',init));
  }
}
init();
