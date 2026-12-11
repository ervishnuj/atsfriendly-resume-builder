import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  email: "ervishnuj@gmail.com",
  roles: [] as Array<{ role: string }>,
  rpc: vi.fn(),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    auth: {
      admin: {
        getUserById: async () => ({ data: { user: { email: state.email } }, error: null }),
      },
    },
    from: (table: string) => {
      if (table !== "user_roles") throw new Error(`Unexpected table: ${table}`);
      const query = {
        select: () => query,
        eq: () => query,
        then: (resolve: (value: unknown) => unknown) =>
          Promise.resolve({ data: state.roles, error: null }).then(resolve),
      };
      return query;
    },
    rpc: state.rpc,
  },
}));

import { checkAdmin, requireAdmin } from "./billing.server";
import { enforceContactRateLimit } from "./contact-security.server";

beforeEach(() => {
  state.email = "ervishnuj@gmail.com";
  state.roles = [];
  state.rpc.mockReset();
  state.rpc.mockResolvedValue({ data: true, error: null });
  vi.stubEnv("APP_ENCRYPTION_KEY", "synthetic-test-key-not-for-production");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("administrator role revocation", () => {
  it("does not grant administrator access from the designated email alone", async () => {
    await expect(checkAdmin("removed-admin")).resolves.toEqual({
      isAdmin: false,
      email: "ervishnuj@gmail.com",
    });
    await expect(requireAdmin("removed-admin")).rejects.toMatchObject({ status: 403 });
  });

  it("grants administrator access only while the admin role exists", async () => {
    state.roles = [{ role: "admin" }];
    await expect(checkAdmin("current-admin")).resolves.toMatchObject({ isAdmin: true });
  });
});

describe("contact submission quotas", () => {
  it("uses one quota key per visitor with no caller-supplied email component", async () => {
    const request = new Request("https://example.com/contact", {
      headers: { "cf-connecting-ip": "203.0.113.10" },
    });
    await enforceContactRateLimit(request);
    await enforceContactRateLimit(request);

    const expected = createHmac("sha256", "synthetic-test-key-not-for-production")
      .update("contact|203.0.113.10")
      .digest("hex");
    expect(state.rpc).toHaveBeenCalledTimes(2);
    expect(state.rpc.mock.calls[0]?.[1]).toMatchObject({ _key_hash: expected });
    expect(state.rpc.mock.calls[1]?.[1]).toMatchObject({ _key_hash: expected });
  });

  it("keeps separate quota buckets for different visitors", async () => {
    await enforceContactRateLimit(new Request("https://example.com/contact", {
      headers: { "cf-connecting-ip": "203.0.113.10" },
    }));
    await enforceContactRateLimit(new Request("https://example.com/contact", {
      headers: { "cf-connecting-ip": "203.0.113.11" },
    }));

    const first = state.rpc.mock.calls[0]?.[1] as { _key_hash: string };
    const second = state.rpc.mock.calls[1]?.[1] as { _key_hash: string };
    expect(first._key_hash).not.toBe(second._key_hash);
  });
});
