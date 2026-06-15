<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const MODELS: Record<string, { value: string; label: string }[]> = {
		anthropic: [
			{ value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 (recommended)' },
			{ value: 'claude-opus-4-7', label: 'Claude Opus 4.7' },
			{ value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
			{ value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
			{ value: 'claude-3-5-haiku-20241022', label: 'Claude 3.5 Haiku' }
		],
		openai: [
			{ value: 'gpt-4o', label: 'GPT-4o (recommended)' },
			{ value: 'gpt-4o-mini', label: 'GPT-4o mini' },
			{ value: 'gpt-4.1', label: 'GPT-4.1' },
			{ value: 'gpt-4.1-mini', label: 'GPT-4.1 mini' },
			{ value: 'o4-mini', label: 'o4-mini' },
			{ value: 'o3', label: 'o3' }
		],
		openrouter: [
			{ value: 'openai/gpt-4o', label: 'OpenAI: GPT-4o (recommended)' },
			{ value: 'openai/gpt-4.1', label: 'OpenAI: GPT-4.1' },
			{ value: 'anthropic/claude-sonnet-4-5', label: 'Anthropic: Claude Sonnet 4.5' },
			{ value: 'anthropic/claude-opus-4-5', label: 'Anthropic: Claude Opus 4.5' },
			{ value: 'google/gemini-2.5-flash', label: 'Google: Gemini 2.5 Flash' },
			{ value: 'google/gemini-2.5-pro', label: 'Google: Gemini 2.5 Pro' },
			{ value: 'meta-llama/llama-3.3-70b-instruct', label: 'Meta: Llama 3.3 70B' },
			{ value: 'deepseek/deepseek-r1', label: 'DeepSeek: R1' }
		],
		gemini: [
			{ value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (recommended)' },
			{ value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
			{ value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
			{ value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' }
		]
	};

	// Use untrack to take a one-time snapshot of prop values for state initialization.
	// This is intentional: the settings form initializes once from DB values.
	const init = untrack(() => {
		const p = data.settings.ai_provider ?? 'anthropic';
		const saved = data.settings.ai_model ?? '';
		const ms = MODELS[p] ?? MODELS.anthropic;
		const inList = ms.some((m) => m.value === saved);
		return {
			provider: p,
			modelSel: saved && !inList ? 'custom' : (saved || (ms[0]?.value ?? '')),
			modelCustom: saved && !inList ? saved : ''
		};
	});

	let provider = $state(init.provider);
	const models = $derived(MODELS[provider] ?? MODELS.anthropic);
	let modelSel = $state(init.modelSel);
	let modelCustom = $state(init.modelCustom);

	// When provider changes, reset model to the first option for that provider
	function onProviderChange() {
		modelSel = MODELS[provider]?.[0]?.value ?? '';
		modelCustom = '';
	}

	const finalModel = $derived(modelSel === 'custom' ? modelCustom : modelSel);

	const INPUT_CLASS =
		'w-full rounded-[var(--radius-sm)] border border-[var(--charcoal-12)] bg-[var(--bg-page)] px-3 py-2 font-[family:var(--font-mono)] text-sm focus:border-[var(--accent)] focus:outline-none';
</script>

<div class="mx-auto max-w-2xl px-8 py-10">
	<PageHeader
		eyebrow="Configuration"
		title="Settings"
		description="Configure your AI provider and optional integrations. Settings saved here override environment variables."
	/>

	{#if !data.configured}
		<div class="mt-4 rounded-[var(--radius)] border border-[var(--coral)] bg-[var(--coral-tint)] px-4 py-3 text-sm text-[var(--fg-1)]">
			An AI API key is required before you can use Ad Copilot. Fill in the AI provider section below to get started.
		</div>
	{/if}

	{#if form?.success && !form?.configured}
		<div class="mt-4 rounded-[var(--radius)] border border-[var(--coral)] bg-[var(--coral-tint)] px-4 py-3 text-sm">
			Settings saved, but no valid AI API key was found. Enter an API key below.
		</div>
	{/if}

	<form method="POST" action="?/save" use:enhance class="mt-8 space-y-8">

		<!-- AI Provider (required) -->
		<section class="hairline rounded-[var(--radius)] bg-[var(--card)] p-6">
			<div class="mb-4 flex items-center gap-2">
				<h2 class="text-base font-[family:var(--font-display)] font-bold">AI provider</h2>
				<span class="rounded-[var(--radius-sm)] bg-[var(--coral-tint)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--fg-2)]">Required</span>
			</div>

			<div class="space-y-4">
				<!-- Provider -->
				<div>
					<label class="eyebrow mb-1 block" for="ai_provider">Provider</label>
					<select
						id="ai_provider"
						name="ai_provider"
						bind:value={provider}
						onchange={onProviderChange}
						class={INPUT_CLASS}
					>
						<option value="anthropic">Anthropic (Claude)</option>
						<option value="openai">OpenAI</option>
						<option value="openrouter">OpenRouter</option>
						<option value="gemini">Google Gemini</option>
					</select>
				</div>

				<!-- API key inputs: all stay in the DOM so saved values are preserved on submit.
				     Only the active provider's input is visible. -->
				<div class:hidden={provider !== 'anthropic'}>
					<label class="eyebrow mb-1 block" for="anthropic_api_key">Anthropic API key</label>
					<input
						type="password"
						id="anthropic_api_key"
						name="anthropic_api_key"
						value={data.settings.anthropic_api_key ?? ''}
						placeholder="sk-ant-..."
						class={INPUT_CLASS}
					/>
				</div>

				<div class:hidden={provider !== 'openai'}>
					<label class="eyebrow mb-1 block" for="openai_api_key">OpenAI API key</label>
					<input
						type="password"
						id="openai_api_key"
						name="openai_api_key"
						value={data.settings.openai_api_key ?? ''}
						placeholder="sk-..."
						class={INPUT_CLASS}
					/>
				</div>

				<div class:hidden={provider !== 'openrouter'}>
					<label class="eyebrow mb-1 block" for="openrouter_api_key">OpenRouter API key</label>
					<input
						type="password"
						id="openrouter_api_key"
						name="openrouter_api_key"
						value={data.settings.openrouter_api_key ?? ''}
						placeholder="sk-or-..."
						class={INPUT_CLASS}
					/>
				</div>

				<div class:hidden={provider !== 'gemini'}>
					<label class="eyebrow mb-1 block" for="gemini_api_key">Gemini API key</label>
					<input
						type="password"
						id="gemini_api_key"
						name="gemini_api_key"
						value={data.settings.gemini_api_key ?? ''}
						placeholder="AIza..."
						class={INPUT_CLASS}
					/>
				</div>

				<!-- Model: dropdown + optional custom override -->
				<div>
					<label class="eyebrow mb-1 block" for="ai_model_sel">Model</label>
					<select id="ai_model_sel" bind:value={modelSel} class={INPUT_CLASS}>
						{#each models as m (m.value)}
							<option value={m.value}>{m.label}</option>
						{/each}
						<option value="custom">Custom model ID...</option>
					</select>
					{#if modelSel === 'custom'}
						<input
							type="text"
							bind:value={modelCustom}
							placeholder="e.g. claude-3-opus-20240229"
							class="{INPUT_CLASS} mt-2"
						/>
					{/if}
					<!-- Hidden input carries the final model value for form submission -->
					<input type="hidden" name="ai_model" value={finalModel} />
				</div>
			</div>
		</section>

		<!-- SpreshApp -->
		<section class="hairline rounded-[var(--radius)] bg-[var(--card)] p-6">
			<div class="mb-4 flex items-center gap-2">
				<h2 class="text-base font-[family:var(--font-display)] font-bold">SpreshApp</h2>
				<span class="rounded-[var(--radius-sm)] bg-[var(--charcoal-06)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--fg-3)]">Optional</span>
			</div>
			<p class="mb-4 text-xs text-[var(--fg-3)]">Enables Discovery and Competitors. Get your MCP URL and token from the SpreshApp dashboard.</p>

			<div class="space-y-4">
				<div>
					<label class="eyebrow mb-1 block" for="spreshapp_mcp_url">MCP URL</label>
					<input
						type="text"
						id="spreshapp_mcp_url"
						name="spreshapp_mcp_url"
						value={data.settings.spreshapp_mcp_url ?? ''}
						placeholder="https://api.spreshapp.com/mcp"
						class={INPUT_CLASS}
					/>
				</div>
				<div>
					<label class="eyebrow mb-1 block" for="spreshapp_mcp_token">MCP token</label>
					<input
						type="password"
						id="spreshapp_mcp_token"
						name="spreshapp_mcp_token"
						value={data.settings.spreshapp_mcp_token ?? ''}
						placeholder="Bearer token"
						class={INPUT_CLASS}
					/>
				</div>
			</div>
		</section>

		<!-- Meta Ads -->
		<section class="hairline rounded-[var(--radius)] bg-[var(--card)] p-6">
			<div class="mb-4 flex items-center gap-2">
				<h2 class="text-base font-[family:var(--font-display)] font-bold">Meta Ads</h2>
				<span class="rounded-[var(--radius-sm)] bg-[var(--charcoal-06)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--fg-3)]">Optional</span>
			</div>
			<p class="mb-4 text-xs text-[var(--fg-3)]">Enables Analytics. Use a long-lived user access token with ads_read and read_insights permissions.</p>

			<div class="space-y-4">
				<div>
					<label class="eyebrow mb-1 block" for="meta_access_token">Access token</label>
					<input
						type="password"
						id="meta_access_token"
						name="meta_access_token"
						value={data.settings.meta_access_token ?? ''}
						placeholder="EAAxxxxxxx..."
						class={INPUT_CLASS}
					/>
				</div>
				<div>
					<label class="eyebrow mb-1 block" for="meta_ad_account_id">Ad account ID</label>
					<input
						type="text"
						id="meta_ad_account_id"
						name="meta_ad_account_id"
						value={data.settings.meta_ad_account_id ?? ''}
						placeholder="act_123456789"
						class={INPUT_CLASS}
					/>
				</div>
			</div>
		</section>

		<!-- Higgsfield -->
		<section class="hairline rounded-[var(--radius)] bg-[var(--card)] p-6">
			<div class="mb-4 flex items-center gap-2">
				<h2 class="text-base font-[family:var(--font-display)] font-bold">Higgsfield</h2>
				<span class="rounded-[var(--radius-sm)] bg-[var(--charcoal-06)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--fg-3)]">Optional</span>
			</div>
			<p class="mb-4 text-xs text-[var(--fg-3)]">Enables Studio (image and video generation).</p>

			<div class="space-y-4">
				<div>
					<label class="eyebrow mb-1 block" for="higgsfield_mcp_url">MCP URL</label>
					<input
						type="text"
						id="higgsfield_mcp_url"
						name="higgsfield_mcp_url"
						value={data.settings.higgsfield_mcp_url ?? ''}
						placeholder="https://mcp.higgsfield.ai"
						class={INPUT_CLASS}
					/>
				</div>
				<div>
					<label class="eyebrow mb-1 block" for="higgsfield_mcp_token">MCP token</label>
					<input
						type="password"
						id="higgsfield_mcp_token"
						name="higgsfield_mcp_token"
						value={data.settings.higgsfield_mcp_token ?? ''}
						placeholder="Bearer token"
						class={INPUT_CLASS}
					/>
				</div>
			</div>
		</section>

		<div class="flex items-center justify-between">
			<p class="text-xs text-[var(--fg-3)]">Stored in your local SQLite database. Override with environment variables.</p>
			<button type="submit" class="btn-soft-primary">Save settings</button>
		</div>

	</form>
</div>
