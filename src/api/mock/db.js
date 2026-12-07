import { buildSeed } from "./seed.js";

// The mock database. It is kept in this browser's localStorage, so registered accounts, posted
// requirements, applications and so on survive a reload. To reset it to the seed data, run
//   localStorage.removeItem("cinitimes_mock_db")
// in the browser console and reload, or clear the site's data.
const KEY = "cinitimes_mock_db";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.users) && saved.counters) return saved;
    }
  } catch {
    /* unreadable or blocked storage: start from the seed */
  }
  return buildSeed();
}

export const db = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage full or blocked: the mock keeps working in memory for this visit */
  }
}

export const nextId = (key) => db.counters[key]++;

export const findUser = (id) => db.users.find((u) => u.id === id);
