/* Saves the board on this device, in place of an online database.
   It has the few calls that index.html and combat.js use: doc().set, doc().delete, collection().onSnapshot. */
{
const KEY = 'argent-coast-v1', COLS = ['factions', 'cards', 'combatants', 'combat'], subs = {};
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const read = () => { const raw = localStorage.getItem(KEY), all = raw ? JSON.parse(raw) : {}; for (const c of COLS) if (!isObj(all[c])) all[c] = {}; return all; };
const write = all => localStorage.setItem(KEY, JSON.stringify(all));
const emit = c => { const rows = Object.entries(read()[c]).map(([id, d]) => ({ id, data: () => d })); for (const f of subs[c] || []) f({ docs: rows, metadata: { fromCache: false } }); };
const change = (path, fn) => { const [c, id] = path.split('/'), all = read(); fn(all[c], id); write(all); emit(c); };
const db = {
  doc: p => ({ set: async d => change(p, (o, id) => { o[id] = d; }), delete: async () => change(p, (o, id) => { delete o[id]; }) }),
  collection: c => ({ onSnapshot(ok, fail) { (subs[c] ||= []).push(ok); queueMicrotask(() => { try { emit(c); } catch (e) { fail?.(e); } }); } }),
};
window.claude = { use: async name => name === 'db' ? db : null };
addEventListener('storage', e => { if (e.key === KEY) COLS.forEach(emit); }); // the board is open in another window

window.STORE = {
  empty: () => COLS.every(c => !Object.keys(read()[c]).length),
  exportText: () => JSON.stringify({ app: 'argent-coast', version: 1, savedAt: new Date().toISOString(), data: read() }, null, 1),
  parse(text) {
    let f; try { f = JSON.parse(text); } catch { throw new Error('That file is not a backup of this board.'); }
    if (f?.app !== 'argent-coast' || !isObj(f.data)) throw new Error('That file is not a backup of this board.');
    const out = {}; for (const c of COLS) { out[c] = {}; for (const [id, d] of Object.entries(isObj(f.data[c]) ? f.data[c] : {})) if (isObj(d) && !id.includes('/')) out[c][id] = d; }
    return out;
  },
  replace(all) { const old = read(); write(all); COLS.forEach(emit); return old; },
};
navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear the board when space runs low
}
