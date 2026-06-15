<script lang="ts">
	let {
		label,
		value,
		tint = 'var(--card)'
	}: { label: string; value: string; tint?: string } = $props();
</script>

<div class="hairline rounded-[var(--radius-md)] p-4" style="background: {tint};">
	<p class="eyebrow">{label}</p>
	<p class="mt-1 font-[family:var(--font-display)] text-2xl font-bold">{value}</p>
</div>
