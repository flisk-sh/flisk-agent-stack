// The MCP Server Card, so a client or scanner can find the /mcp server from this host's /.well-known/mcp-server-card.json.
// The name, version and tools come from src/tools.ts, the same list index.ts registers, so the card cannot list a tool the server does not have.
import { SERVER_INFO, TOOL_INFO } from "./tools";

// Both paths are in use for the card: byte-identical answers.
export const SERVER_CARD_PATHS = [
	"/.well-known/mcp-server-card.json",
	"/.well-known/mcp/server-card.json",
];

export function serverCard(origin: string) {
	return {
		$schema:
			"https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
		name: "sh.flisk/tools",
		title: "Tools",
		description:
			"The MCP tools service of this agent stack. Starts with one placeholder tool, echo.",
		version: SERVER_INFO.version,
		websiteUrl: `${origin}/`,
		remotes: [{ type: "streamable-http", url: `${origin}/mcp` }],
		tools: TOOL_INFO.map(({ name, description }) => ({ name, description })),
	};
}

export const serverCardJson = (origin: string) =>
	`${JSON.stringify(serverCard(origin), null, 2)}\n`;

// The public origin the caller used: Traefik sets x-forwarded-host; a direct call has only Host. https unless it is localhost.
export function originOf(
	headers: Record<string, string | string[] | undefined>,
): string {
	const first = (v: string | string[] | undefined) =>
		(Array.isArray(v) ? v[0] : v)?.split(",")[0].trim();
	const asked = first(headers["x-forwarded-host"]) || first(headers.host) || "";
	const host = /^[A-Za-z0-9.:[\]-]+$/.test(asked) ? asked : "localhost";
	return `${/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ? "http" : "https"}://${host}`;
}
