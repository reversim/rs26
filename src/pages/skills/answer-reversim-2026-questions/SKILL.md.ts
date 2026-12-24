import type { APIRoute } from "astro";
import skill from "../../../../skills/answer-reversim-2026-questions/SKILL.md?raw";
import { markdown } from "../../../helpers/agents/markdown";
import { MCP_ENABLED } from "../../../config/agentResources";

// The parts of the skill that point at the MCP server sit between
// `<!-- mcp -->` and `<!-- /mcp -->`; they are dropped while it is off.
const served = MCP_ENABLED
  ? skill
  : skill.replace(/<!-- mcp -->\n[\s\S]*?<!-- \/mcp -->\n\n?/g, "");

export const GET: APIRoute = () => markdown(served);
