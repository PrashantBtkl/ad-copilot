<script lang="ts">
	let {
		kind = 'info',
		title,
		message
	}: { kind?: 'info' | 'error'; title: string; message?: string } = $props();
</script>

<div
	class="hairline rounded-[var(--radius-lg)] p-4"
	style="background: {kind === 'error' ? 'var(--coral-tint)' : 'var(--sand-tint)'};"
>
	<p class="text-sm font-bold">{title}</p>
	{#if message}
		<p class="mt-1 text-sm text-[var(--fg-2)]">{message}</p>
	{/if}
</div>
