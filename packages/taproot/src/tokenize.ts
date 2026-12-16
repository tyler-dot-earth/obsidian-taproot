import type { Token, TokenKind } from './model'

interface Rule {
	readonly kind: TokenKind
	readonly pattern: RegExp
}

const suffixRules: ReadonlyArray<Rule> = [
	{ kind: 'comment', pattern: /^(?:\/\/|#|\/\*|—|–|\s+-\s|-\s).*/ },
	{ kind: 'location', pattern: /^(?:[A-Za-z]:)?[\w@./\\-]+\.[\w]+:\d+(?::\d+)?/ },
	{ kind: 'error', pattern: /^(?:errors?|throws?)\s*:\s*[^;|\]#]+/i },
	{ kind: 'side-effect', pattern: /^(?:side[ -]?effects?|effects?)\s*:\s*[^;|\]#]+/i },
	{
		kind: 'type',
		pattern: /^(?::\s*|(?:->|→|=>)\s*|(?:input|output|returns?)\s*:\s*)[\w$](?:[\w$<>,. ?]|\[\])*/i,
	},
	{ kind: 'plain', pattern: /^\s+/ },
]

// Failed location matches can scan a whole path candidate. Consume that candidate
// once, rather than retrying at each character; the final alternative is one
// Unicode code point so even unfamiliar symbols never split surrogate pairs.
const plainRun = /^[\w$@./\\-]+|^[^\w$@./\\\s:;[\]—–#=→-]+|^./u

function plainText(text: string): string {
	return plainRun.exec(text)?.[0] ?? text
}

function isCallTail(text: string): boolean {
	const tail = text.trimStart()

	return (
		tail === '' ||
		/^(?:\(|:|->|→|=>|\[|@)/.test(tail) ||
		suffixRules.some((rule) => rule.kind !== 'plain' && rule.pattern.test(tail))
	)
}

function quotedEnd(text: string, start: number): number {
	const quote = text.charAt(start)

	for (let index = start + 1; index < text.length; index += 1) {
		if (text.charAt(index) === '\\') index += 1
		else if (text.charAt(index) === quote) return index
	}

	return text.length
}

/** Balanced parentheses and quoted strings keep notes inside arguments intact. */
function argumentLength(text: string): number {
	let depth = 0

	for (let index = 0; index < text.length; index += 1) {
		const char = text.charAt(index)

		if ('"\'`'.includes(char)) {
			index = quotedEnd(text, index)
			continue
		}

		if (char === '(') depth += 1

		if (char === ')') depth -= 1

		if (depth === 0) return index + 1
	}

	return text.length
}

class Scanner {
	private readonly tokens: Token[] = []
	private cursor = 0
	private readonly text: string
	private readonly contextPrefix: string

	constructor(text: string, contextPrefix: string) {
		this.contextPrefix = contextPrefix
		this.text = text
	}

	private rest(): string {
		return this.text.slice(this.cursor)
	}

	private append(kind: TokenKind, value: string): void {
		if (value === '') return

		const previous = this.tokens.at(-1)

		if (kind === 'plain' && previous?.kind === 'plain') {
			this.tokens[this.tokens.length - 1] = {
				kind,
				text: previous.text + value,
				start: previous.start,
			}
		} else this.tokens.push({ kind, text: value, start: this.cursor })
		this.cursor += value.length
	}

	private take(kind: TokenKind, pattern: RegExp): string {
		const value = pattern.exec(this.rest())?.[0] ?? ''

		this.append(kind, value)

		return value
	}

	private prefix(): void {
		// Calldiff aligns unchanged branches with the two-character diff prefix
		if (this.contextPrefix !== '' && /^  [│├└]/.test(this.rest()))
			this.append('plain', this.contextPrefix)

		this.take('indent', /^[\t ]+/)

		if (this.take('diff-add', /^\+(?=\s|[├└│])/) === '') {
			this.take('diff-remove', /^-(?=\s|[├└│])/)
		}

		// A single space separates a diff marker from its original line.
		if (this.tokens.some((token) => token.kind.startsWith('diff-'))) this.take('plain', /^ /)

		this.take('indent', /^[\t ]+/)

		while (this.take('tree', /^[│├└─┬┼]+/) !== '') this.take('indent', /^[\t ]+/)

		this.take('arrow', /^(?:→|->)/)
		this.take('plain', /^\s+/)
	}

	private call(): void {
		this.take('new', /^new\b/)
		this.take('plain', /^\s+/)

		const name = /^[\w$]+(?:(?:\.|::|\/)[\w$]+)*/.exec(this.rest())?.[0] ?? ''

		// Free prose is not a call; a name may be followed by args or an annotation.
		if (name === '' || !isCallTail(this.rest().slice(name.length))) return

		const prefix = /^(.*(?:\.|::|\/))?[\w$]+$/.exec(name)?.[1] ?? ''

		this.append('receiver', prefix)
		this.take('call', /^[\w$]+/)
		this.take('plain', /^\s+/)

		if (this.rest().startsWith('('))
			this.append('args', this.rest().slice(0, argumentLength(this.rest())))
	}

	private suffix(): void {
		while (this.cursor < this.text.length) {
			const rest = this.rest()
			const rule = suffixRules.find((candidate) => candidate.pattern.test(rest))
			const value = rule?.pattern.exec(rest)?.[0] ?? plainText(rest)

			this.append(rule?.kind ?? 'plain', value)
		}
	}

	scan(): ReadonlyArray<Token> {
		this.prefix()

		if (/^(?:Production|Tests|Before|After):?\s*$/i.test(this.rest())) {
			this.take('section', /^.+/s)

			return this.tokens
		}

		this.call()
		this.suffix()

		return this.tokens
	}
}

export function tokenize(text: string, contextPrefix = ''): ReadonlyArray<Token> {
	return new Scanner(text, contextPrefix).scan()
}
