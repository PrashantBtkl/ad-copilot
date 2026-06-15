<script lang="ts">
	import { page } from '$app/state';

	const nav = [
		{ href: '/', label: 'Overview', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
		{ href: '/discovery', label: 'Discovery', icon: 'M21 21l-5.2-5.2M16 10a6 6 0 11-12 0 6 6 0 0112 0z' },
		{ href: '/swipe-file', label: 'Swipe File', icon: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
		{ href: '/competitors', label: 'Competitors', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
		{ href: '/analytics', label: 'Analytics', icon: 'M3 3v18h18M7 16l4-6 4 3 5-8' },
		{ href: '/studio', label: 'Studio', icon: 'M12 2l2.4 7.4H22l-6 4.6L18.4 22 12 17.4 5.6 22 8 14 2 9.4h7.6z' },
		{ href: '/settings', label: 'Settings', icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z' }
	];

	function active(href: string): boolean {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	}
</script>

<aside class="flex h-full w-56 flex-col gap-1 border-r border-[var(--charcoal-08)] bg-[var(--card)] p-4">
	<a href="/" class="mb-6 flex items-center gap-2 px-2">
		<span class="grid h-8 w-8 place-items-center rounded-md bg-[var(--charcoal)] text-[var(--cream)] font-[family:var(--font-display)] font-bold">A</span>
		<span class="font-[family:var(--font-display)] text-base font-bold tracking-tight">Ad Copilot</span>
	</a>

	{#each nav as item (item.href)}
		<a
			href={item.href}
			class="flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors"
			class:bg-[var(--charcoal)]={active(item.href)}
			class:text-[var(--cream)]={active(item.href)}
			class:text-[var(--fg-2)]={!active(item.href)}
			class:hover:bg-[var(--charcoal-06)]={!active(item.href)}
		>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d={item.icon} />
			</svg>
			<span class="font-[family:var(--font-mono)]">{item.label}</span>
		</a>
	{/each}

	<div class="mt-auto px-2 pt-4">
		<p class="eyebrow">Open source</p>
		<p class="mt-1 text-xs text-[var(--fg-3)]">Foreplay alternative</p>
	</div>
</aside>
