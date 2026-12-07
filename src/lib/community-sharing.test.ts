import { describe, expect, it } from "vitest";
import { canShareCommunity, communityShareLink, communitySource, CommunityInput } from "./community-sharing";

const id = "11111111-1111-4111-8111-111111111111";
const record = { name: "Sample alumni group", platform: "college", permission: "not_asked", destination: "checker", visits: null, period_start: null, period_end: null, feedback: "" };
describe("community sharing", () => {
  it("tags each community separately using social attribution", () => {
    const link = new URL(communityShareLink(id, "checker"));
    expect(link.origin + link.pathname).toBe("https://theresumerocket.com/ats-checker");
    expect(link.searchParams.get("utm_source")).toBe("community_11111111111141118111111111111111");
    expect(link.searchParams.get("utm_medium")).toBe("social");
    expect(communitySource("22222222-2222-4222-8222-222222222222")).not.toBe(communitySource(id));
  });
  it("only enables sharing after administrator permission is granted", () => {
    expect(canShareCommunity("not_asked")).toBe(false);
    expect(canShareCommunity("pending")).toBe(false);
    expect(canShareCommunity("declined")).toBe(false);
    expect(canShareCommunity("approved")).toBe(true);
  });
  it("keeps unrecorded traffic distinct from zero measured visits", () => {
    expect(CommunityInput.parse(record).visits).toBeNull();
    expect(CommunityInput.parse({ ...record, visits: 0, period_start: "2026-12-07", period_end: "2026-12-13" }).visits).toBe(0);
    expect(CommunityInput.safeParse({ ...record, visits: 10 }).success).toBe(false);
  });
  it("rejects invalid dates, reversed reporting periods and negative visits", () => {
    expect(CommunityInput.safeParse({ ...record, visits: -1, period_start: "2026-12-07", period_end: "2026-12-13" }).success).toBe(false);
    expect(CommunityInput.safeParse({ ...record, visits: 10, period_start: "2026-12-13", period_end: "2026-12-07" }).success).toBe(false);
    expect(CommunityInput.safeParse({ ...record, visits: 10, period_start: "2026-02-30", period_end: "2026-12-07" }).success).toBe(false);
  });
});