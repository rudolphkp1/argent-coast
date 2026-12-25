/* Install button, backup and restore, offline support. */
{
const $ = i => document.getElementById(i), dlg = $('bd'), say = t => { $('b-say').textContent = t; };
let ask = null, next = null, before = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false; });
addEventListener('appinstalled', () => { ask = null; $('install').hidden = true; });
$('install').onclick = async () => { if (!ask) return; const p = ask; ask = null; $('install').hidden = true; await p.prompt(); };
const reset = () => { next = null; $('b-file').value = ''; $('b-ok').hidden = true; $('b-undo').hidden = !before; };
$('backup').onclick = () => { reset(); say(''); dlg.showModal(); };
dlg.querySelector('[data-close]').onclick = () => dlg.close();
$('b-save').onclick = () => {
  const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'), a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([STORE.exportText()], { type: 'application/json' })); a.download = 'argent-coast-backup-' + day + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  say('Backup saved to your downloads.');
};
const put = (all, words) => { try { before = STORE.replace(all); reset(); say(words); } catch { say('This device has no room to save that.'); } };
$('b-file').onchange = async e => {
  const f = e.target.files[0]; next = null; $('b-ok').hidden = true; if (!f) return;
  try { next = STORE.parse(await f.text()); } catch (x) { return say(x.message); }
  const n = c => Object.keys(next[c]).length, words = n('factions') + ' factions, ' + n('cards') + ' actions and ' + n('combatants') + ' combatants';
  if (STORE.empty()) return put(next, 'Loaded ' + words + '.');
  say('This file has ' + words + '. Loading it replaces everything on this device.'); $('b-ok').hidden = false;
};
$('b-ok').onclick = () => next && put(next, 'Backup loaded.');
$('b-undo').onclick = () => { const b = before; if (b) { put(b, 'Your earlier board is back.'); } };
if (STORE.empty()) { reset(); say('New here? Choose your backup file to bring in your campaign, or cancel to start with an empty board.'); dlg.showModal(); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
