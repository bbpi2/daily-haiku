# Daily Haiku

A project to show one classical Japanese haiku a day, matched to the season, with its author and the collection it comes from.

The repository holds the data. The display itself has not been built yet.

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
  "author": "芭蕉",
  "author_standard": "松尾芭蕉",
  "author_full_name_known": true,
  "author_name_status": "confirmed",
  "author_birth_year": 1644,
  "author_death_year": 1694,
  "author_note": null,
  "season": "winter",
  "collection": "猿蓑",
  "collection_year": 1691,
  "source_url": "https://lapis.nichibun.ac.jp/haikai/haikai_i162.html#i162-001-001",
  "kigo": "初しぐれ",
  "kigo_source": "judged"
}
```

- `author` is the name as the source writes it. `author_standard` is the full name.
- `author_note` holds anything the source attaches to the name, such as a hometown.
- `collection_year` is when the anthology is dated, not when the poem was written.
- `kigo` is the season word as written in the poem. The source database does not provide it.
- `kigo_source` is `matched` when the poem had a single dictionary match, in the same spelling, and it was accepted; otherwise it is `judged`, chosen by an AI model.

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

Where sources disagree or a year is approximate, this is noted for the poet in `authors.json`, under `name_check` and `dates`. Two exceptions:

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
- `haiku.json` does not mark which years are approximate or disputed.
- The season words are interpretations and have not been checked by a haiku specialist.
- Poets whose names or dates could not be established are left out, so the selection leans toward better-documented poets.

## Files

| File | Purpose |
|---|---|
| `haiku.json` | The selected haiku |
| `authors.json` | Full names, spelling variants, years and sources for each poet |

## Rights and attribution

Haiku transcriptions are from the [俳諧データベース (Haikai Database)](https://lapis.nichibun.ac.jp/haikai/index_era.html), International Research Center for Japanese Studies (国際日本文化研究センター).
