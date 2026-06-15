export type ToolState =
	| 'input-streaming'
	| 'input-available'
	| 'output-available'
	| 'output-error';

export interface ToolPart {
	/** MCP tool name, e.g. "ad_search" (the `tool-` prefix stripped). */
	toolName: string;
	state: ToolState;
	input?: unknown;
	output?: unknown;
	errorText?: string;
}

export interface CardProps {
	part: ToolPart;
}
