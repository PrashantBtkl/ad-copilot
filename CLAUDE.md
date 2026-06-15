# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Project Is

Ad Copilot is a self-hosted SvelteKit app that acts as a creative command center for performance marketers. It connects to three optional MCP servers, SpreshApp (ad discovery/spy), Meta Ads (creative analytics), and Higgsfield (video/image generation), and exposes them through a structured UI and a persistent AI copilot chat panel.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Dev server at http://localhost:5173
bun run build        # Production build
node build           # Run production server
bun run check        # TypeScript + Svelte type check
bun run db:generate  # Regenerate Drizzle migration files (after schema changes)
bun run db:migrate   # Apply pending migrations
```

## Architecture

### Request Flow

Browser pages call two API routes:
- `POST /api/tool` — direct MCP tool call (no LLM), used by structured pages (Discovery, Competitors, Analytics, Swipe File, Studio)
- `POST /api/chat` — streaming LLM agent with tool use (max 10 steps), used by the copilot panel

Both routes load MCP clients from `src/lib/server/mcp/clients.ts`, which reads server URLs and Bearer tokens from env at boot.

### MCP Layer (`src/lib/server/mcp/`)

- `config.ts` — reads env vars and builds `MCPServerConfig[]` for SpreshApp and Higgsfield (Meta uses the CLI, not MCP)
- `clients.ts` — HTTP transport client for MCP; all connections use Bearer token auth
- `agent-tools.ts` — merges all MCP tool schemas into a single AI SDK tool set for the LLM agent, then appends static Meta CLI tools (`meta_get_ad_insights`, `meta_list_campaigns`, `meta_list_ads`)

### Meta Ads CLI (`src/lib/server/meta-cli.ts`)

Spawns the `meta` binary as a subprocess with `--output json --no-input`. Auth via `META_ACCESS_TOKEN` in subprocess env. Account ID comes from `META_AD_ACCOUNT_ID` (no dynamic discovery). Key exports: `isMetaConfigured()`, `fetchMetaAccounts()`, `fetchTopCreatives()`, `runInsights()`, `runListCampaigns()`, `runListAds()`.

### AI Layer (`src/lib/server/ai/`)

- `provider.ts` — factory returning either Anthropic or OpenAI client based on `AI_PROVIDER` env var
- `system-prompt.ts` — copilot instructions: persona, tool use guidelines, markdown output rules

### Generative UI (Card Registry)

Tool results render as rich Svelte cards. The registry maps MCP tool names to components:
- `src/lib/components/cards/registry.ts` — `toolName → SvelteComponent` map
- `src/lib/components/cards/spy/` — SpreshApp cards (ads, brands, folders, tags)
- `src/lib/components/cards/meta/` — Meta Ads cards (top creatives table)
- `src/lib/components/cards/higgsfield/` — Higgsfield cards (generated media)
- Unknown tools fall back to `GenericToolCard`

### Database

SQLite via Drizzle ORM. Single table: `generations` (tracks async video/image generation jobs with status, asset paths, metadata). Auto-created on boot; migrations are rarely needed. WAL mode enabled.

- Schema: `src/lib/server/db/schema.ts`
- Connection: `src/lib/server/db/index.ts`
- Config: `drizzle.config.ts`

### Async Generation (Higgsfield)

`POST /api/generations` starts a job → `src/lib/server/higgsfield.ts` calls MCP → status stored as `processing` in DB → client polls `GET /api/generations/[id]` → background process completes download → status becomes `completed`.

### Data Normalization

Ad/creative data from different MCP servers uses inconsistent key names. Two shared view models handle this:
- `src/lib/ads.ts` — `AdView` and `BrandView` with field-name normalization
- `src/lib/analytics.ts` — `CreativeRow` with metrics extraction and ranking

## Environment Variables

All are optional (app boots with none configured):

```
AI_PROVIDER=anthropic         # or openai
AI_MODEL=claude-sonnet-4-6
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...

SPRESHAPP_MCP_URL=...         # Ad discovery / spy
SPRESHAPP_MCP_TOKEN=...
META_ACCESS_TOKEN=...         # Meta Ads CLI auth (long-lived access token)
META_AD_ACCOUNT_ID=...        # Numeric ad account ID, e.g. act_123456789
HIGGSFIELD_MCP_URL=...        # Video / image generation
HIGGSFIELD_MCP_TOKEN=...

DATABASE_PATH=./ad-copilot.db
DATA_DIR=./data               # Downloaded generated assets
```

Copy `.env.example` to `.env` to get started.

## Key Conventions

- **MCP servers are optional**: check `src/lib/server/mcp/config.ts` — missing env vars produce `null` entries; the app degrades gracefully
- **No hardcoded tool names in UI logic**: always go through `cards/registry.ts`; add new cards there
- **Meta Ads uses CLI, not MCP**: `meta-cli.ts` spawns the `meta` subprocess; account ID comes from env, not dynamic discovery
- **Svelte 5 runes syntax**: use `$state`, `$derived`, `$effect`, not Svelte 4 stores or reactive blocks
- **Writing style**: no em dashes (--) anywhere; use a comma or restructure the sentence
