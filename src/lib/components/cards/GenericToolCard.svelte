<script lang="ts">
	import type { CardProps } from './types';
	import CardShell from './CardShell.svelte';

	let { part }: CardProps = $props();

	const loading = $derived(part.state === 'input-streaming' || part.state === 'input-available');
	const isError = $derived(part.state === 'output-error');

	function pretty(value: unknown): string {
		if (value == null) return '';
		if (typeof value === 'string') return value;
		try {
			return JSON.stringify(value, null, 2);
		} catch {
			return String(value);
		}
	}
</script>

<CardShell
	title={part.toolName}
	{loading}
	error={isError ? (part.errorText ?? 'Tool call failed') : undefined}
>
	{#if part.output !== undefined}
		<pre class="max-h-72 overflow-auto rounded-[var(--radius-md)] bg-[var(--charcoal-06)] p-3 text-xs whitespace-pre-wrap">{pretty(part.output)}</pre>
	{:else}
		<p class="text-sm text-[var(--fg-3)]">No output.</p>
	{/if}
</CardShell>
