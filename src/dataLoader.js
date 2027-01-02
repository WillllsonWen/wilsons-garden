/**
 * Strictly decoupled resilient JSON data loader for Wilson's Garden (Public Release).
 * Loads only files needed for the Garden exterior, Language Café, Daily Post, and 4-space overview.
 * Moot Court interior files are intentionally excluded from the public bundle.
 */

const CORE_FILES = {
  site: './data/site.json',
  estate: './data/estate.json',
  overview: './data/overview.json',
  topicAnchors: './data/topicAnchors.json'
};

export const ROOM_DATA_FILES = {
  cafe: './data/cafe.json',
  dailyPost: './data/dailyPost.json'
};

async function fetchJson(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to load ${url} (HTTP ${res.status})`);
  }
  return res.json();
}

export async function loadPortfolioData() {
  const coreEntries = Object.entries(CORE_FILES);
  const coreResults = await Promise.all(
    coreEntries.map(async ([key, url]) => [key, await fetchJson(url)])
  );
  const data = Object.fromEntries(coreResults);
  const loadErrors = {};

  const roomEntries = Object.entries(ROOM_DATA_FILES);
  const settled = await Promise.allSettled(
    roomEntries.map(async ([key, url]) => [key, await fetchJson(url)])
  );

  settled.forEach((outcome, idx) => {
    const [key] = roomEntries[idx];
    if (outcome.status === 'fulfilled') {
      data[key] = outcome.value[1];
    } else {
      data[key] = null;
      loadErrors[key] = outcome.reason?.message || `Failed to load ${key}`;
    }
  });

  data.loadErrors = loadErrors;
  return data;
}

export async function reloadRoomData(key) {
  const url = ROOM_DATA_FILES[key];
  if (!url) {
    throw new Error(`Unknown room data key: ${key}`);
  }
  return fetchJson(url);
}
