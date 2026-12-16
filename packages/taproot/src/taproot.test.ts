import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { CallStack, highlight, parse, renderHtml } from './index'

function fixture(name: string): string {
	return readFileSync(new URL(`../fixtures/${name}.txt`, import.meta.url), 'utf8')
}

function meaningful(source: string): ReadonlyArray<readonly [string, string]> {
	return parse(source).lines.flatMap((line) =>
		line.tokens.flatMap((token) =>
			['plain', 'indent'].includes(token.kind) ? [] : [[token.kind, token.text] as const],
		),
	)
}

describe('planning tree formats', () => {
	it.effect('recognizes Dillon arrows, annotations, sections, and constructors', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(meaningful(fixture('dillon')), [
				['section', 'Production:'],
				['arrow', '→'],
				['receiver', 'App.'],
				['call', 'submit'],
				['args', '(input)'],
				['type', ': Effect<Session>'],
				['arrow', '->'],
				['receiver', 'SessionService.'],
				['call', 'create'],
				['args', '(options)'],
				['comment', '// Effect RPC over fetch'],
				['arrow', '→'],
				['new', 'new'],
				['call', 'SessionStore'],
				['args', '(config)'],
				['error', 'errors: StoreError'],
				['side-effect', 'side effects: writes database'],
				['arrow', '→'],
				['receiver', 'repository.'],
				['call', 'save'],
				['args', '(session)'],
				['location', 'src/session.ts:42:7'],
				['comment', '— persist session'],
				['section', 'Tests:'],
				['arrow', '→'],
				['receiver', 'App.'],
				['call', 'submit'],
				['args', '(fake)'],
				['type', ': Effect<Session>'],
				['arrow', '→'],
				['receiver', 'TestSessionService.'],
				['call', 'create'],
				['args', '()'],
				['comment', '# in memory'],
			])
			assert.deepStrictEqual(
				parse(fixture('dillon')).lines.map((line) => line.parent),
				[null, null, 1, 2, 2, null, null, 6, null],
			)
		}),
	)

	it.effect('builds HumanLayer indent trees including changed siblings', () =>
		Effect.sync(() => {
			const stack = parse(fixture('show-me'))
			assert.deepStrictEqual(
				stack.lines.map((line) => line.depth),
				[0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 2, 1, 0],
			)
			assert.deepStrictEqual(
				stack.lines.map((line) => line.parent),
				[null, null, 1, 2, 2, 1, null, null, 7, 8, 8, 8, 7, null],
			)
			assert.deepStrictEqual(meaningful('-   persistPrompt\n+   persistPromptWithRetry'), [
				['diff-remove', '-'],
				['call', 'persistPrompt'],
				['diff-add', '+'],
				['call', 'persistPromptWithRetry'],
			])
		}),
	)

	it.effect('builds calldiff branches and separates receivers, new, locs, and markers', () =>
		Effect.sync(() => {
			const stack = parse(fixture('calldiff'))
			assert.deepStrictEqual(
				stack.lines.slice(0, 8).map((line) => line.depth),
				[0, 1, 1, 1, 1, 2, 2, 2],
			)
			assert.deepStrictEqual(
				stack.lines.slice(0, 8).map((line) => line.parent),
				[null, 0, 0, 0, 0, 4, 4, 4],
			)
			assert.deepStrictEqual(meaningful('+ │  └─ new ModelRegistry src/registry.ts:9'), [
				['diff-add', '+'],
				['tree', '│'],
				['tree', '└─'],
				['new', 'new'],
				['call', 'ModelRegistry'],
				['location', 'src/registry.ts:9'],
			])
			assert.deepStrictEqual(
				stack.lines.slice(0, 8).map((line) => line.change),
				['context', 'remove', 'remove', 'remove', 'add', 'add', 'add', 'add'],
			)
		}),
	)

	for (const name of ['dillon', 'show-me', 'calldiff']) {
		it.effect(`preserves all source characters and decodes the ${name} public model`, () =>
			Effect.gen(function* () {
				const source = fixture(name)
				const stack = yield* Schema.decodeUnknownEffect(CallStack)(parse(source))
				assert.strictEqual(
					stack.lines
						.map((line) => line.tokens.map((token) => token.text).join('') + line.ending)
						.join(''),
					source,
				)

				for (const line of stack.lines) {
					let cursor = 0

					for (const token of line.tokens) {
						assert.strictEqual(token.start, cursor)
						assert.strictEqual(
							line.text.slice(token.start, token.start + token.text.length),
							token.text,
						)
						cursor += token.text.length
					}
				}
			}),
		)
	}
})

describe('tolerant tokenization and safe rendering', () => {
	it.effect('keeps nested and quoted arguments together before comments', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(meaningful("Store.save(fn(\"# )\", { x: 'a\\'b' }), `->`) // saved"), [
				['receiver', 'Store.'],
				['call', 'save'],
				['args', "(fn(\"# )\", { x: 'a\\'b' }), `->`)"],
				['comment', '// saved'],
			])
		}),
	)

	it.effect('preserves incomplete arguments as arguments through end of line', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(meaningful('save(input, fn('), [
				['call', 'save'],
				['args', '(input, fn('],
			])
		}),
	)

	it.effect('recognizes ASCII arrows, return types, and explicit effect annotations', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(
				meaningful('-> api::Store.save(x) -> Result<Id>; throws: StoreError; effects: disk'),
				[
					['arrow', '->'],
					['receiver', 'api::Store.'],
					['call', 'save'],
					['args', '(x)'],
					['type', '-> Result<Id>'],
					['error', 'throws: StoreError'],
					['side-effect', 'effects: disk'],
				],
			)
		}),
	)

	it.effect('preserves empty input, mixed line endings, tabs, Unicode, and malformed syntax', () =>
		Effect.sync(() => {
			for (const source of [
				'',
				'\n',
				'foo\r\n\tbar\r???\n',
				'<b>🌿</b>\n  ├─ ???\n',
				'this is just prose',
				'+\n-\n→\n│',
			]) {
				const stack = parse(source)
				assert.strictEqual(
					stack.lines
						.map((line) => line.tokens.map((token) => token.text).join('') + line.ending)
						.join(''),
					source,
				)
			}

			assert.deepStrictEqual(meaningful('this is just prose'), [])
		}),
	)

	it.effect('uses indentation relationships rather than assuming two spaces', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(
				parse('root\n\tchild\n\t\tleaf\n sibling\nnext').lines.map((line) => line.parent),
				[null, 0, 1, 0, null],
			)
		}),
	)

	it.effect('renders an exact, escaped semantic span with no executable source markup', () =>
		Effect.sync(() => {
			assert.strictEqual(
				highlight('go()'),
				'<pre class="taproot"><code><span class="taproot-line taproot-context" data-depth="0"><span class="taproot-call">go</span><span class="taproot-args">()</span></span></code></pre>',
			)
			const html = highlight('go("<&>\'\\\"") // <img src=x onerror=alert(1)>')
			assert.include(html, '&lt;img src=x onerror=alert(1)&gt;')
			assert.include(html, '&amp;')
			assert.include(html, '&#39;')
			assert.include(html, '&quot;')
			assert.notInclude(html, '<img')
			assert.strictEqual(renderHtml(parse('a\r\nb')), highlight('a\r\nb'))
		}),
	)

	it.effect('does not confuse negative arguments or comment markers with line changes', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(
				parse('go(-1) // + added?\n-> next()').lines.map((line) => line.change),
				['context', 'context'],
			)
		}),
	)

	it.effect('handles deep trees without recursive traversal', () =>
		Effect.sync(() => {
			const source = Array.from({ length: 300 }, (_, index) => ' '.repeat(index) + 'call').join(
				'\n',
			)

			const stack = parse(source)
			assert.strictEqual(stack.lines.at(-1)?.depth, 299)
			assert.include(renderHtml(stack), 'data-depth="299"')
		}),
	)
})

describe('format boundaries', () => {
	it.effect('preserves Unicode line and paragraph separators after section headers', () =>
		Effect.sync(() => {
			for (const header of ['Production:', 'Tests:', 'Before:', 'After:']) {
				for (const whitespace of ['\u2028', '\u2029', '\u2028\t \u2029']) {
					const section = header + whitespace
					const source = section + '\nroot()\n  child()'
					const stack = parse(source)

					assert.strictEqual(stack.lines[0]?.kind, 'section')
					assert.strictEqual(stack.lines[0]?.tokens.map((token) => token.text).join(''), section)
					assert.strictEqual(
						stack.lines
							.map((line) => line.tokens.map((token) => token.text).join('') + line.ending)
							.join(''),
						source,
					)
					assert.strictEqual(
						Buffer.from(highlight(source), 'utf8')
							.toString('utf8')
							.replace(/<[^>]*>/g, ''),
						source,
					)
				}
			}
		}),
	)

	it.effect('aligns unchanged calldiff branches with added and removed siblings', () =>
		Effect.sync(() => {
			const source = fixture('calldiff')
			assert.strictEqual(parse(source).lines[8]?.parent, 0)
			assert.deepStrictEqual(
				parse('root\n  ├─ old()\n+ ├─ fresh()\n  │  └─ nested()\n  └─ last()').lines.map(
					(line) => line.parent,
				),
				[null, 0, 0, 2, 0],
			)
		}),
	)

	it.effect('recognizes bare names with locations, annotations, and spaced hyphen notes', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(
				meaningful(
					'new ModelRegistry C:\\src\\registry.ts:12:3\ncreate [input: Options; output: Session]\nrun - side note',
				),
				[
					['new', 'new'],
					['call', 'ModelRegistry'],
					['location', 'C:\\src\\registry.ts:12:3'],
					['call', 'create'],
					['type', 'input: Options'],
					['type', 'output: Session'],
					['call', 'run'],
					['comment', '- side note'],
				],
			)
		}),
	)

	it.effect('tolerates incomplete quotes and escaped delimiters inside args', () =>
		Effect.sync(() => {
			assert.deepStrictEqual(meaningful('run("incomplete ) // note'), [
				['call', 'run'],
				['args', '("incomplete ) // note'],
			])
		}),
	)

	it.effect('rejects unknown token kinds at the public Schema boundary', () =>
		Effect.gen(function* () {
			const result = yield* Schema.decodeUnknownEffect(CallStack)({
				lines: [
					{
						text: '',
						ending: '',
						depth: 0,
						parent: null,
						kind: 'call',
						change: 'context',
						tokens: [{ kind: 'invented', text: '', start: 0 }],
					},
				],
			}).pipe(Effect.result)

			assert.strictEqual(result._tag, 'Failure')
		}),
	)
})

describe('unknown source regressions', () => {
	for (const source of [
		'!' + 'x'.repeat(100_000),
		'!' + 'a.'.repeat(50_000),
		'🌿'.repeat(50_000),
	]) {
		it.live(`parses a ${source.length}-unit unknown line within one second`, () =>
			Effect.sync(() => {
				const start = performance.now()
				const stack = parse(source)
				const elapsed = performance.now() - start

				assert.isBelow(elapsed, 1_000)
				assert.strictEqual(
					stack.lines.flatMap((line) => line.tokens.map((token) => token.text)).join(''),
					source,
				)
			}),
		)
	}

	it.effect(
		'preserves astral characters and emoji sequences through HTML and UTF-8 serialization',
		() =>
			Effect.sync(() => {
				for (const source of ['🌿', '🥕', '👩🏽‍💻', '👨‍👩‍👧‍👦', '🇺🇳', '🌿🥕 👩🏽‍💻 ℹ️', '→ 🌿👩🏽‍💻 // 🥕']) {
					const html = highlight(source)
					const serialized = Buffer.from(html, 'utf8').toString('utf8')

					assert.strictEqual(serialized, html)
					assert.strictEqual(serialized.replace(/<[^>]*>/g, ''), source)

					for (const token of parse(source).lines.flatMap((line) => line.tokens)) {
						assert.strictEqual(Buffer.from(token.text, 'utf8').toString('utf8'), token.text)
						assert.strictEqual(
							source.slice(token.start, token.start + token.text.length),
							token.text,
						)
					}
				}
			}),
	)
})
