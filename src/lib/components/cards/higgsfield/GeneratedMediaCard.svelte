<script lang="ts">
	import type { CardProps } from '../types';
	import CardShell from '../CardShell.svelte';

	let { part }: CardProps = $props();

	const loading = $derived(part.state === 'input-streaming' || part.state === 'input-available');

	/* eslint-disable @typescript-eslint/no-explicit-any */
	function findMediaUrl(node: any): string | null {
		if (typeof node === 'string') {
			return /^https?:\/\/\S+\.(png|jpe?g|webp|gif|mp4|webm|mov)/i.test(node) ? node : null;
		}
		if (Array.isArray(node)) {
			for (const item of node) {
				const found = findMediaUrl(item);
				if (found) return found;
			}
		} else if (node && typeof node === 'object') {
			for (const v of Object.values(node)) {
				const found = findMediaUrl(v);
				if (found) return found;
			}
		}
		return null;
	}
	/* eslint-enable @typescript-eslint/no-explicit-any */

	const url = $derived(part.output !== undefined ? findMediaUrl(part.output) : null);
	const isVideo = $derived(!!url && /\.(mp4|webm|mov)/i.test(url));
</script>

<CardShell
	title="Creative"
	tint="var(--sand-tint)"
	{loading}
	error={part.state === 'output-error' ? (part.errorText ?? 'Generation failed') : undefined}
>
	{#if url}
		<div class="overflow-hidden rounded-[var(--radius-md)]">
			{#if isVideo}
				<!-- svelte-ignore a11y_media_has_caption -->
				<video src={url} controls class="w-full"></video>
			{:else}
				<img src={url} alt="Generated creative" class="w-full" />
			{/if}
		</div>
		<a href="/studio" class="mt-2 inline-block text-xs text-[var(--fg-3)] underline">
			Open Creative Studio
		</a>
	{:else}
		<p class="text-sm text-[var(--fg-3)]">
			Generation in progress. Check the Creative Studio for the finished asset.
		</p>
	{/if}
</CardShell>
