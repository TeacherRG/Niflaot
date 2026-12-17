/** The translation of a glossary entry as the cards show it: «маим — вода» whole, a long explanation after « — » cut. */
export function shortGloss(g: string) {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if ('«„“'.includes(c) && !(c === '“' && depth)) depth++;
    else if ('»”'.includes(c) || (c === '“' && depth)) depth = Math.max(0, depth - 1);
    else if (!depth && g.startsWith(' — ', i)) {
      parts.push(g.slice(from, i));
      from = i + 3;
    }
  }
  parts.push(g.slice(from));
  const q = (x: string) => /^[«„“"].*[»”“"]$/.test(x.trim());
  if (parts.length > 1 && q(parts[0]) && q(parts[1])) return parts[1];
  // «маим — вода», «Давид — царь»: a reading or a name with a short meaning — both; a long explanation after it — cut
  if (parts.length === 2 && !q(parts[0]) && parts[1].trim().split(/\s+/).length <= 3) return g;
  return parts[0];
}
