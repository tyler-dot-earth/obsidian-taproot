# Taproot example vault 🥕

Run `pnpm build` and `pnpm example:setup`, then open `example/vault` as its own Obsidian vault and allow the local Taproot community plugin

The setup script links only the three plugin artifacts into this example vault and never edits another vault

- `Dillon arrows.md` covers Unicode/ASCII arrows, sections, receivers, constructors, args, types, errors, effects, locations, and notes
- `Show me indent trees.md` covers HumanLayer-style indentation and before/after changes using the `calls` alias
- `Calldiff diff trees.md` covers box-drawing branches, added/removed lines, constructors, and locations

Verify every note in reading view and live preview with the caret in the paragraph after the fence, in both light and dark themes

The Copy button should preserve the block's exact source, and raw fences remain editable when the caret enters them

Use the Obsidian CLI with `vault=vault` only after confirming `obsidian vault=vault vault info=path` points to this example directory, since other vaults may also be named vault

```fish
obsidian vault=vault plugin:reload id=taproot
obsidian vault=vault dev:errors
obsidian vault=vault dev:screenshot path=/absolute/path/to/proof.png
```

Workspace UI state and installed plugin symlinks are ignored by Git
