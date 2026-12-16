import { highlight } from '@tyler.earth/taproot'
import { Effect, Schema } from 'effect'
import { MarkdownRenderChild } from 'obsidian'

class CopyError extends Schema.TaggedError<CopyError>()('Taproot.CopyError', {
	cause: Schema.Defect(),
}) {}

const copySource = Effect.fn('Taproot.copySource')(function* (source: string) {
	yield* Effect.tryPromise({
		try: () => navigator.clipboard.writeText(source),
		catch: (cause) => new CopyError({ cause }),
	})
})

export class TaprootBlock extends MarkdownRenderChild {
	private readonly source: string
	private readonly run: (effect: Effect.Effect<void>) => Promise<void>

	constructor(
		element: HTMLElement,
		source: string,
		run: (effect: Effect.Effect<void>) => Promise<void>,
	) {
		super(element)
		this.source = source
		this.run = run
	}

	override onload(): void {
		this.containerEl.empty()
		this.containerEl.addClass('taproot-block')
		// highlight escapes all source text; this is the core's only HTML boundary.
		this.containerEl.innerHTML = highlight(this.source)
		const pre = this.containerEl.querySelector('pre')

		if (pre === null) return

		const copy = pre.createEl('button', {
			cls: 'copy-code-button',
			text: 'Copy',
			attr: { 'type': 'button', 'aria-label': 'Copy call stack source' },
		})

		this.registerDomEvent(copy, 'click', (event) => {
			event.preventDefault()
			event.stopPropagation()
			void this.run(
				copySource(this.source).pipe(
					Effect.match({
						onSuccess: () => copy.setText('Copied!'),
						onFailure: () => copy.setText('Copy failed'),
					}),
				),
			)
		})
	}
}
