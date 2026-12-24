// Which season it is, and which haiku belongs to a day. No page code, so it can be tested on its own.

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const DAY = 86400000;

// Time zones south of the equator. Everywhere else, and anything unknown, counts as north.
const SOUTH = new RegExp('^(' + [
  '(Australia|Antarctica|Brazil|Chile)/.+', 'NZ(-CHAT)?',
  'Pacific/(Auckland|Chatham|Fiji|Tongatapu|Apia|Pago_Pago|Noumea|Port_Moresby|Bougainville|Guadalcanal|Efate|Tahiti|Marquesas|Gambier|Rarotonga|Niue|Norfolk|Pitcairn|Easter|Wallis|Funafuti|Fakaofo)',
  'America/(Argentina/.+|Buenos_Aires|Sao_Paulo|Santiago|Punta_Arenas|Coyhaique|Montevideo|Asuncion|Lima|La_Paz|Bahia|Campo_Grande|Cuiaba|Araguaina|Belem|Fortaleza|Maceio|Recife|Manaus|Porto_Velho|Rio_Branco|Santarem|Eirunepe|Noronha|Guayaquil)',
  'Africa/(Johannesburg|Cape_Town|Harare|Maputo|Windhoek|Gaborone|Lusaka|Maseru|Mbabane|Blantyre|Luanda|Lubumbashi|Kinshasa|Brazzaville|Dar_es_Salaam|Bujumbura|Kigali|Nairobi)',
  'Indian/(Mauritius|Reunion|Antananarivo|Comoro|Mayotte|Mahe|Chagos|Christmas|Cocos|Kerguelen)',
  'Atlantic/(Stanley|South_Georgia|St_Helena)', 'Asia/(Jakarta|Makassar|Jayapura|Dili)',
].join('|') + ')$');

export function hemisphereOf(timeZone) { return SOUTH.test(timeZone || '') ? 'south' : 'north'; }

// The season a local date falls in, the year that season began, and how many days into it the date is.
// December to February is one season, under the year of its December.
export function seasonOn(date, hemisphere) {
  const y = date.getFullYear(), m = date.getMonth();
  const quarter = Math.floor(((m + 10) % 12) / 3); // 0 is March to May
  const year = m < 2 ? y - 1 : y;
  // Whole days between calendar dates, counted in UTC so that clock changes cannot add or lose one.
  const day = Math.round((Date.UTC(y, m, date.getDate()) - Date.UTC(year, 2 + quarter * 3, 1)) / DAY);
  return { season: SEASONS[(quarter + (hemisphere === 'south' ? 2 : 0)) % 4], year, day };
}

// A small seeded generator, so every browser shuffles the same way.
function generator(text) {
  let a = 2166136261;
  for (let k = 0; k < text.length; k++) a = Math.imul(a ^ text.charCodeAt(k), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The season's haiku in the random order they are shown that year.
export function orderFor(haiku, season, year) {
  const pool = haiku.filter((h) => h.season === season).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const random = generator(year + '-' + season);
  for (let k = pool.length - 1; k > 0; k--) {
    const j = Math.floor(random() * (k + 1));
    [pool[k], pool[j]] = [pool[j], pool[k]];
  }
  return pool;
}

export function haikuFor(haiku, date, hemisphere) {
  const { season, year, day } = seasonOn(date, hemisphere);
  const order = orderFor(haiku, season, year);
  return { season, poem: order[day % order.length] };
}

// The most recent day, up to and including `today`, on which this poem was the day's haiku.
export function lastShown(haiku, poem, today, hemisphere) {
  const quarter = (SEASONS.indexOf(poem.season) + (hemisphere === 'south' ? 2 : 0)) % 4;
  // A season is shorter than its list of poems, so in some years a poem is not reached.
  for (let year = today.getFullYear(); year > today.getFullYear() - 100; year--) {
    const place = orderFor(haiku, poem.season, year).findIndex((h) => h.id === poem.id);
    const date = new Date(year, 2 + quarter * 3, 1 + place);
    if (date <= today && seasonOn(date, hemisphere).season === poem.season) return date;
  }
  return null;
}
