<script lang="ts">
	import {
		Chart,
		BarController,
		BarElement,
		CategoryScale,
		LinearScale,
		Tooltip
	} from 'chart.js';
	import type { CreativeRow, RankMetric } from '$lib/analytics';

	Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

	let {
		creatives,
		metric = 'spend',
		limit = 8
	}: { creatives: CreativeRow[]; metric?: RankMetric; limit?: number } = $props();

	let canvas: HTMLCanvasElement;

	$effect(() => {
		const rows = creatives.slice(0, limit);
		const chart = new Chart(canvas, {
			type: 'bar',
			data: {
				labels: rows.map((c) => (c.name ?? c.id).slice(0, 18)),
				datasets: [
					{
						label: metric,
						data: rows.map((c) => c[metric] ?? 0),
						backgroundColor: '#c9d67a',
						borderRadius: 4
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { display: false } },
				scales: {
					x: { grid: { display: false }, ticks: { font: { family: 'Space Mono' } } },
					y: { grid: { color: 'rgba(42,39,36,0.06)' }, ticks: { font: { family: 'Space Mono' } } }
				}
			}
		});
		return () => chart.destroy();
	});
</script>

<div class="h-56">
	<canvas bind:this={canvas}></canvas>
</div>
