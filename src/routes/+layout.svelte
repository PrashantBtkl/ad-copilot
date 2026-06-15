<script lang="ts">
	import '../app.css';
	import Sidebar from '$lib/components/shell/Sidebar.svelte';
	import CopilotPanel from '$lib/components/copilot/CopilotPanel.svelte';

	let { children } = $props();
</script>

<div class="flex h-screen overflow-hidden bg-[var(--bg-page)]">
	<Sidebar />
	<main class="flex-1 overflow-y-auto">
		{@render children()}
	</main>
	<CopilotPanel />
</div>
