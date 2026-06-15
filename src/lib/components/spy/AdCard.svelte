<script lang="ts">
	import type { AdView } from '$lib/ads';
	import InlineAIButton from '$lib/components/ai/InlineAIButton.svelte';

	let { ad, compact = false }: { ad: AdView; compact?: boolean } = $props();

	const aiPrompt = $derived(
		`Analyze this Facebook ad (archive id ${ad.id}${ad.pageName ? `, from ${ad.pageName}` : ''}). ` +
			`Use ad_analyze to break down its messaging angle, hook, and winning elements.`
	);
</script>

<div class="group soft-card flex flex-col overflow-hidden">
	<div class="relative aspect-[4/5] overflow-hidden bg-[var(--charcoal-06)]">
		{#if ad.isVideo && ad.videoUrl}
			<!-- svelte-ignore a11y_media_has_caption -->
			<video
				src={ad.videoUrl}
				poster={ad.imageUrl}
				muted
				loop
				playsinline
				preload="metadata"
				class="h-full w-full object-cover"
				onmouseenter={(e) => (e.currentTarget as HTMLVideoElement).play()}
				onmouseleave={(e) => (e.currentTarget as HTMLVideoElement).pause()}
			></video>
		{:else if ad.imageUrl}
			<img
				src={ad.imageUrl}
				alt={ad.pageName ?? 'Ad creative'}
				loading="lazy"
				class="h-full w-full object-cover"
			/>
		{:else}
			<div class="grid h-full w-full place-items-center text-xs text-[var(--fg-3)]">
				No preview
			</div>
		{/if}
		{#if ad.format}
			<span
				class="absolute top-2 left-2 rounded-[var(--radius-sm)] bg-[var(--charcoal)] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[var(--cream)] uppercase"
			>
				{ad.format}
			</span>
		{/if}
	</div>

	<div class="flex flex-1 flex-col gap-2 p-3">
		{#if ad.pageName}
			<p class="truncate text-sm font-bold">{ad.pageName}</p>
		{/if}
		{#if ad.bodyText && !compact}
			<p class="line-clamp-3 text-xs text-[var(--fg-2)]">{ad.bodyText}</p>
		{/if}
		<div class="mt-auto flex items-center gap-2 pt-1">
			{#if ad.cta}
				<span class="rounded-[var(--radius-sm)] bg-[var(--sage-tint)] px-1.5 py-0.5 text-[10px] font-bold">
					{ad.cta}
				</span>
			{/if}
			{#if ad.publicUrl}
				<a
					href={ad.publicUrl}
					target="_blank"
					rel="noreferrer"
					class="text-[10px] text-[var(--fg-3)] underline hover:text-[var(--fg-1)]"
				>
					Library
				</a>
			{/if}
			<div class="ml-auto">
				<InlineAIButton prompt={aiPrompt} />
			</div>
		</div>
	</div>
</div>
