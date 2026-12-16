import type { CallStack, Line, Token } from './model'
import { tokenize } from './tokenize'

interface Ancestor {
	readonly width: number
	readonly index: number
}

function indentation(tokens: ReadonlyArray<Token>): number {
	let width = 0

	for (const token of tokens) {
		if (token.kind === 'indent') width += token.text.replaceAll('\t', '    ').length
		else if (token.kind === 'tree') {
			const branch = token.text.search(/[├└]/)

			if (branch >= 0) return width + branch + 1

			width += token.text.length
		} else if (!['diff-add', 'diff-remove', 'plain'].includes(token.kind)) break
	}

	return width
}

function lineKind(tokens: ReadonlyArray<Token>): Line['kind'] {
	if (tokens.some((token) => token.kind === 'section')) return 'section'

	return tokens.some((token) => token.kind === 'call') ? 'call' : 'plain'
}

function lineChange(tokens: ReadonlyArray<Token>): Line['change'] {
	if (tokens.some((token) => token.kind === 'diff-add')) return 'add'

	return tokens.some((token) => token.kind === 'diff-remove') ? 'remove' : 'context'
}

function lineEnding(text: string): Line['ending'] {
	return text === '\r\n' || text === '\r' || text === '\n' ? text : ''
}

function trimAncestors(ancestors: Ancestor[], width: number): void {
	while (ancestors.length > 0 && (ancestors.at(-1)?.width ?? 0) >= width) ancestors.pop()
}

function parseLine(
	text: string,
	ending: string,
	ancestors: Ancestor[],
	contextPrefix: string,
): Line {
	const tokens = tokenize(text, contextPrefix)
	const kind = lineKind(tokens)

	if (kind === 'section') ancestors.length = 0

	if (kind !== 'call')
		return {
			text,
			ending: lineEnding(ending),
			tokens,
			kind,
			depth: 0,
			parent: null,
			change: lineChange(tokens),
		}

	const width = indentation(tokens)

	trimAncestors(ancestors, width)

	return {
		text,
		ending: lineEnding(ending),
		tokens,
		kind,
		depth: ancestors.length,
		parent: ancestors.at(-1)?.index ?? null,
		change: lineChange(tokens),
	}
}

/** Total, lossless parser for planning trees, not runtime stack traces. */
export function parse(source: string): CallStack {
	const lines: Line[] = []
	const ancestors: Ancestor[] = []
	// Split with captured endings to preserve CRLF, blank lines, and final newlines.
	const parts = source.split(/(\r\n|\n|\r)/)
	const contextPrefix = /^[+-] ?[│├└]/m.test(source) ? '  ' : ''

	for (let index = 0; index < parts.length; index += 2) {
		const line = parseLine(parts[index] ?? '', parts[index + 1] ?? '', ancestors, contextPrefix)

		lines.push(line)

		if (line.kind === 'call')
			ancestors.push({ width: indentation(line.tokens), index: lines.length - 1 })
	}

	return { lines }
}
