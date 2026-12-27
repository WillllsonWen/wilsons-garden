/**
 * Strictly decoupled JSON data loader for Wilson's Garden (Public Release).
 * Loads only files needed for currently open spaces and the public Plan B overview.
 */

const DATA_FILES = {
  site: './data/site.json',
  estate: './data/estate.json',
  cafe: './data/cafe.json',
  overview: './data/overview.json'
};

export async function loadPortfolioData() {
  const entries = Object.entries(DATA_FILES);
  const results = await Promise.all(
    entries.map(async ([key, url]) => {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`Failed to load ${url} (HTTP ${res.status})`);
      }
      return [key, await res.json()];
    })
  );

  return Object.fromEntries(results);
}
