<script lang="ts">
	import type { UIMessage } from 'ai';
	import { cardFor } from '$lib/components/cards/registry';
	import type { ToolPart, ToolState } from '$lib/components/cards/types';

	let { message }: { message: UIMessage } = $props();

	const isUser = $derived(message.role === 'user');

	/* eslint-disable @typescript-eslint/no-explicit-any */
	function toToolPart(part: any): ToolPart {
		const toolName: string =
			part.type === 'dynamic-tool' ? part.toolName : String(part.type).slice('tool-'.length);
		return {
			toolName,
			state: (part.state as ToolState) ?? 'input-available',
			input: part.input,
			output: part.output,
			errorText: part.errorText
		};
	}
	/* eslint-enable @typescript-eslint/no-explicit-any */

	function isToolPart(type: string): boolean {
		return type === 'dynamic-tool' || type.startsWith('tool-');
	}
</script>

<div class="flex flex-col gap-2" class:items-end={isUser}>
	{#each message.parts as part, i (i)}
		{#if part.type === 'text' && part.text}
			<div
				class="max-w-[90%] rounded-[var(--radius-md)] px-3 py-2 text-sm whitespace-pre-wrap"
				class:bg-[var(--charcoal)]={isUser}
				class:text-[var(--cream)]={isUser}
				class:bg-[var(--charcoal-06)]={!isUser}
			>
				{part.text}
			</div>
		{:else if part.type === 'reasoning' && part.text}
			<div class="max-w-[90%] text-xs text-[var(--fg-3)] italic">{part.text}</div>
		{:else if isToolPart(part.type)}
			{@const tp = toToolPart(part)}
			{@const Card = cardFor(tp.toolName)}
			<div class="w-full max-w-[95%]">
				<Card part={tp} />
			</div>
		{/if}
	{/each}
</div>
