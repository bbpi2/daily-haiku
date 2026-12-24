// Shows the two kana that modern Japanese has dropped, ゐ and ゑ, as い and え. The data keeps the source's spelling.
const MODERN = { ゐ: 'い', ゑ: 'え', ヰ: 'イ', ヱ: 'エ' };
export function modernKana(text) { return text.replace(/[ゐゑヰヱ]/g, (c) => MODERN[c]); }
