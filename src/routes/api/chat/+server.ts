import { json } from '@sveltejs/kit';
import { streamText, convertToModelMessages, stepCountIs, type UIMessage } from 'ai';
import { getModel } from '$lib/server/ai/provider';
import { systemPrompt } from '$lib/server/ai/system-prompt';
import { getAgentTools } from '$lib/server/mcp/agent-tools';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const { messages }: { messages: UIMessage[] } = await request.json();

	let tools;
	try {
		tools = await getAgentTools();
	} catch (err) {
		console.error('[chat] failed to load MCP tools:', err);
		return json({ error: 'Failed to connect to MCP servers' }, { status: 502 });
	}

	const result = streamText({
		model: getModel(),
		system: systemPrompt,
		messages: await convertToModelMessages(messages),
		tools,
		stopWhen: stepCountIs(10)
	});

	return result.toUIMessageStreamResponse();
};
