# Sheet JSON

One sheet is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The headline. |
| `sections` | yes | list | 1 to 24 | Blocks of rows. See below. |
| `subtitle` | no | text | 140 | One line under the title. |
| `kicker` | no | text | 40 | A short label above the title. |
| `footer` | no | text | 160 | One line at the foot of each page. |
| `theme` | no | `terminal`, `textbook`, `blueprint`, `pastel`, `printsaver` | | Default `textbook`. See [themes.md](themes.md). |
| `paper` | no | `a4`, `letter`, `pocket` | | Default `a4`. Pocket is 4 x 6 in. |
| `orientation` | no | `portrait`, `landscape` | | Default `portrait`. |
| `columns` | no | 2, 3 or 4 | | Default 3 portrait, 4 landscape (pocket: 2 and 3). |
| `sides` | no | 1 to 4 | | Default 1. With 2 or more, the sections split across that many pages, balanced by length. Body text never prints below 7 pt: when a sheet does not fit at 7 pt, add a side or cut rows. |
| `platform` | no | `both`, `mac`, `win` | | Which key caps to draw. Default `both`. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |

Any other field is an error. Options on the command line beat the file.

## Sections

`{ "title": "...", "intro": "...", "items": [ ... ] }`. The title is up to 60 characters. The intro is optional, up to 200. A section has 1 to 30 items.

## Items

Each item has exactly one head: `keys`, `term`, `code`, `table`, `tip` or `warning`. Or it is plain `text`.

| Item | Fields | Draws |
| --- | --- | --- |
| Keys row | `keys`, `text` | Key caps, then the description. |
| Term row | `term`, `text` | A monospace word or command, then the description. |
| Code block | `code`, optional `text` | A code block, with an optional caption. |
| Table | `table`, optional `caption` | A small table. |
| Tip | `tip`, optional `label` | A highlighted note. |
| Warning | `warning`, optional `label` | A warning note. |
| Plain text | `text` | One line of text. |

Limits: `text` 240 characters, `term` 80, `keys` 60, `code` 400, `tip` and `warning` 300, `label` 20, `caption` 100.

### Keys

`"keys": "Cmd+Shift+P"` joins key names with `+`. A space starts the next step of a chord: `"Ctrl+K Ctrl+C"`. `Cmd`, `Mod` and `Command` mean the Mac command key. On Windows they become `Ctrl`. The engine draws Mac caps (`⌘ ⇧ ⌥ ⌃`) with Windows caps below them. Both rows are the same when the keys do not differ, such as `F5`.

Known names: Cmd, Mod, Ctrl, Alt, Opt, Shift, Meta, Win, Enter, Tab, Esc, Backspace, Delete, Space, Up, Down, Left, Right, PageUp, PageDown, Caps, Fn. Any other text is drawn as it is.

When the two platforms use different keys, give both: `"keys": { "mac": "Cmd+Left", "win": "Home" }`.

### Table

`"table": { "head": ["A", "B"], "rows": [["1", "2"]] }`. The head is optional. Up to 6 columns and 12 rows. Cells are up to 60 characters.

### Inline marks

In `text`, `tip`, `warning`, section intros and table cells, `` `code` `` draws code and `**bold**` draws bold. HTML shows as plain text.

## Example

```json
{
  "title": "Espresso ratios",
  "paper": "pocket",
  "theme": "blueprint",
  "sections": [
    {
      "title": "Taste says",
      "items": [
        { "term": "Sour", "text": "Under-extracted. Grind finer." },
        { "tip": "Change one thing at a time." }
      ]
    }
  ]
}
```
