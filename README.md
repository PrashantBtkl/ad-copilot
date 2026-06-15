# Ad Copilot

An open-source, self-hosted creative command center for performance marketers, a
cheaper alternative to tools like Foreplay and Motion. Ad Copilot connects three
MCP servers and ties them together with an AI copilot:

- **Discovery / Spy** (SpreshApp MCP): search the ad library, track competitor
  brands, browse your swipe file.
- **Creative Analytics** (official Meta Ads MCP): see your top performing creatives
  from your own Meta ad accounts.
- **Creative Studio** (Higgsfield MCP): generate ad-creative images and videos,
  saved to a local library.

Structured app pages give you a real app experience. A persistent copilot panel
adds generative UI: ask a question and tool results render as rich cards.

## Stack

SvelteKit 2 + Svelte 5, Vercel AI SDK, Tailwind v4 + DaisyUI, SQLite (Drizzle),
`adapter-node`. Single-user, self-hosted.

## Getting started

```bash
bun install
cp .env.example .env   # then fill in the values
bun run dev
```

Open http://localhost:5173.

### Environment

All MCP servers are optional, the app boots without them and shows which
integrations are connected on the home page.

| Variable | Purpose |
| --- | --- |
| `AI_PROVIDER` / `AI_MODEL` | LLM provider (`anthropic` or `openai`) and model |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | API key for the chosen provider |
| `SPRESHAPP_MCP_URL` / `SPRESHAPP_MCP_TOKEN` | SpreshApp MCP (Discovery / Spy) |
| `META_ADS_MCP_URL` / `META_ADS_MCP_TOKEN` | Official Meta Ads MCP (Analytics) |
| `HIGGSFIELD_MCP_URL` / `HIGGSFIELD_MCP_TOKEN` | Higgsfield MCP (Studio) |
| `DATABASE_PATH` / `DATA_DIR` | SQLite file and asset storage location |

The Meta Ads and Higgsfield MCPs authenticate over OAuth. For this self-hosted
build, obtain a bearer token via a one-time OAuth handshake and paste it into the
matching `_TOKEN` variable. Meta Ads MCP setup:
https://www.facebook.com/business/help/1456422242197840

The SQLite table is created automatically on first boot, no migration step is
needed. Higgsfield generations are downloaded into `DATA_DIR/generations/`.

## Build

```bash
bun run build
node build
```

## Project layout

```
src/lib/server/mcp/     MCP client layer (config, clients, agent tools)
src/lib/server/ai/      Provider-configurable model + system prompt
src/lib/server/db/      SQLite schema + connection
src/lib/components/     UI: shell, copilot, spy, analytics, cards
src/routes/             Pages + API endpoints
```

### Adding a generative-UI card

1. Create a Svelte component in `src/lib/components/cards/` that takes a
   `CardProps` (`{ part }`).
2. Register it in `src/lib/components/cards/registry.ts` by MCP tool name.

Tools without a registered card fall back to `GenericToolCard`.

## License

MIT, see [LICENSE](./LICENSE).
