import type { APIRoute } from "astro";
// The repo's `skills/` directory is the source of truth: the same file ships in
// the agent plugin (see plugin.json) and is served here.
import skill from "../../../../skills/plan-reversim-2026/SKILL.md?raw";
import { markdown } from "../../../helpers/agents/markdown";
import { MCP_ENABLED } from "../../../config/agentResources";

// This skill is a walkthrough of the MCP tools, so it is off with the MCP.
// A bodiless response is not written to dist/: the route is off with the MCP.
const disabled = () => new Response(null, { status: 404 });

export const GET: APIRoute = () => (MCP_ENABLED ? markdown(skill) : disabled());
