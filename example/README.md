# Taproot example vault 🥕

Run `pnpm build` and `pnpm example:setup`, then open `example/vault` as its own Obsidian vault and allow the local Taproot community plugin

The setup script links only the three plugin artifacts into this example vault and never edits another vault

- `Dillon arrows.md` covers Unicode/ASCII arrows, sections, receivers, constructors, args, types, errors, effects, locations, and notes
- `Show me indent trees.md` covers HumanLayer-style indentation and before/after changes using the `calls` alias
- `Calldiff diff trees.md` covers box-drawing branches, added/removed lines, constructors, and locations

Verify every note in reading view and live preview with the caret in the paragraph after the fence, in both light and dark themes

The copy icon should match a native code block, copy the block's exact source, briefly show success or failure, and reset; raw fences remain editable when the caret enters them

Compare a `typescript` fence and a `calls` fence with the same synthetic source beside each other in stock Obsidian and Baseline, in light and dark appearances

- Compare the frame, padding, row spacing, and copy icon on hover
- Comments should match ordinary code comments without italics, while args stay distinct
- Long trees should stay aligned and scroll to their final character, with readable added and removed rows
- With Style Settings installed, verify Taproot's custom comment color toggle, light/dark pickers, and italic comments toggle
- Both toggles start off; disabling them restores the theme, and ordinary code blocks stay unchanged
- Disable/re-enable Taproot and switch reading/live preview repeatedly to check for duplicate or lingering copy buttons

Use the Obsidian CLI with `vault=vault` only after confirming `obsidian vault=vault vault info=path` points to this example directory, since other vaults may also be named vault

```fish
obsidian vault=vault plugin:reload id=taproot
obsidian vault=vault dev:errors
obsidian vault=vault dev:screenshot path=/absolute/path/to/proof.png
```

Workspace UI state and installed plugin symlinks are ignored by Git
