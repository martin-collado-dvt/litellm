import { describe, expect, it } from "vitest";
import { lensGatewayUrl } from "./lensGatewayUrl";

describe("lensGatewayUrl", () => {
  it.each([
    ["https://llm.example.com", "/", "https://llm.example.com/lens/ui/"],
    ["https://llm.example.com/", "/", "https://llm.example.com/lens/ui/"],
    ["https://llm.example.com", "/services/llm", "https://llm.example.com/services/llm/lens/ui/"],
    ["https://llm.example.com/services/llm", "/services/llm", "https://llm.example.com/services/llm/lens/ui/"],
    ["https://llm.example.com/services/llm/", "/services/llm/", "https://llm.example.com/services/llm/lens/ui/"],
  ])("joins %s and root %s once", (base, root, expected) => {
    expect(lensGatewayUrl(base, root, "/lens/ui/")).toBe(expected);
  });
});
