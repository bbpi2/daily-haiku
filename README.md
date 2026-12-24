# Daily Haiku

A website that shows one classical Japanese haiku a day, matched to the season where the reader is, with an English translation.

## The website

`site/` is plain HTML, CSS and JavaScript with no framework. The browser loads `haiku.json` and chooses the poem itself.

- **Season:** March to May is spring in the north and autumn in the south, and so on. The hemisphere is guessed from the browser's time zone. Pressing the season's name switches it, and the choice is remembered.
- **Poem:** each season's haiku are shuffled with a seed made from the year and the season, then shown one a day. Everyone in a hemisphere sees the same poem, and none repeats within a season. December to February counts as one season, under the year of its December.
- **Kana:** the obsolete ゐ and ゑ are shown as い and え, in the poems and the furigana. `haiku.json` keeps the source's spelling.
- **Day:** the poem changes at the reader's own midnight. The right arrow stops at today.
- **Read a human translated one:** this button picks one of the 40 poems with a named translator and goes to the last day it was shown.

```bash
npm test                                      # Node 22 or later, nothing to install
npm run test:browser                          # optional: visits About and comes back, in headless Chrome
./build.sh                                    # puts the site and haiku.json in _site/
python3 -m http.server -d _site               # then open http://localhost:8000
```

A push to `main` runs the tests and publishes to GitHub Pages (`.github/workflows/pages.yml`). This needs Settings → Pages → Source set to "GitHub Actions".

## The data

`haiku.json` contains 480 haiku by 34 poets, taken from three anthologies of the Bashō school:

| Collection | Year | Haiku |
|---|---|---|
| 猿蓑 (Sarumino) | 1691 | 209 |
| 炭俵 (Sumidawara) | 1694 | 129 |
| 続猿蓑 (Zoku Sarumino) | 1698 | 142 |

There are enough for a year without repeats in every season:

| Season | Haiku | Days needed |
|---|---|---|
| Spring (March to May) | 137 | 92 |
| Summer (June to August) | 119 | 92 |
| Autumn (September to November) | 109 | 91 |
| Winter (December to February) | 115 | 90 |

### Record format

```json
{
  "id": "i162-001-001",
  "text": "初しぐれ猿も小蓑をほしげ也",
  "reading": "はつしくれ−さるもこみのを−ほしけなり",
  "author_standard": "松尾芭蕉",
  "author_birth_year": 1644,
  "author_death_year": 1694,
  "season": "winter",
  "source_url": "https://lapis.nichibun.ac.jp/haikai/haikai_i162.html#i162-001-001",
  "kigo": "初しぐれ",
  "kigo_source": "judged",
  "furigana": ["[初|はつ]しぐれ", "[猿|さる]も[小蓑|こみの]を", "ほしげ[也|なり]"],
  "kigo_furigana": "[初|はつ]しぐれ",
  "kigo_english": "first winter rain",
  "english": "First cold rain of winter.\nEven the monkey looks as if\nit would like a little straw coat.",
  "translation": "ai",
  "author_romaji": "Matsuo Bashō",
  "author_furigana": "[松尾|まつお][芭蕉|ばしょう]"
}
```

- `author_standard` is the poet's full name.
- The name as the source writes it, notes on it, and the anthology with its date are left out. The anthology can also be told from `source_url`.
- `kigo` is the season word as written in the poem. The source database does not provide it.
- `kigo_source` is `matched` when the poem had a single dictionary match, in the same spelling, and it was accepted; otherwise it is `judged`, chosen by an AI model.
- `furigana` is the poem in its three lines, with `[kanji|reading]` marking each reading. Readings follow `reading`, in the old spelling, with voicing marks added.
- `translation` says who made the `english`: `ai`, `chamberlain-1911` (Basil Hall Chamberlain, *Japanese Poetry*), `porter-1911` (William N. Porter, *A Year of Japanese Epigrams*) or `hearn-1900` (Lafcadio Hearn, *Shadowings*). All three books are out of copyright in the US. 440 are by AI, 35 by Chamberlain, 4 by Porter and 1 by Hearn.

## Selection methodology

In short: take standalone haiku from three anthologies, keep those whose poet can be identified and dated, and give each a season word.

### 1. Quality conditions

A haiku must:

1. Be a haiku, not part of a linked verse.
2. Have an author.
3. Be written with kanji, not only kana.
4. Have a season.

- **Haiku, not linked verse:** only verses in the hokku (発句) sections of the anthologies are counted. All linked-verse sequences are left out, including their opening verses.
- **Season:** taken from the heading of the section a verse appears in, not inferred from the poem.
- **Author:** the source must name one. Marks meaning "same as above" (同, 仝) take the preceding name.
- **Gaps:** verses or names with a missing character (□) are left out.

### 2. Poets

The source often gives only a pen name. For each poet to be included, the full name had to be accepted as confirmed, and both a birth and a death year recorded. These were checked against:

- [Web NDL Authorities](https://id.ndl.go.jp/auth/ndla/) (National Diet Library of Japan)
- [Japanese Wikipedia](https://ja.wikipedia.org)
- [English Wikipedia](https://en.wikipedia.org)
- [Kotobank](https://kotobank.jp), a collection of dictionaries and encyclopedias (consulted mostly through search result summaries)

Sources sometimes disagree, and some years are approximate. Two examples:

- **野沢凡兆:** English Wikipedia gives 1640–1714. Japanese Wikipedia says the birth year is unknown and the surname uncertain.
- **浜田洒堂:** the birth year, 1668, is approximate.

### 3. Season words (kigo)

1. Each poem was matched, by its written text and its reading, against the [Nichibunken season-word dictionary](https://lapis.nichibun.ac.jp/kigo/index.html).
2. Matches were reviewed and one word chosen for each poem, since automatic matching alone picked wrong words and missed others.
3. Poems where no word could be identified, or the choice was doubtful, were left out.

### Results

| Step | Haiku remaining |
|---|---|
| Verses in the hokku anthologies | 5,123 |
| Meet all four conditions | 1,113 |
| No missing characters | 1,083 |
| Author name confirmed or partly confirmed, with birth and death years | 556 |
| Author name confirmed | 498 |
| Season word identified without doubt | **480** |

### Limitations

- "Confirmed" does not mean checked against a scholarly reference. Much of it rests on Wikipedia or a single dictionary entry. A print reference such as 俳文学大辞典 would be a stronger check.
- `haiku.json` and the website do not mark which years are approximate or disputed.
- The season words are interpretations and have not been checked by a haiku specialist.
- The AI translations, and the voicing marks in the furigana, have not been checked by a specialist.
- Poets whose names or dates could not be established are left out, so the selection leans toward better-documented poets.

## Files

| File | Purpose |
|---|---|
| `haiku.json` | The selected haiku |
| `site/` | The website |
| `tests/` | Checks on how the daily poem is chosen, and on the data the page shows |

## Rights and attribution

Haiku transcriptions are from the [俳諧データベース (Haikai Database)](https://lapis.nichibun.ac.jp/haikai/index_era.html), International Research Center for Japanese Studies (国際日本文化研究センター).
