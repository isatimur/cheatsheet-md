# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `cheatsheet-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Sections laid out in 2 to 4 balanced columns, computed in the browser. The text grows or shrinks to fit one page per side, and the page reports when it cannot fit at a readable size.
- Rows for keys, terms, code, small tables, tips and warnings. Key caps for Mac and Windows from one string such as `Cmd+Shift+P`.
- A4, US Letter and pocket card (4 x 6 in), portrait and landscape, one side or two.
- Five themes: `terminal`, `textbook`, `blueprint`, `pastel` and `printsaver`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five invented examples and a website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/cheatsheet-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/cheatsheet-md/releases/tag/v0.1.0
