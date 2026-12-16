# @tyler.earth/taproot

The reusable parser and renderer behind Taproot, kept private in this workspace

## Package layout

| Path                        | Purpose                                                                 |
| --------------------------- | ----------------------------------------------------------------------- |
| `packages/taproot`          | Private `@tyler.earth/taproot` parser, Schema models, and HTML renderer |
| `src`                       | Thin Obsidian host, render child, and clipboard boundary                |
| `packages/taproot/fixtures` | Synthetic examples of all three planning formats                        |
| `example/vault`             | Sample notes and isolated Obsidian configuration                        |
| `tools/oxlint/anti-slop`    | Vendored generic and Effect lint rules with upstream provenance         |

The core depends only on Effect and has no Obsidian or DOM dependency, including in its TypeScript library configuration

```ts
import { highlight, parse, renderHtml, CallStack } from '@tyler.earth/taproot'
import { Schema } from 'effect'

const stack = parse('submitForm\n  createSession()')
const html = renderHtml(stack) // or highlight(source)
const decode = Schema.decodeUnknownEffect(CallStack)
```

`parse(string)` is total and lossless: unrecognized text remains `plain`, incomplete arguments extend to the line end, and original line endings are retained

The flat `lines` tree has a `kind` (`call`, `section`, or `plain`), `change` (`context`, `add`, or `remove`), normalized `depth`, and `parent` line index or `null`, plus source `text`, `ending`, and `tokens`

Tokens contain `kind`, exact `text`, and a UTF-16 `start` offset relative to their line:

| Kind                              | Syntax                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| `plain`                           | Unrecognized text, punctuation, and separator spaces                                     |
| `indent`, `tree`, `arrow`         | Leading spaces/tabs, box glyphs, `→` / `->`                                              |
| `call`, `receiver`, `new`, `args` | `create`, `Service.`, `new`, balanced `(options)`                                        |
| `type`                            | `: Type`, `-> Type`, `→ Type`, `=> Type`, `input: Type`, `output: Type`, `returns: Type` |
| `error`                           | `error:`, `errors:`, `throw:`, or `throws:` annotations                                  |
| `side-effect`                     | `effect:`, `effects:`, `side effect:`, or `side effects:` annotations                    |
| `location`                        | `src/file.ts:42` or `src/file.ts:42:7`, including Windows paths                          |
| `comment`                         | `//`, `#`, `/*`, `—`, `–`, or spaced `-` through line end                                |
| `section`                         | `Production:`, `Tests:`, `Before:`, or `After:` (case insensitive, colon optional)       |
| `diff-add`, `diff-remove`         | Leading `+` / `-` followed by whitespace or a box glyph                                  |

Separate annotations with `;` or `|`, optionally inside brackets, and put inline notes after a comment marker

Indentation is inferred from relative widths (tabs count as four columns); section headers reset ancestry, blank lines preserve it, and diff marker separators do not count toward depth

`renderHtml` emits a `pre.taproot > code` with `taproot-line`, change classes, `data-depth`, and `taproot-<kind>` token spans, escaping every source string

This is a tolerant planning notation highlighter, not a language parser; runtime JS/Python traces, clickable locations, interactive trees, and gpu-lexer are outside v1
