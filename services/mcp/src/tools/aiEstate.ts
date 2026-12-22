import { z } from "zod";
import { zodToJsonSchema } from "./alerts.js";
import type { ToolDefinition } from "./types.js";
import { json } from "./types.js";

// ---------------------------------------------------------------------------
// aisoc_mcp_gateway_policies
// ---------------------------------------------------------------------------
//
// The per-agent tool allow-lists the MCP gateway (aisoc-mcp-gateway, in the
// AI SDK) enforces. Read-only here: changing what an agent may call is a
// console or API action with an audit row, not something an assistant does.

const McpGatewayPoliciesSchema = z
  .object({
    agent_id: z
      .string()
      .min(1)
      .max(200)
      .optional()
      .describe("One agent's policy. Omit to list every agent's."),
  })
  .strict();

export const mcpGatewayPoliciesTool: ToolDefinition<typeof McpGatewayPoliciesSchema> = {
  metadata: {
    name: "aisoc_mcp_gateway_policies",
    description:
      "The MCP gateway's per-agent tool allow-lists: for each agent, the MCP servers and tools it may call, whether the gateway enforces or only monitors, and whether it blocks instruction-shaped text. An agent with no policy gets no tools.",
    inputSchema: zodToJsonSchema(McpGatewayPoliciesSchema),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  schema: McpGatewayPoliciesSchema,
  async handle(ctx, args) {
    if (args.agent_id) {
      return json(
        await ctx.client.get<unknown>(`/api/v1/ai-security/mcp-gateway/policies/${encodeURIComponent(args.agent_id)}`),
      );
    }
    return json(await ctx.client.get<unknown>("/api/v1/ai-security/mcp-gateway/policies"));
  },
};
