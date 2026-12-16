import type { CallStack } from './model'
import { parse } from './parse'

function escapeHtml(text: string): string {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;')
}

/** Only fixed class names and escaped source text enter markup. */
export function renderHtml(stack: CallStack): string {
	return (
		'<pre class="taproot"><code>' +
		stack.lines
			.map((line) => {
				const content = line.tokens
					.map(
						(token) =>
							`<span class="taproot-${escapeHtml(token.kind)}">${escapeHtml(token.text)}</span>`,
					)
					.join('')

				return `<span class="taproot-line taproot-${escapeHtml(line.change)}" data-depth="${escapeHtml(String(line.depth))}">${content}</span>${line.ending}`
			})
			.join('') +
		'</code></pre>'
	)
}

export function highlight(source: string): string {
	return renderHtml(parse(source))
}
