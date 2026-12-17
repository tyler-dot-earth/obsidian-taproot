# Taproot 🥕

The main root every other call hangs off: readable call trees for Obsidian planning notes and code reviews, with highlighted calls, arguments, annotations, and diffs that follow your theme

## Install

Requires Obsidian 1.5.0 or newer, on desktop or mobile

Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub release](https://github.com/tyler-dot-earth/obsidian-taproot/releases/latest) into your vault's `.obsidian/plugins/taproot/` folder, then enable Taproot under **Settings → Community plugins** with Restricted mode off

Or install with [BRAT](https://github.com/TfTHacker/obsidian42-brat): choose **Add a beta plugin** and enter `tyler-dot-earth/obsidian-taproot`

## Use

Label a fenced block `callstack` or `calls` and open the note in reading view or live preview with the caret outside the block, then click into the fence to edit its original source

````markdown
```callstack
Production:
→ App.submit(input): Effect<Session>
  -> SessionService.create(options) // RPC over fetch
    → new SessionStore(config) [errors: StoreError; side effects: writes database]
    → repository.save(session) src/session.ts:42 — persist session
Tests:
→ App.submit(fake)
  → TestSessionService.create() # in memory
```
````

Dillon-style arrows, HumanLayer `/show-me` indent trees, and calldiff box-drawing trees all work, including leading `+` and `-` diff markers

````markdown
```calls
PiService.createAgentSession(options)
- ├─ AuthStorage.create()
- ├─ new ModelRegistry
+ ├─ PiService.getServices()
+ │  ├─ SettingsManager.create() src/settings.ts:12
+ │  └─ new ModelRegistry
```
````

Calls, receivers, constructors, args, types, errors, side effects, locations, notes, and sections receive distinct styles, with diff tints and subtle indent guides

Taproot inherits the native code-block frame, spacing, and typography, uses the theme’s `--code-*` syntax colors, and keeps trees unwrapped with horizontal scrolling

Comments follow `--code-comment` (falling back to `--text-muted`) without italics; args use the normal code color

With the optional [Style Settings](https://github.com/community-archive/obsidian-style-settings) plugin, **Taproot** offers a custom comment color toggle, separate light/dark color pickers, and an italic comments toggle, all scoped to Taproot

Both toggles default to off, so installing Style Settings keeps comments following the theme until you opt in

Select text normally or use the native copy icon to copy the original block, including its whitespace, with unknown syntax kept as plain text

Use `Production:`, `Tests:`, `Before:`, or `After:` for sections, `//`, `#`, or `—` for notes, and explicit `input:`, `output:`, `errors:`, or `side effects:` annotations separated by `;` or `|`

Runtime JS/Python traces, clickable locations, and interactive trees are outside v1

## Screenshots

### Dillon arrows

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dillon-dark.png">
  <img src="docs/images/dillon-light.png" alt="Taproot in Obsidian: arrow call trees with highlighted receivers, constructors, arguments, types, annotations, and locations" width="900">
</picture>

### HumanLayer indent trees

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/show-me-dark.png">
  <img src="docs/images/show-me-light.png" alt="Taproot in Obsidian: before and after indent trees with added and removed calls" width="900">
</picture>

### Calldiff trees

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/calldiff-dark.png">
  <img src="docs/images/calldiff-light.png" alt="Taproot in Obsidian: box-drawing call trees with diff markers, constructors, and file locations" width="900">
</picture>

## Workspace and development

The thin plugin lives at the repository root and consumes the private `@tyler.earth/taproot` workspace package in `packages/taproot`, whose [API documentation](packages/taproot/README.md) covers the Schema models, lossless parse/token output, and escaped HTML renderer

The core depends only on Effect and has no DOM or Obsidian dependencies, while the root plugin owns lifecycle and clipboard access

Use Node 24+ and pnpm 11.8.0, or load the pinned Nix development shell through direnv

```fish
pnpm install --frozen-lockfile
pnpm check
pnpm example:setup
```

`pnpm check` runs type-aware lint, formatting, plugin/core/test typechecks, regression tests, and the production esbuild bundle

Open `example/vault` as its own Obsidian vault and enable Taproot; [the example instructions](example/README.md) cover manual verification

`pnpm dev` watches the bundle; run it in a dedicated foreground pane in Herdr and reload the plugin after rebuilding

The check workflow runs on pushes to `main` and pull requests, and a pushed bare version tag matching `manifest.json`, such as `0.1.0`, runs checks and creates a GitHub release containing `main.js`, `manifest.json`, and `styles.css`

The npm packages remain private; release artifacts are distributed through GitHub

License is [MIT](LICENSE), and vendored tooling keeps its original notices
