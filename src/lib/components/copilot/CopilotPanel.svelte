<script lang="ts">
	import { Chat } from '@ai-sdk/svelte';
	import { copilot } from './copilotStore.svelte';
	import Message from './Message.svelte';

	const chat = new Chat({});

	let input = $state('');

	const busy = $derived(chat.status === 'submitted' || chat.status === 'streaming');

	const suggestions = [
		'What are my top performing ads?',
		'Find competitor ads for running shoes',
		'Generate a product ad image'
	];

	// Consume a prompt queued by an inline AI button.
	$effect(() => {
		const queued = copilot.pending;
		if (queued) {
			copilot.consume();
			chat.sendMessage({ text: queued });
		}
	});

	function send(text: string) {
		const value = text.trim();
		if (!value || busy) return;
		chat.sendMessage({ text: value });
		input = '';
	}

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			send(input);
		}
	}
</script>

{#if copilot.open}
	<aside class="flex h-full w-[380px] flex-col border-l border-[var(--charcoal-08)] bg-[var(--card)]">
		<header class="flex items-center gap-2 border-b border-[var(--charcoal-08)] px-4 py-3">
			<span class="grid h-6 w-6 place-items-center rounded bg-[var(--moss)] text-xs font-bold text-[var(--charcoal)]">AI</span>
			<span class="font-[family:var(--font-display)] text-sm font-bold">Copilot</span>
			<button
				class="ml-auto text-[var(--fg-3)] hover:text-[var(--fg-1)]"
				aria-label="Collapse copilot"
				onclick={() => copilot.toggle()}
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
					<path d="M9 18l6-6-6-6" />
				</svg>
			</button>
		</header>

		<div class="flex-1 overflow-y-auto p-4">
			{#if chat.messages.length === 0}
				<div class="space-y-3">
					<p class="text-sm text-[var(--fg-2)]">
						Ask anything about your ads, competitors, or creative ideas.
					</p>
					{#each suggestions as s (s)}
						<button
							class="hairline w-full rounded-[var(--radius-md)] px-3 py-2 text-left text-sm hover:bg-[var(--charcoal-06)]"
							onclick={() => send(s)}
						>
							{s}
						</button>
					{/each}
				</div>
			{:else}
				<div class="space-y-4">
					{#each chat.messages as message (message.id)}
						<Message {message} />
					{/each}
					{#if chat.status === 'submitted'}
						<p class="text-xs text-[var(--fg-3)]">Thinking...</p>
					{/if}
					{#if chat.error}
						<p class="text-sm text-[var(--coral)]">
							Something went wrong. Check that your MCP servers and API key are configured.
						</p>
					{/if}
				</div>
			{/if}
		</div>

		<div class="border-t border-[var(--charcoal-08)] p-3">
			<div class="hairline flex items-end gap-2 rounded-[var(--radius-md)] p-2">
				<textarea
					bind:value={input}
					onkeydown={onKeydown}
					rows="1"
					placeholder="Message the copilot..."
					class="max-h-32 flex-1 resize-none bg-transparent text-sm outline-none"
				></textarea>
				<button
					class="btn-soft-primary"
					disabled={busy || !input.trim()}
					onclick={() => send(input)}
				>
					Send
				</button>
			</div>
		</div>
	</aside>
{:else}
	<button
		class="flex h-full w-12 flex-col items-center gap-3 border-l border-[var(--charcoal-08)] bg-[var(--card)] pt-4 text-[var(--fg-2)] hover:bg-[var(--charcoal-06)]"
		aria-label="Open copilot"
		onclick={() => copilot.toggle()}
	>
		<span class="grid h-7 w-7 place-items-center rounded bg-[var(--moss)] text-xs font-bold text-[var(--charcoal)]">AI</span>
		<span class="text-xs [writing-mode:vertical-rl]">Copilot</span>
	</button>
{/if}
