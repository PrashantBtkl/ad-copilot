<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Notice from '$lib/components/shell/Notice.svelte';
	import type { PageData } from './$types';
	import type { PageResult } from '$lib/server/spreshapp-api';

	let { data }: { data: PageData } = $props();

	let query = $state('');
	let results = $state<PageResult[]>([]);
	let loading = $state(false);
	let error = $state<string | null>(null);
	let searched = $state(false);
	let searchTimer: ReturnType<typeof setTimeout>;

	function onInput() {
		clearTimeout(searchTimer);
		results = [];
		error = null;
		if (query.trim().length < 2) {
			loading = false;
			searched = false;
			return;
		}
		loading = true;
		searched = true;
		searchTimer = setTimeout(async () => {
			try {
				const res = await fetch(`/api/brand-search?q=${encodeURIComponent(query.trim())}`);
				const json = await res.json();
				if (!res.ok) {
					error = json.error ?? 'Search failed';
					results = [];
				} else {
					results = json.pages ?? [];
				}
			} catch {
				error = 'Search failed';
				results = [];
			} finally {
				loading = false;
			}
		}, 300);
	}

	function fmtLikes(n?: number): string {
		if (!n) return '';
		if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M likes`;
		if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K likes`;
		return `${n} likes`;
	}

	function fmtCount(n: number | null): string {
		if (n == null) return '...';
		if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
		if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
		return String(n);
	}
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<PageHeader
		eyebrow="Competitors"
		title="Track competitor brands"
		description="Find a brand's Facebook page, then open it to study the ads it is actively running."
	/>

	{#if !data.configured}
		<div class="mt-6">
			<Notice
				title="SpreshApp is not connected"
				message="Go to Settings and add your SpreshApp MCP URL and token to search for competitor brands."
			/>
		</div>
	{:else}
		<div class="mt-6">
			<input
				bind:value={query}
				oninput={onInput}
				placeholder="Brand name, e.g. Gymshark, Notion, Allbirds"
				class="hairline w-full rounded-[var(--radius-md)] bg-[var(--card)] px-4 py-2.5 text-sm outline-none focus:shadow-[inset_0_0_0_1px_var(--charcoal-18)]"
			/>
		</div>

		<div class="mt-6">
			{#if error}
				<Notice kind="error" title="Search failed" message={error} />
			{:else if loading}
				<p class="py-12 text-center text-sm text-[var(--fg-3)]">Searching for brands...</p>
			{:else if searched}
				{#if results.length > 0}
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{#each results as brand (brand.page_id)}
							<a href="/competitors/{brand.page_id}" class="soft-card flex items-center gap-3 p-4">
								{#if brand.image_uri}
									<img src={brand.image_uri} alt={brand.name} class="h-12 w-12 rounded-full object-cover" />
								{:else}
									<div class="grid h-12 w-12 place-items-center rounded-full bg-[var(--charcoal-06)] text-sm font-bold">
										{brand.name.charAt(0)}
									</div>
								{/if}
								<div class="min-w-0">
									<p class="truncate text-sm font-bold">{brand.name}</p>
									<p class="truncate text-xs text-[var(--fg-3)]">
										{[brand.category, fmtLikes(brand.likes)].filter(Boolean).join(' / ')}
									</p>
								</div>
							</a>
						{/each}
					</div>
				{:else if query.trim().length >= 2}
					<p class="py-12 text-center text-sm text-[var(--fg-3)]">No brands found.</p>
				{/if}
			{:else if data.followedBrands.length > 0}
				<div>
					<p class="eyebrow mb-3">Following</p>
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{#each data.followedBrands as brand (brand.page_id)}
							<a href="/competitors/{brand.page_id}" class="soft-card block p-4">
								<div class="flex items-center gap-3">
									{#if brand.page_image_url}
										<img src={brand.page_image_url} alt={brand.page_name ?? brand.page_id} class="h-10 w-10 rounded-full object-cover" />
									{:else}
										<div class="grid h-10 w-10 place-items-center rounded-full bg-[var(--charcoal-06)] text-sm font-bold">
											{(brand.page_name ?? brand.page_id).charAt(0)}
										</div>
									{/if}
									<p class="truncate text-sm font-bold">{brand.page_name ?? brand.page_id}</p>
								</div>
								<div class="mt-3 flex divide-x divide-[var(--charcoal-08)]">
									{#each [{ label: 'Total', n: brand.total_active_ads }, { label: 'Video', n: brand.total_video_ads }, { label: 'Image', n: brand.total_image_ads }] as stat (stat.label)}
										<div class="flex-1 px-3 text-center first:pl-0 last:pr-0">
											<p class="text-base font-bold">{fmtCount(stat.n)}</p>
											<p class="eyebrow text-[9px]">{stat.label}</p>
										</div>
									{/each}
								</div>
							</a>
						{/each}
					</div>
				</div>
			{:else}
				<p class="py-12 text-center text-sm text-[var(--fg-3)]">
					Search a brand name to start tracking competitors.
				</p>
			{/if}
		</div>
	{/if}
</div>
