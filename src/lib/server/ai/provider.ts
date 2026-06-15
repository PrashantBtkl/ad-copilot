import { getSetting } from '$lib/server/settings';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { LanguageModel } from 'ai';

/** Resolves the chat model. DB settings take priority over env vars. */
export function getModel(): LanguageModel {
	const provider = (getSetting('ai_provider') ?? 'anthropic').toLowerCase();
	const model = getSetting('ai_model');

	switch (provider) {
		case 'openai': {
			const openai = createOpenAI({ apiKey: getSetting('openai_api_key') });
			return openai(model ?? 'gpt-4o');
		}
		case 'openrouter': {
			const openrouter = createOpenAI({
				apiKey: getSetting('openrouter_api_key'),
				baseURL: 'https://openrouter.ai/api/v1'
			});
			return openrouter(model ?? 'openai/gpt-4o');
		}
		case 'gemini': {
			const google = createGoogleGenerativeAI({ apiKey: getSetting('gemini_api_key') });
			return google(model ?? 'gemini-2.0-flash');
		}
		default: {
			const anthropic = createAnthropic({ apiKey: getSetting('anthropic_api_key') });
			return anthropic(model ?? 'claude-sonnet-4-6');
		}
	}
}
