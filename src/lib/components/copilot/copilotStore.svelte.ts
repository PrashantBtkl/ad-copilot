class CopilotStore {
	open = $state(true);
	/** A prompt queued by an inline AI button, consumed by the panel once. */
	pending = $state<string | null>(null);

	toggle() {
		this.open = !this.open;
	}

	/** Open the panel and queue a prompt to send. */
	ask(prompt: string) {
		this.open = true;
		this.pending = prompt;
	}

	consume(): string | null {
		const p = this.pending;
		this.pending = null;
		return p;
	}
}

export const copilot = new CopilotStore();
