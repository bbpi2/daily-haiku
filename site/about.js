// Lists the poems whose English is by a named translator, and wears the season's colours.
import { modernKana } from './kana.js';
import { hemisphereOf, seasonOn } from './pick.js';
import { THEMES } from './scene.js';
import { homeHemisphere, startsDark } from './settings.js';

const dark = startsDark(), c = THEMES[seasonOn(new Date(), homeHemisphere(hemisphereOf)).season][dark ? 'dark' : 'light'];
document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
document.body.style.setProperty('--wall', c.wall);
document.body.style.setProperty('--ink', c.ink);

const add = (parent, tag, text, props = {}) => { const el = Object.assign(document.createElement(tag), props); el.textContent = text; parent.append(el); return el; };
const haiku = await (await fetch('haiku.json')).json(), box = document.getElementById('credits');
for (const [key, name] of [['chamberlain-1911', 'Translated by Basil Hall Chamberlain'], ['porter-1911', 'Translated by William N. Porter'], ['hearn-1900', 'Translated by Lafcadio Hearn']]) {
  add(box, 'h2', name);
  const list = add(box, 'ul', '');
  for (const h of haiku.filter((x) => x.translation === key)) {
    const item = add(list, 'li', '');
    add(item, 'span', modernKana(h.text), { lang: 'ja' });
    add(item, 'span', h.english, { className: 'verse' });
    item.append(` (${h.author_romaji})`);
  }
}

// Goes back to the day that was being read. Opened any other way, the arrow is a plain link to today.
document.querySelector('.arrow').addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || history.length < 2 || document.referrer !== new URL('./', location.href).href) return;
  e.preventDefault(); history.back();
});
