<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Notice from '$lib/components/shell/Notice.svelte';
	import InlineAIButton from '$lib/components/ai/InlineAIButton.svelte';
	import type { PageData } from './$types';
	import type { RawAd, AdQueryExpansion } from '$lib/server/spreshapp-api';

	let { data }: { data: PageData } = $props();

	let query = $state('');
	let hasSearched = $state(false);
	let error = $state<string | null>(null);

	let expandLoading = $state(false);
	let expansion = $state<AdQueryExpansion | null>(null);

	let searching = $state(false);
	let searchProgress = $state(0);
	let totalFanout = $state(0);

	let ads = $state<RawAd[]>([]);
	let cursors = $state(new Map<string, string>());

	let playingVideos = $state(new Set<string>());
	let expandedBodies = $state(new Set<string>());

	const progressPct = $derived(totalFanout > 0 ? Math.round((searchProgress / totalFanout) * 100) : 0);

	function adKey(ad: RawAd) {
		return `${ad.ad_archive_id}-${ad.carousel_index}`;
	}

	function daysActive(ad: RawAd): number {
		const nowSec = Math.floor(Date.now() / 1000);
		const end = ad.is_active ? nowSec : ad.end_date || nowSec;
		return Math.max(0, Math.floor((end - ad.start_date) / 86400));
	}

	function domainOf(url: string): string {
		try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
	}

	function toggleBody(key: string) {
		const next = new Set(expandedBodies);
		next.has(key) ? next.delete(key) : next.add(key);
		expandedBodies = next;
	}

	function toggleVideo(key: string) {
		const next = new Set(playingVideos);
		next.has(key) ? next.delete(key) : next.add(key);
		playingVideos = next;
	}

	async function runSearch(fanoutQueries: string[], countries: string[], mediaType: string, cursorMap: Map<string, string> = new Map()) {
		const seenKeys = new Set(ads.map(adKey));
		const newCursors = new Map<string, string>();

		for (const fq of fanoutQueries) {
			const q = fq.trim();
			if (!q) { searchProgress++; continue; }

			try {
				const cursor = cursorMap.get(q);
				const res = await fetch('/api/spreshapp/search', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ query: q, active_status: 'ACTIVE', media_type: mediaType, countries, ...(cursor ? { cursor } : {}) })
				});
				if (res.ok) {
					const data = await res.json();
					for (const ad of data.ads ?? []) {
						const k = adKey(ad);
						if (!seenKeys.has(k)) {
							seenKeys.add(k);
							ads = [...ads, ad];
						}
					}
					if (data.next_cursor) newCursors.set(q, data.next_cursor);
				}
			} catch {
				// skip failed fanout
			}

			searchProgress++;
		}

		cursors = newCursors;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const q = query.trim();
		if (!q) return;

		ads = [];
		error = null;
		hasSearched = true;
		expansion = null;
		searchProgress = 0;
		totalFanout = 0;
		cursors = new Map();
		expandedBodies = new Set();
		playingVideos = new Set();

		expandLoading = true;
		let expandData: AdQueryExpansion;
		try {
			const res = await fetch('/api/spreshapp/expand', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query: q })
			});
			const body = await res.json();
			if (!res.ok) { error = body.error ?? 'Query expansion failed'; return; }
			expandData = body;
			expansion = expandData;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Query expansion failed';
			return;
		} finally {
			expandLoading = false;
		}

		const queries = expandData.fanout_queries ?? [];
		if (queries.length === 0) { error = 'No search queries generated. Try rephrasing.'; return; }

		const countries = expandData.country_code ? [expandData.country_code] : ['ALL'];
		totalFanout = queries.length;
		searchProgress = 0;
		searching = true;

		await runSearch(queries, countries, expandData.media_type || 'ALL');

		searching = false;
	}

	async function loadMore() {
		if (!expansion || cursors.size === 0) return;
		const countries = expansion.country_code ? [expansion.country_code] : ['ALL'];
		totalFanout = cursors.size;
		searchProgress = 0;
		searching = true;
		await runSearch([...cursors.keys()], countries, expansion.media_type || 'ALL', cursors);
		searching = false;
	}

	const aiPrompt = $derived(
		`Look at the ad library results for "${query.trim()}" and summarize the common hooks, angles, and formats. Use ad_search if you need the data.`
	);
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<PageHeader
		eyebrow="Discovery"
		title="Search the ad library"
		description="AI expands your query into multiple searches across the Facebook Ad Library."
	/>

	{#if !data.configured}
		<Notice
			title="SpreshApp is not connected"
			message="Set SPRESHAPP_MCP_URL and SPRESHAPP_MCP_TOKEN in your .env (or Settings) to enable ad library search."
		/>
	{:else}

	<form class="mt-6 flex gap-2" onsubmit={handleSubmit}>
		<input
			bind:value={query}
			placeholder="e.g. performance marketing software, skincare brand, running shoes"
			class="hairline flex-1 rounded-[var(--radius-md)] bg-[var(--card)] px-4 py-2.5 font-[family:var(--font-mono)] text-sm outline-none focus:shadow-[inset_0_0_0_1px_var(--charcoal-18)]"
		/>
		<button class="btn-soft-primary flex items-center gap-2" disabled={expandLoading || searching || !query.trim()}>
			{#if expandLoading || searching}
				<span class="loading loading-xs loading-spinner"></span>
			{/if}
			Search
		</button>
	</form>

	<div class="mt-6">

		{#if error}
			<Notice kind="error" title="Search failed" message={error} />

		{:else if expandLoading}
			<div class="hairline flex items-center gap-3 rounded-[var(--radius)] bg-[var(--card)] px-5 py-4">
				<span class="loading loading-sm loading-spinner text-[var(--charcoal-55)]"></span>
				<span class="animate-pulse font-[family:var(--font-mono)] text-xs font-bold uppercase tracking-wider text-[var(--fg-3)]">
					AI analyzing query...
				</span>
			</div>

		{:else}

			<!-- Expansion context + progress bar -->
			{#if expansion && (searching || ads.length > 0)}
				<div class="hairline mb-6 rounded-[var(--radius)] bg-[var(--card)] p-4">
					<div class="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-[family:var(--font-mono)] text-xs">
						<span class="text-[var(--fg-3)] uppercase">Expanded</span>
						<span class="font-bold text-[var(--fg-1)]">{expansion.core_entity}</span>
						{#if expansion.audience}
							<span class="text-[var(--fg-3)]">for {expansion.audience}</span>
						{/if}
						{#if expansion.country_code}
							<span class="rounded-[var(--radius-sm)] border border-[var(--charcoal-12)] px-1.5 py-0.5 font-bold uppercase text-[var(--fg-1)]">
								{expansion.country_code}
							</span>
						{/if}
						{#if !searching}
							<span class="ml-auto text-[var(--fg-3)]">
								{totalFanout} quer{totalFanout !== 1 ? 'ies' : 'y'} · {ads.length} ads
							</span>
						{/if}
					</div>
					{#if searching}
						<div class="h-1.5 w-full rounded-full bg-[var(--charcoal-06)]">
							<div
								class="h-full rounded-full bg-[var(--moss)] transition-all duration-300"
								style="width: {progressPct}%"
							></div>
						</div>
						<p class="mt-1.5 font-[family:var(--font-mono)] text-xs text-[var(--fg-3)]">
							Searching {searchProgress} / {totalFanout} queries...
						</p>
					{/if}
				</div>
			{/if}

			<!-- Skeleton while loading with no results yet -->
			{#if searching && ads.length === 0}
				<div class="columns-1 gap-5 sm:columns-2 lg:columns-4">
					{#each Array(8) as _, i (i)}
						<div class="hairline mb-5 break-inside-avoid rounded-[var(--radius)] bg-[var(--card)]">
							<div class="h-52 animate-pulse rounded-t-[var(--radius)] bg-[var(--charcoal-06)]"></div>
							<div class="space-y-2 p-3">
								<div class="h-3 w-2/3 animate-pulse rounded bg-[var(--charcoal-06)]"></div>
								<div class="h-3 w-full animate-pulse rounded bg-[var(--charcoal-06)]"></div>
								<div class="h-3 w-5/6 animate-pulse rounded bg-[var(--charcoal-06)]"></div>
							</div>
						</div>
					{/each}
				</div>

			<!-- Results -->
			{:else if ads.length > 0}
				<div class="mb-3 flex items-center justify-between">
					<p class="font-[family:var(--font-mono)] text-sm text-[var(--fg-2)]">{ads.length} ads</p>
					<InlineAIButton size="md" label="Summarize patterns" prompt={aiPrompt} />
				</div>

				<div class="columns-1 gap-5 sm:columns-2 lg:columns-4">
					{#each ads as ad (adKey(ad))}
						{@const key = adKey(ad)}
						{@const isPlaying = playingVideos.has(key)}
						{@const isBodyExpanded = expandedBodies.has(key)}
						{@const days = daysActive(ad)}

						<div class="hairline mb-5 break-inside-avoid rounded-[var(--radius)] bg-[var(--card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]">

							<!-- Brand row -->
							<div class="flex items-center gap-2 border-b border-[var(--charcoal-08)] px-3 py-2">
								{#if ad.page_profile_image}
									<img src={ad.page_profile_image} alt={ad.page_name} class="h-7 w-7 shrink-0 rounded-full object-cover" />
								{:else}
									<div class="h-7 w-7 shrink-0 rounded-full bg-[var(--charcoal-06)]"></div>
								{/if}
								<span class="truncate font-[family:var(--font-mono)] text-xs font-bold text-[var(--fg-1)]">
									{ad.page_name || 'Unknown Page'}
								</span>
							</div>

							<!-- Status row -->
							{#if ad.start_date}
								<div class="flex items-center gap-1.5 border-b border-[var(--charcoal-08)] px-3 py-1.5">
									<span class="h-1.5 w-1.5 shrink-0 rounded-full {ad.is_active ? 'bg-green-400' : 'bg-[var(--charcoal-18)]'}"></span>
									<span class="font-[family:var(--font-mono)] text-xs text-[var(--fg-3)]">
										{days} day{days !== 1 ? 's' : ''} {ad.is_active ? 'active' : 'ran'}
									</span>
								</div>
							{/if}

							<!-- Media -->
							{#if ad.display_format === 'VIDEO' && ad.video_hd_url}
								<div class="border-b border-[var(--charcoal-08)]">
									{#if isPlaying}
										<!-- svelte-ignore a11y_media_has_caption -->
										<video
											src={ad.video_hd_url}
											poster={ad.video_preview_image_url || undefined}
											autoplay
											controls
											class="w-full"
											onended={() => toggleVideo(key)}
										></video>
									{:else}
										<button onclick={() => toggleVideo(key)} class="group relative block w-full" aria-label="Play video">
											{#if ad.video_preview_image_url}
												<img src={ad.video_preview_image_url} alt="Video preview" class="w-full object-cover" />
											{:else}
												<div class="flex h-48 items-center justify-center bg-[var(--charcoal-06)]">
													<svg class="h-10 w-10 text-[var(--charcoal-55)]" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
												</div>
											{/if}
											<div class="absolute inset-0 flex items-center justify-center bg-black/20 transition-all group-hover:bg-black/40">
												<div class="flex h-12 w-12 items-center justify-center rounded-full bg-white/80">
													<svg class="h-6 w-6 text-[var(--charcoal)] ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
												</div>
											</div>
										</button>
									{/if}
								</div>
							{:else if ad.original_image_url}
								<div class="border-b border-[var(--charcoal-08)]">
									<img src={ad.original_image_url} alt={ad.title || ad.body_text || 'Ad'} class="w-full object-cover" loading="lazy" />
								</div>
							{/if}

							<!-- Text content -->
							<div class="p-3">
								{#if ad.title}
									<p class="mb-1.5 font-[family:var(--font-display)] text-sm font-bold leading-snug text-[var(--fg-1)]">
										{ad.title}
									</p>
								{/if}

								{#if ad.body_text}
									<button onclick={() => toggleBody(key)} class="mb-3 w-full text-left">
										<p class="font-[family:var(--font-mono)] text-xs leading-relaxed text-[var(--fg-2)] {isBodyExpanded ? '' : 'line-clamp-3'}">
											{ad.body_text}
										</p>
										<span class="mt-1 block font-[family:var(--font-mono)] text-[10px] font-bold uppercase tracking-wide text-[var(--fg-3)]">
											{isBodyExpanded ? 'Show less' : 'Show more'}
										</span>
									</button>
								{/if}

								<div class="flex items-center justify-between gap-2 pt-1">
									{#if ad.cta && ad.landing_page}
										<a
											href={ad.landing_page}
											target="_blank"
											rel="noopener noreferrer"
											class="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--charcoal-12)] px-3 py-1.5 font-[family:var(--font-mono)] text-xs font-bold text-[var(--fg-1)] transition-opacity hover:opacity-70"
										>
											{ad.cta}
											<svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
										</a>
									{:else if ad.landing_page}
										<a
											href={ad.landing_page}
											target="_blank"
											rel="noopener noreferrer"
											class="truncate font-[family:var(--font-mono)] text-xs text-[var(--fg-3)] underline underline-offset-2 hover:opacity-70"
										>
											{domainOf(ad.landing_page)}
										</a>
									{:else}
										<span></span>
									{/if}

									<a
										href="https://www.facebook.com/ads/library/?id={ad.ad_archive_id}"
										target="_blank"
										rel="noopener noreferrer"
										class="font-[family:var(--font-mono)] text-[10px] text-[var(--fg-3)] underline underline-offset-2 hover:opacity-70 shrink-0"
									>
										Library
									</a>
								</div>
							</div>
						</div>
					{/each}
				</div>

				<!-- Load more -->
				{#if searching}
					<div class="mt-4 flex items-center justify-center gap-2 font-[family:var(--font-mono)] text-xs text-[var(--fg-3)]">
						<span class="loading loading-xs loading-spinner"></span>
						More results loading...
					</div>
				{:else if cursors.size > 0}
					<div class="mt-6 flex justify-center">
						<button onclick={loadMore} class="btn-soft-primary">Load more</button>
					</div>
				{/if}

			<!-- Empty state -->
			{:else if hasSearched && !expandLoading && !searching}
				<div class="hairline rounded-[var(--radius)] bg-[var(--card)] p-12 text-center">
					<p class="font-[family:var(--font-mono)] text-sm text-[var(--fg-3)]">No ads found. Try a different description.</p>
				</div>

			<!-- Idle state -->
			{:else if !hasSearched}
				<p class="py-12 text-center font-[family:var(--font-mono)] text-sm text-[var(--fg-3)]">
					Enter a keyword above to search the ad library.
				</p>
			{/if}

		{/if}
	</div>
	{/if}
</div>
