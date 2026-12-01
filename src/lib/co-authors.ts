// The site owner's name as it appears in publication author lists.
export const OWNER = 'K. Ye';

/** Co-authors from a "K. Ye, F. Yan, and S. Gerasimou" style author list, without the site owner. */
export function coAuthors(authors: string, owner = OWNER): string[] {
  const names = authors.split(/,\s*(?:and\s+)?|\s+and\s+/).map(name => name.trim()).filter(Boolean);
  if (!names.includes(owner)) throw new Error(`Author list does not include ${owner}: ${authors}`);
  return names.filter(name => name !== owner);
}

/** "A", "A and B", "A, B and C" (British style, no serial comma). */
export function joinNames(names: string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
