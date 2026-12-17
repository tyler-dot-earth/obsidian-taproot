import { highlight } from '@tyler.earth/taproot'
import { Effect, Schema } from 'effect'
import { MarkdownRenderChild, setIcon } from 'obsidian'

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
			attr: {
				'type': 'button',
				'aria-label': 'Copy call stack source',
				'aria-live': 'polite',
			},
		})

		setIcon(copy, 'copy')
		let active = true
		let attempt = 0
		let reset: number | undefined

		this.register(() => {
			active = false
			window.clearTimeout(reset)
			copy.remove()
		})

		const feedback = (success: boolean, currentAttempt: number): void => {
			if (!active || currentAttempt !== attempt) return
			setIcon(copy, success ? 'check' : 'alert-triangle')
			copy.setAttribute('aria-label', success ? 'Copied!' : 'Copy failed; try again')
			copy.style.color = success ? 'var(--text-success)' : 'var(--text-error)'
			copy.style.display = 'inline-flex'
			reset = window.setTimeout(() => {
				setIcon(copy, 'copy')
				copy.setAttribute('aria-label', 'Copy call stack source')
				copy.style.color = ''
				copy.style.display = ''
			}, 1000)
		}

		this.registerDomEvent(copy, 'click', (event) => {
			event.preventDefault()
			event.stopPropagation()
			window.clearTimeout(reset)
			const currentAttempt = ++attempt
			void this.run(
				copySource(this.source).pipe(
					Effect.match({
						onSuccess: () => feedback(true, currentAttempt),
						onFailure: () => feedback(false, currentAttempt),
					}),
				),
			)
		})
	}
}
