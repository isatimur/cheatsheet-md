# cheatsheet-md

[![CI](https://github.com/isatimur/cheatsheet-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/cheatsheet-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/cheatsheet-md)](https://github.com/isatimur/cheatsheet-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0f1b17)](https://isatimur.github.io/cheatsheet-md/)

Turn a short JSON file into a dense, beautiful one-page cheat sheet.

![A git cheat sheet in the terminal theme: eight dark panes of commands](site/shots/ex-git-basics.jpg)

cheatsheet-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/cheatsheet-md/

## What it does

- Turns your notes into a small JSON file, and the JSON into one print-ready HTML page.
- Packs sections into 2 to 4 balanced columns, and sizes the text to fit exactly one page. It tells you when it cannot.
- Draws key caps: write `Cmd+Shift+P`, get `⌘⇧P` for Mac and `Ctrl Shift P` for Windows.
- Handles key and description rows, code blocks, small tables, tips and warnings.
- Prints on A4, US Letter or a 4 x 6 in pocket card, portrait or landscape, one side or two.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/cheatsheet-md
/plugin install cheatsheet-md@cheatsheet-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/cheatsheet-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/cheatsheet-md render sheet.json --out sheet.html
```

## Ask your agent

> Make a one-page git cheat sheet, landscape. Commands I use every day.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your sheet in three themes, so you can pick one.
5. Render the page and open it for you to print.

The skill never invents commands, keys or numbers.

## Themes

| | |
| --- | --- |
| ![Terminal](site/shots/theme-terminal.jpg) **terminal**: dark shell window | ![Textbook](site/shots/theme-textbook.jpg) **textbook**: clean study reference |
| ![Blueprint](site/shots/theme-blueprint.jpg) **blueprint**: white lines on blue | ![Pastel](site/shots/theme-pastel.jpg) **pastel**: study notes |
| ![Print-saver](site/shots/theme-printsaver.jpg) **printsaver**: high contrast, no fills | |

More in [skills/cheatsheet-md/references/themes.md](skills/cheatsheet-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/cheatsheet-md.mjs <command>`.

```text
cheatsheet-md validate <sheet.json>
cheatsheet-md render   <sheet.json> [--theme ...] [--paper a4|letter|pocket] [--orientation portrait|landscape]
                       [--columns 2-4] [--sides 1|2] [--platform mac|win|both] [--out sheet.html]
cheatsheet-md preview  <sheet.json> [--themes a,b,c|all] [--out previews.html]
cheatsheet-md pdf      <sheet.html> [--out sheet.pdf]    # only when Playwright is installed
cheatsheet-md themes
```

The input format is in [skills/cheatsheet-md/references/schema.md](skills/cheatsheet-md/references/schema.md) and [schema/cheatsheet-md.schema.json](schema/cheatsheet-md.schema.json). The five examples in [examples/](examples/) are invented: editor shortcuts, git basics, Spanish verb endings, espresso ratios and a first-aid card (illustrative, not medical advice).

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
