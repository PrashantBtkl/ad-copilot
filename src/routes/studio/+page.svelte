<script lang="ts">
	import { onMount } from 'svelte';
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Notice from '$lib/components/shell/Notice.svelte';
	import { assetUrl, isTerminal, type GenerationView } from '$lib/generations';

	let prompt = $state('');
	let type = $state<'image' | 'video'>('image');
	let model = $state('');
	let submitting = $state(false);
	let error = $state<string | null>(null);
	let notConfigured = $state(false);

	let items = $state<GenerationView[]>([]);

	onMount(async () => {
		try {
			const res = await fetch('/api/generations');
			const body = await res.json();
			if (body.ok) {
				items = body.generations;
				for (const g of items) if (!isTerminal(g.status)) poll(g.id);
			}
		} catch {
			/* gallery just stays empty */
		}
	});

	function upsert(g: GenerationView) {
		const i = items.findIndex((x) => x.id === g.id);
		if (i >= 0) items[i] = g;
		else items = [g, ...items];
	}

	async function poll(id: number) {
		for (let attempt = 0; attempt < 60; attempt++) {
			await new Promise((r) => setTimeout(r, 4000));
			try {
				const res = await fetch(`/api/generations/${id}`);
				const body = await res.json();
				if (body.ok) {
					upsert(body.generation);
					if (isTerminal(body.generation.status)) return;
				}
			} catch {
				/* keep polling */
			}
		}
	}

	async function generate() {
		const p = prompt.trim();
		if (!p || submitting) return;
		submitting = true;
		error = null;
		notConfigured = false;
		try {
			const res = await fetch('/api/generations', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ type, prompt: p, model: model.trim() || undefined })
			});
			const body = await res.json();
			if (!body.ok) {
				if (body.notConfigured) notConfigured = true;
				else error = body.error ?? 'Generation failed';
				return;
			}
			upsert(body.generation);
			prompt = '';
			poll(body.generation.id);
		} catch {
			error = 'Generation request failed';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<PageHeader
		eyebrow="Creative Studio"
		title="Generate ad creatives"
		description="Generate images and videos with Higgsfield. Every render is saved to your local library."
	/>

	<div class="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr]">
		<section class="hairline h-fit rounded-[var(--radius-lg)] bg-[var(--card)] p-5">
			<div class="flex gap-1.5">
				{#each ['image', 'video'] as const as t (t)}
					<button
						class="flex-1 rounded-[var(--radius-sm)] py-1.5 text-xs font-bold capitalize transition-colors"
						class:bg-[var(--charcoal)]={type === t}
						class:text-[var(--cream)]={type === t}
						class:bg-[var(--charcoal-06)]={type !== t}
						onclick={() => (type = t)}
					>
						{t}
					</button>
				{/each}
			</div>

			<textarea
				bind:value={prompt}
				rows="4"
				placeholder="Describe the ad creative you want, e.g. a minimalist product shot of a running shoe on a cream background"
				class="hairline mt-3 w-full resize-none rounded-[var(--radius-md)] bg-[var(--card)] p-3 text-sm outline-none"
			></textarea>

			<input
				bind:value={model}
				placeholder="Model (optional)"
				class="hairline mt-2 w-full rounded-[var(--radius-md)] bg-[var(--card)] px-3 py-2 text-sm outline-none"
			/>

			<button
				class="btn-soft-primary mt-3 w-full"
				disabled={submitting || !prompt.trim()}
				onclick={generate}
			>
				{submitting ? 'Starting...' : `Generate ${type}`}
			</button>

			{#if notConfigured}
				<p class="mt-3 text-xs text-[var(--coral)]">
					Higgsfield is not connected. Set HIGGSFIELD_MCP_URL and HIGGSFIELD_MCP_TOKEN in your .env.
				</p>
			{:else if error}
				<p class="mt-3 text-xs text-[var(--coral)]">{error}</p>
			{/if}
		</section>

		<section>
			<h2 class="text-lg">Library</h2>
			<div class="mt-3">
				{#if items.length === 0}
					<Notice title="No generations yet" message="Your generated creatives will appear here." />
				{:else}
					<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
						{#each items as g (g.id)}
							{@const url = assetUrl(g)}
							<div class="soft-card overflow-hidden">
								<div class="relative aspect-square bg-[var(--charcoal-06)]">
									{#if g.status === 'completed' && url}
										{#if g.type === 'video'}
											<!-- svelte-ignore a11y_media_has_caption -->
											<video src={url} controls class="h-full w-full object-cover"></video>
										{:else}
											<img src={url} alt={g.prompt} class="h-full w-full object-cover" />
										{/if}
									{:else if g.status === 'failed'}
										<div class="grid h-full w-full place-items-center text-xs text-[var(--coral)]">
											Failed
										</div>
									{:else}
										<div class="grid h-full w-full place-items-center gap-2 text-xs text-[var(--fg-3)]">
											<span class="h-4 w-4 animate-spin rounded-full border-2 border-[var(--charcoal-18)] border-t-[var(--charcoal)]"></span>
											Generating...
										</div>
									{/if}
								</div>
								<p class="line-clamp-2 p-2 text-xs text-[var(--fg-2)]">{g.prompt}</p>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</section>
	</div>
</div>
