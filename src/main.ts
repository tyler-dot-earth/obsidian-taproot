import { disposePluginRuntime, makePluginRuntime } from '@tyler.earth/effect-obsidian'
import { Layer } from 'effect'
import { Plugin } from 'obsidian'

import { TaprootBlock } from '#/src/taproot-block'

export default class TaprootPlugin extends Plugin {
	private readonly runtime = makePluginRuntime(Layer.empty)
	private readonly blocks = new Set<TaprootBlock>()

	override onload(): void {
		for (const language of ['callstack', 'calls']) {
			this.registerMarkdownCodeBlockProcessor(language, (source, element, context) => {
				const block = new TaprootBlock(element, source, (effect) => this.runtime.runPromise(effect))
				this.blocks.add(block)
				block.register(() => this.blocks.delete(block))
				context.addChild(block)
			})
		}

		this.app.workspace.trigger('parse-style-settings')
	}

	override onunload(): void {
		for (const block of this.blocks) block.unload()
		void disposePluginRuntime(this.runtime)
	}
}
