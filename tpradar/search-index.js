'use strict';

const searchIndex = (() => {
  function fold(value) {
    // Ignore Latin accents while preserving distinctions such as Japanese カ/ガ.
    return (value || '').normalize('NFKD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC').toLowerCase()
      .replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/[’‘]/g, "'")
      .replace(/[‐‑‒–—]/g, '-').replace(/\s+/g, ' ').trim();
  }

  function build(originals, translations) {
    const documents = Object.keys(originals).sort();
    const postings = new Map();
    const add = (fields, slot) => {
      const words = new Set(fields.flatMap(field => fold(field).split(' ')));
      words.delete('');
      for (const word of words) {
        if (!postings.has(word)) postings.set(word, []);
        postings.get(word).push(slot);
      }
    };
    documents.forEach((id, i) => {
      add([originals[id]], 2 * i);
      const translation = translations[id];
      if (translation) add([translation.title, translation.text], 2 * i + 1);
    });
    return {documents, postings: Object.fromEntries(postings)};
  }

  function lookup(index, needles) {
    const fragments = new Map(needles.flatMap(needle => needle.split(' ')).map(word => [word, new Set()]));
    for (const [word, slots] of Object.entries(index.postings)) {
      for (const [fragment, matches] of fragments) {
        if (word.includes(fragment)) for (const slot of slots) matches.add(slot);
      }
    }
    return needles.map(needle => {
      const matches = needle.split(' ').map(word => fragments.get(word)).sort((a, b) => a.size - b.size);
      return new Set([...matches[0]].filter(slot => matches.every(set => set.has(slot))));
    });
  }

  return {fold, build, lookup};
})();

if (typeof module !== 'undefined') {
  module.exports = searchIndex;
  if (require.main === module) {
    const {originals, translations} = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));
    process.stdout.write(JSON.stringify(searchIndex.build(originals, translations)));
  }
}
