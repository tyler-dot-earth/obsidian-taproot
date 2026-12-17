# Changelog

All notable changes to Taproot are documented here

## [Unreleased]

### Follow-up

- Broader long-line profiling is deferred until after 0.1.0, since normal planning call stacks are short; the small, completed unknown-run fix and its regression tests are included in 0.1.0

## [0.1.1] - 2026-12-17

### Changed

- Match the theme’s code block frame, spacing, typography, and copy icon in reading view
- Use the theme’s comment color by default, with optional light and dark colors and italics in Style Settings
- Improve the contrast of added and removed line markers using the theme’s own colors
- Keep the copy and edit buttons separate in live preview

## [0.1.0] - 2026-12-16

### Added

- Highlight `callstack` and `calls` fences in reading view and live preview with the caret outside the block
- Support Dillon arrows, HumanLayer indent trees, and calldiff box-drawing output with added and removed lines
- Separate calls, receivers, constructors, args, types, errors, effects, locations, comments, sections, and tree structure with theme-aware styles
- Preserve copyable source with a thin Obsidian plugin and a reusable private `@tyler.earth/taproot` core exposing typed models, tokens, and escaped HTML
- Add check and release workflows, manual and BRAT install instructions, and light/dark screenshots for every supported format
- Include anti-slop's pinned MIT license and embed Effect's MIT notice in the plugin bundle

### Fixed

- Preserve astral characters and emoji sequences when highlighted HTML is serialized as UTF-8
- Preserve Unicode line and paragraph separators following section headers in parsed tokens and rendered HTML
- Consume unknown runs once and merge adjacent plain tokens instead of repeatedly scanning long suffixes and emitting a span per character

[Unreleased]: https://github.com/tyler-dot-earth/obsidian-taproot/compare/0.1.1...HEAD
[0.1.1]: https://github.com/tyler-dot-earth/obsidian-taproot/releases/tag/0.1.1
[0.1.0]: https://github.com/tyler-dot-earth/obsidian-taproot/releases/tag/0.1.0
