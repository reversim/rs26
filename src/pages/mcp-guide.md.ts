import type { APIRoute } from "astro";
import { markdown, mcpGuideMarkdown } from "../helpers/agents/markdown";
import { MCP_ENABLED } from "../config/agentResources";

// A bodiless response is not written to dist/: the route is off with the MCP.
const disabled = () => new Response(null, { status: 404 });

export const GET: APIRoute = () =>
  MCP_ENABLED ? markdown(mcpGuideMarkdown()) : disabled();
