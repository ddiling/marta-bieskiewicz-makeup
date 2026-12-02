/**
 * Pages CMS `reference` fields store the referenced entry's repo path,
 * e.g. `src/content/categories/pl/makeup.md`. The slug (`makeup`) is the same
 * in PL/DE/EN because the filename is shared, so we reduce a path to its slug.
 */
export const refSlug = (value: string): string =>
  value.split('/').pop()!.replace(/\.[^.]+$/, '')
