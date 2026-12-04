import { describe, expect, it } from "vitest";
import { SITEMAP_ENTRIES } from "@/routes/sitemap[.]xml";
import { GUIDES } from "./guides";
import { ROLE_GUIDES } from "./role-guides";

const paths = SITEMAP_ENTRIES.map((e) => e.path);

describe("sitemap editorial coverage", () => {
  it("keeps the draft career-gap guide out of the sitemap", () => {
    const guide = GUIDES.find((g) => g.slug === "career-gaps-on-a-resume");
    expect(guide?.draft).toBe(true);
    expect(paths).not.toContain("/guides/career-gaps-on-a-resume");
  });

  // The ATS format guide is still a draft but stays listed by the owner's
  // choice, so this check covers published guides only.
  it("lists every published guide so drafts are the only omission", () => {
    const published = [...GUIDES, ...ROLE_GUIDES]
      .filter((g) => !g.draft)
      .map((g) => `/guides/${g.slug}`);
    expect(published.length).toBeGreaterThan(0);
    for (const path of published) expect(paths).toContain(path);
  });
});
