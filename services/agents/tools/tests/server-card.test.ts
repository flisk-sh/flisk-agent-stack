import { describe, expect, it } from "vitest";
import { originOf, SERVER_CARD_PATHS, serverCard } from "../src/server-card";
import { SERVER_INFO, TOOL_INFO } from "../src/tools";

describe("MCP Server Card", () => {
	it("points at /mcp on the given origin and lists exactly the registered tools", () => {
		const card = serverCard("https://tools.example.test");
		expect(card.name).toMatch(/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
		expect(card.description.length).toBeLessThanOrEqual(100);
		expect(card.version).toBe(SERVER_INFO.version);
		expect(card.remotes).toEqual([
			{ type: "streamable-http", url: "https://tools.example.test/mcp" },
		]);
		expect(card.tools.map((t) => t.name)).toEqual(TOOL_INFO.map((t) => t.name));
	});

	it("is served at both well-known paths", () => {
		expect(SERVER_CARD_PATHS).toEqual([
			"/.well-known/mcp-server-card.json",
			"/.well-known/mcp/server-card.json",
		]);
	});

	it("takes the origin from the forwarded headers, then Host", () => {
		expect(
			originOf({
				"x-forwarded-host": "a.example.test",
				"x-forwarded-proto": "https",
			}),
		).toBe("https://a.example.test");
		expect(originOf({ host: "b.example.test" })).toBe("https://b.example.test");
		expect(originOf({ host: "localhost:4000" })).toBe("http://localhost:4000");
		expect(originOf({ host: "bad host/x" })).toBe("http://localhost");
	});
});
