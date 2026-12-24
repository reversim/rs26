import type { APIRoute } from "astro";
import { json, serverCard } from "../../../helpers/agents/discovery";
import { MCP_ENABLED } from "../../../config/agentResources";

// A bodiless response is not written to dist/: the route is off with the MCP.
const disabled = () => new Response(null, { status: 404 });

export const GET: APIRoute = () =>
  MCP_ENABLED ? json(serverCard()) : disabled();
