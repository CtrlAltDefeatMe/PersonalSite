const stop = new Set("a an and about after all any are at be can could did do does for from give had has have help how i in is it its keypiece know let may me my of on or our please see should tell than that the their there this to up use was what when where which who will with would you your".split(" "));
const aliases = { app: "product", applications: "product", cbc: "cbcr", countries: "country", entities: "entity", financial: "financials", llc: "entity", organisational: "organization", org: "organization", organizational: "organization", saving: "storage", store: "storage", stored: "storage", sharing: "share", taxes: "tax", tp: "transferpricing", wht: "withholding" };

function terms(text) {
  return text.normalize("NFKD").toLowerCase().replace(/transfer pricing/g, "transferpricing")
    .match(/[a-z0-9]+/g)?.map(word => aliases[word] ?? word).filter(word => !stop.has(word)) ?? [];
}

export function findAnswer(question, knowledge) {
  const query = [...new Set(terms(question))];
  if (query.length === 0) {
    return /\bkeypiece\b/i.test(question) ? knowledge.slice(0, 1) : [];
  }
  const weight = word => word === "pdf" || word === "export" ? 3 : 1;
  const scored = knowledge.map(record => {
    const title = new Set(terms(record.question));
    const keywords = new Set(terms(record.keywords));
    const matched = query.filter(word => title.has(word) || keywords.has(word));
    const score = matched.reduce((sum, word) => sum + weight(word) * (title.has(word) ? 3 : 1), 0);
    return { record, matches: matched.length, score };
  }).filter(row => row.matches / query.length >= .45 && (row.score >= 3 || row.matches >= 2));
  scored.sort((a, b) => b.score - a.score || b.matches - a.matches);
  if (scored[0] && scored[1]?.score === scored[0].score && scored[0].matches < 2) return [];
  return scored.slice(0, 1).map(row => row.record);
}
