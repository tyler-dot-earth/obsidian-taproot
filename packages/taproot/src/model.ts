import { Schema } from 'effect'

/** Stable CSS/API vocabulary; unknown syntax always remains plain. */
export const TokenKind = Schema.Literals([
	'plain',
	'indent',
	'tree',
	'arrow',
	'call',
	'receiver',
	'new',
	'args',
	'type',
	'error',
	'side-effect',
	'location',
	'comment',
	'section',
	'diff-add',
	'diff-remove',
])

export type TokenKind = typeof TokenKind.Type

export const Token = Schema.Struct({ kind: TokenKind, text: Schema.String, start: Schema.Number })

export interface Token extends Schema.Schema.Type<typeof Token> {}

/** Offsets are UTF-16, start is relative to the line; parent is a line index. */
export const Line = Schema.Struct({
	text: Schema.String,
	ending: Schema.Literals(['', '\n', '\r\n', '\r']),
	tokens: Schema.Array(Token),
	depth: Schema.Number,
	parent: Schema.NullOr(Schema.Number),
	kind: Schema.Literals(['call', 'section', 'plain']),
	change: Schema.Literals(['context', 'add', 'remove']),
})

export interface Line extends Schema.Schema.Type<typeof Line> {}

/** A flat tree avoids recursion limits on deep pasted plans. */
export const CallStack = Schema.Struct({ lines: Schema.Array(Line) })

export interface CallStack extends Schema.Schema.Type<typeof CallStack> {}
