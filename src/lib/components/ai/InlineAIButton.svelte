<script lang="ts">
	import { copilot } from '$lib/components/copilot/copilotStore.svelte';

	let {
		prompt,
		label = 'Ask AI',
		size = 'sm'
	}: { prompt: string; label?: string; size?: 'sm' | 'md' } = $props();
</script>

<button
	type="button"
	class="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--moss-tint)] font-[family:var(--font-mono)] font-bold text-[var(--charcoal)] transition-colors hover:bg-[var(--moss)]"
	class:px-2={size === 'sm'}
	class:py-1={size === 'sm'}
	class:text-xs={size === 'sm'}
	class:px-3={size === 'md'}
	class:py-1.5={size === 'md'}
	class:text-sm={size === 'md'}
	onclick={() => copilot.ask(prompt)}
>
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
		<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
	</svg>
	{label}
</button>
