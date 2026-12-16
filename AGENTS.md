# Taproot 🥕

Obsidian plugin that makes planning and review call trees easier to scan; plugin id `taproot`

## Below the surface

- The main root every other call hangs off, with source rooted in the note
- `packages/taproot` is the private `@tyler.earth/taproot` workspace package
- Core exports Schema models, a total lossless parser, and a pure escaped HTML renderer
- Keep Obsidian, DOM, clipboard, and lifecycle code out of the core; its tsconfig has no DOM library
- `src/main.ts` registers `callstack` and `calls`, owns the runtime, and unloads active blocks
- `src/taproot-block.ts` is a MarkdownRenderChild consuming only the core's public exports
- Package imports use `#/src/taproot-block`

## Trace the roots

- Support arrow, indent, and box-drawing planning trees, including diff markers
- Unknown syntax stays plain and preserves its characters; runtime traces are outside v1
- Token kinds and `taproot-*` classes are the public vocabulary; extend deliberately
- Parent links point to earlier call lines; sections reset ancestry and blanks do not
- Reading view and live preview with the caret outside the fence both matter
- Keep source selectable and copyable; escape every source string that enters HTML
- Use Obsidian CSS variables for both light and dark themes
- No settings or extra services unless they add needed behavior

## Tools and tending

- pnpm 11.8.0, Effect v4 rc.113, and @tyler.earth/effect-obsidian
- Strict TypeScript, oxfmt, type-aware oxlint, vendored tools/oxlint/anti-slop, vitest, and esbuild
- Schema.Struct plus inferred interfaces for public models; pure transforms remain plain TypeScript
- Fallible IO uses Effect.fn and Schema.TaggedError (the pinned rc API), without async/await or try/catch inside Effect modules
- Tests use @effect/vitest and assert with TZ=UTC, synthetic fixtures, and real core collaborators
- Use the inherited environment first, or direnv exec . to load the flake
- pnpm install and pnpm check before committing completed work
- pnpm check covers plugin, core, tests, format, lint, and production bundle
- pnpm build then pnpm example:setup links only main.js, manifest.json, and styles.css into example/vault
- Test only in the example or disposable vault; never touch a user's vault configuration
- Release artifacts stay at root; both npm packages stay private
- Builds embed Effect's installed MIT notice in the main.js banner and keep inline legal comments, so notices travel with the three release artifacts
- GitHub release preparation is approved for tyler-dot-earth/obsidian-taproot at 0.1.0
- Leave remote creation, pushes, and bare version tags to the maintainer after review
- `.github/workflows/check.yml` runs pnpm check; release.yml checks matching bare tags and uploads the three artifacts
- Public README screenshots live in docs/images; keep private paths, vault data, and credentials out of tracked files
