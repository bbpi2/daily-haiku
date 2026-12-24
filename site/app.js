import { haikuFor, hemisphereOf, lastShown } from './pick.js';
import { modernKana } from './kana.js';
import { Backdrop, THEMES } from './scene.js';
import { homeHemisphere, remember, startsDark } from './settings.js';

const SEASONS = {
  winter: { en: 'Winter', ja: '冬', icon: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.7 4.6L12 6.8l2.3-2.2M9.7 19.4l2.3-2.2 2.3 2.2M4.6 11l3-.9-.7-3.1M19.4 13l-3 .9.7 3.1M4.6 13l3 .9-.7 3.1M19.4 11l-3-.9.7-3.1' },
  spring: { en: 'Spring', ja: '春', icon: 'M12 10.3C9.2 8 9.6 4.6 11 3.4l1 1.2 1-1.2c1.4 1.2 1.8 4.6-1 6.9M13.6 11.5c1.3-3.4 4.7-4.1 6.2-3.1l-.8 1.3 1.4.6c-.7 1.7-3.8 3.1-6.8 1.2M13 13.4c3.6.2 5.3 3.2 4.8 4.9l-1.5-.3-.1 1.5c-1.8-.1-4.1-2.7-3.2-6.1M11 13.4c.9 3.4-1.4 6-3.2 6.1l-.1-1.5-1.5.3c-.5-1.7 1.2-4.7 4.8-4.9M10.4 11.5c-3 1.9-6.1.5-6.8-1.2l1.4-.6-.8-1.3c1.5-1 4.9-.3 6.2 3.1' },
  summer: { en: 'Summer', ja: '夏', icon: 'M4 4c3 .6 5.5 2 7 4.5M11 8.5c4-1.7 7.5-1 10 1.5-4 .9-7.5.7-10-1.5M11 8.5c3.7 1.6 5.7 5 5.6 9.5-3.6-2-5.6-5.2-5.6-9.5M11 8.5c.6 4.3-1.2 8.3-4.7 11.5-.7-4.7.9-8.8 4.7-11.5' },
  autumn: { en: 'Autumn', ja: '秋', icon: 'M12 21v-5.5M12 15.5l-4.6 1.3.7-2.3L3 11.8l1.8-.9L4 7.5l3.2.8.9-1.5 1.800 2.500L12 3l2.100 6.300 1.800-2.500.9 1.500 3.200-.8-.8 3.400 1.800.9-5.100 2.700.7 2.300z' },
};
const HEMISPHERES = { north: { en: 'North', ja: '北半球' }, south: { en: 'South', ja: '南半球' } };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SUN = 'M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41';
const MOON = 'M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7z';
const TRANSLATORS = { 'chamberlain-1911': 'Basil Hall Chamberlain', 'porter-1911': 'William N. Porter', 'hearn-1900': 'Lafcadio Hearn' };
const FADE = 550;

const $ = (id) => document.getElementById(id);
const page = $('page');
const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// 令和8年12月23日: the browser knows the era, so a future era needs no change here.
function japaneseDate(d) {
  const parts = new Intl.DateTimeFormat('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric' }).formatToParts(d);
  const get = (t) => parts.find((x) => x.type === t)?.value ?? '', year = get('year');
  return `${get('era')}${year === '1' ? '元' : year}年${d.getMonth() + 1}月${d.getDate()}日`;
}

// '[kanji|reading]' marks furigana; everything else is plain text.
function furigana(text) {
  return modernKana(text).split(/(\[[^\]]+\])/).filter(Boolean).map((part) => {
    const m = part.match(/^\[(.+)\|(.+)\]$/);
    if (!m) return document.createTextNode(part);
    const ruby = document.createElement('ruby'), rt = document.createElement('rt');
    rt.textContent = m[2]; ruby.append(m[1], rt);
    return ruby;
  });
}
function span(nodes, className) { const s = document.createElement('span'); if (className) s.className = className; s.append(...nodes); return s; }

// The poem's lines, with the season word in the season's colour wherever it sits in a single line.
function lines(poem) {
  let found = false;
  return poem.furigana.map((line) => {
    const at = found ? -1 : line.indexOf(poem.kigo_furigana);
    if (at < 0) return span(furigana(line));
    found = true;
    const end = at + poem.kigo_furigana.length;
    return span([...furigana(line.slice(0, at)), span(furigana(poem.kigo_furigana), 'season-word'), ...furigana(line.slice(end))]);
  });
}

// The day being read is kept in this history entry, so coming back from About returns to it. A new visit starts at today.
function dayLeft(today) {
  const day = midnight(new Date(history.state?.day ?? today));
  return day < today ? day : today;
}

const state = { today: midnight(new Date()), date: dayLeft(midnight(new Date())), hemisphere: homeHemisphere(hemisphereOf), dark: startsDark() };
let haiku, backdrop, timer, current = {};

function draw() {
  const { season, poem } = haikuFor(haiku, state.date, state.hemisphere), s = SEASONS[season], half = HEMISPHERES[state.hemisphere];
  const other = HEMISPHERES[state.hemisphere === 'north' ? 'south' : 'north'], c = THEMES[season][state.dark ? 'dark' : 'light'];
  for (const [k, v] of Object.entries({ wall: c.wall, ink: c.ink, soft: c.soft, accent: c.accent, sky: c.sky ?? 'none', moon: c.moon ?? 'transparent', far: c.far ?? 0, near: c.near ?? 0 })) page.style.setProperty('--' + k, v);
  document.documentElement.style.colorScheme = state.dark ? 'dark' : 'light';
  document.body.style.background = c.wall;
  page.classList.toggle('is-summer', season === 'summer');

  $('season-icon').setAttribute('d', s.icon);
  $('season-ja').textContent = `${half.ja}の${s.ja}`;
  $('season-en').textContent = `${s.en} in the ${half.en}`;
  $('hemisphere').setAttribute('aria-label', `${half.ja}の${s.ja} ${s.en} in the ${half.en}. Change to ${other.en}`);
  $('mode-icon').setAttribute('d', state.dark ? SUN : MOON);
  $('mode').setAttribute('aria-label', state.dark ? 'ライトモード Light mode' : 'ダークモード Dark mode');

  $('poem').replaceChildren(...lines(poem));
  $('english').textContent = poem.english;
  $('translator').textContent = `Translator: ${TRANSLATORS[poem.translation] ?? 'AI'}`;
  $('random').textContent = poem.translation === 'ai' ? 'Read a human translated one' : 'Read another human translated one';
  $('poet-en').textContent = poem.author_romaji;
  $('poet-ja').replaceChildren(...furigana(poem.author_furigana));
  $('poet-years').textContent = `(${poem.author_birth_year} - ${poem.author_death_year})`;
  $('kigo-ja').replaceChildren(span(furigana(poem.kigo_furigana), 'season-word'));
  $('kigo-en').textContent = `Kigo: ${poem.kigo_english}`;

  $('date-ja').textContent = japaneseDate(state.date);
  $('date-en').textContent = `${state.date.getDate()} ${MONTHS[state.date.getMonth()]} ${state.date.getFullYear()}`;
  $('later').setAttribute('aria-disabled', String(state.date >= state.today));
  $('today').hidden = state.date >= state.today;
  current = { season, id: poem.id, dark: state.dark };
  backdrop.show(season, state.dark);
}

// The words fade when the poem changes. The scene fades only when the season or the light does.
function turn(change) {
  Object.assign(state, change);
  history.replaceState(state.date < state.today ? { day: +state.date } : null, '');
  const next = haikuFor(haiku, state.date, state.hemisphere);
  page.classList.toggle('hush', next.poem.id !== current.id);
  page.classList.toggle('turning', next.season !== current.season || state.dark !== current.dark);
  clearTimeout(timer);
  timer = setTimeout(() => { draw(); page.classList.remove('hush', 'turning'); }, backdrop.calm.matches ? 0 : FADE);
}

// At the visitor's midnight, a page showing today moves on to the new day.
function newDay() {
  const today = midnight(new Date());
  if (+today === +state.today) return;
  const wasToday = +state.date === +state.today;
  turn({ today, date: wasToday || state.date > today ? today : state.date });
}

$('earlier').addEventListener('click', () => turn({ date: addDays(state.date, -1) }));
$('later').addEventListener('click', () => { if (state.date < state.today) turn({ date: addDays(state.date, 1) }); });
$('today').addEventListener('click', () => { $('earlier').focus(); turn({ date: state.today }); });
// Goes to the last day on which a poem with a named translator, picked at random, was shown.
$('random').addEventListener('click', () => {
  const shown = haikuFor(haiku, state.date, state.hemisphere).poem;
  const credited = haiku.filter((h) => h.translation !== 'ai' && h.id !== shown.id);
  const date = lastShown(haiku, credited[Math.floor(Math.random() * credited.length)], state.today, state.hemisphere);
  if (date) turn({ date });
});
$('hemisphere').addEventListener('click', () => {
  const hemisphere = state.hemisphere === 'north' ? 'south' : 'north';
  remember('hemisphere', hemisphere); turn({ hemisphere });
});
$('mode').addEventListener('click', () => { remember('mode', state.dark ? 'light' : 'dark'); turn({ dark: !state.dark }); });

try {
  const reply = await fetch('haiku.json');
  if (!reply.ok) throw new Error(`haiku.json: ${reply.status}`);
  haiku = await reply.json();
  backdrop = new Backdrop(page, { still: $('still'), air: $('air'), far: $('far'), near: $('near') }, [$('poem'), $('notes'), document.querySelector('header'), $('footer')]);
  draw();
  page.classList.remove('hush');
  document.fonts?.ready.then(() => backdrop.size(true));
  setInterval(newDay, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) newDay(); });
} catch (error) {
  console.error(error);
  $('english').textContent = 'Today’s haiku could not be loaded. Please try again in a moment.';
  document.querySelector('header').hidden = $('kigo').hidden = $('poet').hidden = $('translator').hidden = document.querySelector('nav').hidden = $('random').hidden = true;
  page.classList.remove('hush');
}
