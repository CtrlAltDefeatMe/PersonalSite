'use strict';

function normalize(value) {
  return value.toLocaleLowerCase('en').replace(/[’‘]/g,"'").replace(/[‐‑‒–—]/g,'-').replace(/\s+/g,' ').trim();
}
function queryTerms(query) {
  return [...query.matchAll(/"([^"]+)"|([^\s"]+)/g)].map(m=>normalize(m[1] || m[2])).filter(Boolean);
}

function bindFilters(container, entries, selectEntry, updateStatus) {
  const fields = [...container.querySelectorAll('[name]')];
  function sync() {
    const data = Object.fromEntries(fields.map(field=>[field.name,field.value]));
    let count = 0;
    for (const entry of entries) {
      entry.hidden = !selectEntry(entry, data);
      if (!entry.hidden) count++;
    }
    updateStatus(count);
  }
  function restore() {
    const state = new URL(location.href).searchParams;
    for (const field of fields) field.value = state.get(field.name) || '';
    sync();
  }
  for (const field of fields) {
    field.addEventListener(field.tagName === 'SELECT' ? 'change' : 'input', () => {
      const url = new URL(location.href);
      for (const f of fields) {
        if (f.value) url.searchParams.set(f.name,f.value);
        else url.searchParams.delete(f.name);
      }
      history.replaceState(null,'',url);
      sync();
    });
  }
  container.hidden = false;
  restore();
  window.addEventListener('popstate',restore);
}

const partners = document.querySelector('#treaty-partners');
if (partners) {
  bindFilters(partners,document.querySelectorAll('[data-parties]'),(entry, {country, partner})=>{
    const parties = entry.dataset.parties.split(' ');
    return (!country || parties.includes(country)) && (!partner || parties.includes(partner)) &&
      (!country || !partner || country !== partner);
  },count=>{
    document.querySelector('#treaty-count').textContent = count + (count === 1 ? ' treaty' : ' treaties');
    document.querySelector('#no-treaties').hidden = !!count;
  });
}

const filters = document.querySelector('#article-filters');
if (filters) {
  const links = [...document.querySelectorAll('#article-links li')];
  const texts = new Map(links.map(entry=>{
    const anchor = entry.querySelector('a').hash.slice(1);
    return [entry,normalize(document.getElementById(anchor).textContent)];
  }));
  bindFilters(filters,links,(entry,{q,topic})=> (!topic || entry.dataset.subjects.split(' ').includes(topic)) &&
    queryTerms(q).every(term=>texts.get(entry).includes(term)), count=>{
    document.querySelector('#article-count').textContent = count + (count === 1 ? ' article' : ' articles');
  });
}
