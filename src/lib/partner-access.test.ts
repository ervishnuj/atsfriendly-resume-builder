import { beforeEach, describe, expect, it, vi } from "vitest";

// Exercise the real read handlers and partner resolver, with synthetic rows.
// Database policies are separately exercised by scripts/partner-access-qa.sql.
const state = vi.hoisted(() => ({
  rows: {} as Record<string, Array<Record<string, any>>>,
  reads: [] as Array<{ table: string; filters: Array<[string, unknown]> }>,
  mutations: [] as Array<{ table: string; operation: string; values: unknown; filters: Array<[string, unknown]> }>,
  userReads: [] as string[],
  rpc: vi.fn(),
  requireAdmin: vi.fn(),
  activatePaymentSubscription: vi.fn(),
  download: vi.fn(),
  setResponseHeader: vi.fn(),
}));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: state.setResponseHeader }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: unknown) => handler,
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("./billing.server", () => ({
  requireAdmin: state.requireAdmin,
  activatePaymentSubscription: state.activatePaymentSubscription,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: state.rpc,
    storage: { from: () => ({ download: state.download }) },
    from: (table: string) => {
      const filters: Array<[string, unknown]> = [];
      const read = { table, filters };
      state.reads.push(read);
      const result = () => ({ data: (state.rows[table] ?? []).filter(row => filters.every(([key, value]) => row[key] === value)), error: null });
      const mutation = (operation: string, values: unknown = null) => {
        state.mutations.push({ table, operation, values, filters });
        return query;
      };
      const query = {
        select: () => query,
        eq: (key: string, value: unknown) => { filters.push([key, value]); return query; },
        is: (key: string, value: unknown) => { filters.push([key, value]); return query; },
        order: () => query,
        limit: () => query,
        update: (values: unknown) => mutation("update", values),
        upsert: (values: unknown) => mutation("upsert", values),
        delete: () => mutation("delete"),
        maybeSingle: async () => ({ data: result().data[0] ?? null, error: null }),
        then: (resolve: (result: unknown) => unknown) => Promise.resolve(result()).then(resolve),
      };
      return query;
    },
  },
}));
import { adminUpdatePayment, getUpiConfig } from "./billing.functions";
import { adminSetNegotiatedPrice, adminUpdatePartner, getMyPartnerDashboard, getMyPartnerInvoices, getMyPartnerPackages, getPartnerInvoice } from "./partners.functions";
import { getPartnerForUser } from "./partners.server";

const userClient = {
  from: (table: string) => {
    state.userReads.push(table);
    const query = {
      select: () => query,
      eq: () => query,
      maybeSingle: async () => ({ data: null, error: null }),
    };
    return query;
  },
};
type Handler = (input: { context: { userId: string; claims: { email: null }; supabase: typeof userClient }; data?: { invoiceId: string } }) => Promise<any>;
function call(fn: unknown, userId: string, invoiceId?: string) {
  return (fn as Handler)({ context: { userId, claims: { email: null }, supabase: userClient }, data: invoiceId ? { invoiceId } : undefined });
}
function callAdminPayment(userId: string, paymentId: string) {
  return (adminUpdatePayment as unknown as Handler)({
    context: { userId, claims: { email: null }, supabase: userClient },
    data: { paymentId, status: "SUCCESS", note: "Verified" } as unknown as { invoiceId: string },
  });
}

beforeEach(() => {
  state.reads = [];
  state.mutations = [];
  state.userReads = [];
  state.rpc.mockReset();
  state.requireAdmin.mockReset();
  state.requireAdmin.mockRejectedValue(new Error("Forbidden"));
  state.activatePaymentSubscription.mockReset();
  state.download.mockReset();
  state.setResponseHeader.mockReset();
  const partners = [
    { id: "A", user_id: "user-A", status: "active", business_name: "Partner A", daily_credit_limit: 30 },
    { id: "B", user_id: "user-B", status: "active", business_name: "Partner B", daily_credit_limit: 30 },
    { id: "S", user_id: "user-S", status: "suspended", business_name: "Partner S", daily_credit_limit: 30 },
  ];
  state.rows = {
    partners,
    partner_credit_wallets: partners.map(p => ({ partner_id: p.id, balance: p.id === "A" ? 17 : 28 })),
    partner_sales: partners.map(p => ({ partner_id: p.id, selling_price: 39, wholesale_cost: 25, gross_margin: 14, owner_share: 1.4, status: "completed" })),
    partner_credit_transactions: partners.map(p => ({ partner_id: p.id, kind: "adjustment", credits: 17, note: p.id })),
    partner_invoices: partners.map(p => ({ id: `invoice-${p.id}`, partner_id: p.id, invoice_number: `INV-${p.id}`, partners: p })),
    partner_packages: [{ id: "package", name: "Trial", credits: 30, price_inr: 750, active: true }],
    partner_package_prices: partners.map((p, i) => ({ partner_id: p.id, package_id: "package", price_inr: 700 + i * 10 })),
    partner_settings: [{ id: true }],
    business_tax_settings: [{
      id: true,
      business_name: "Resume Rocket Seller",
      business_contact: "billing@example.com",
      business_address: "12 Market Street, Bengaluru",
      gst_registered: false,
      gstin: "PRIVATE-GSTIN-MUST-NOT-LEAK",
    }],
  };
  state.rpc.mockImplementation(async (_name: string, args: { _partner_id: string }) => ({ data: { balance: args._partner_id === "A" ? 17 : 28, used: 2, limit: 30 }, error: null }));
});

describe("partner read handler authorization", () => {
  for (const partnerId of ["A", "B"]) {
    it(`active partner ${partnerId} reads only their own dashboard balances, usage, history and sales`, async () => {
      const result = await call(getMyPartnerDashboard, `user-${partnerId}`);
      expect(result.linked).toBe(true);
      expect(result.partner.id).toBe(partnerId);
      expect(result.wallet.balance).toBe(partnerId === "A" ? 17 : 28);
      expect(result.usage.usedToday).toBe(2);
      expect(result.recentTransactions.map((t: { note: string }) => t.note)).toEqual([partnerId]);
      expect(result.totals.resumesGenerated).toBe(1);
      expect(state.rpc).toHaveBeenCalledWith("get_partner_usage", { _partner_id: partnerId });
      for (const table of ["partner_credit_wallets", "partner_sales", "partner_credit_transactions"]) {
        expect(state.reads.find(r => r.table === table)?.filters).toContainEqual(["partner_id", partnerId]);
      }
    });
    it(`active partner ${partnerId} sees only their invoices and special price`, async () => {
      expect((await call(getMyPartnerInvoices, `user-${partnerId}`)).map((r: { partnerId: string }) => r.partnerId)).toEqual([partnerId]);
      expect((await call(getMyPartnerPackages, `user-${partnerId}`))[0].priceInr).toBe(partnerId === "A" ? 700 : 710);
      expect((await call(getPartnerInvoice, `user-${partnerId}`, `invoice-${partnerId}`)).partnerId).toBe(partnerId);
    });
    it(`active partner ${partnerId} receives only the seller details printed on their own invoice`, async () => {
      const invoice = await call(getPartnerInvoice, `user-${partnerId}`, `invoice-${partnerId}`);
      expect(invoice.business).toEqual({
        name: "Resume Rocket Seller",
        contact: "billing@example.com",
        address: "12 Market Street, Bengaluru",
        gstRegistered: false,
      });
      expect(invoice.business).not.toHaveProperty("gstin");
      expect(state.reads.some(r => r.table === "business_tax_settings")).toBe(true);
      expect(state.userReads).not.toContain("business_tax_settings");
    });
    it(`active partner ${partnerId} cannot open another partner's invoice by ID`, async () => {
      await expect(call(getPartnerInvoice, `user-${partnerId}`, `invoice-${partnerId === "A" ? "B" : "A"}`)).rejects.toThrow("Forbidden");
    });
  }
  for (const userId of ["user-S", "unrelated-user"]) {
    it(`${userId} receives no dashboard financial data`, async () => {
      const result = await call(getMyPartnerDashboard, userId);
      expect(result).toMatchObject({ linked: false });
      expect(result.wallet).toBeUndefined();
      expect(state.reads.every(r => ["partners", "user_roles"].includes(r.table))).toBe(true);
      expect(state.rpc).not.toHaveBeenCalled();
    });
    it(`${userId} cannot list invoices or special prices`, async () => {
      await expect(call(getMyPartnerInvoices, userId)).rejects.toBeInstanceOf(Response);
      await expect(call(getMyPartnerPackages, userId)).rejects.toBeInstanceOf(Response);
      expect(state.reads.every(r => ["partners", "user_roles"].includes(r.table))).toBe(true);
    });
    it(`${userId} cannot open any partner invoice`, async () => {
      for (const id of ["invoice-A", "invoice-B", "invoice-S"]) {
        await expect(call(getPartnerInvoice, userId, id)).rejects.toThrow("Forbidden");
      }
      expect(state.reads.some(r => r.table === "business_tax_settings")).toBe(false);
    });
  }
});

describe("administrator partner spending boundaries", () => {
  beforeEach(() => {
    state.rows.user_roles = [{ id: "role-admin", user_id: "user-A", role: "admin" }];
  });
  it("an already linked administrator cannot resolve a partner account", async () => {
    await expect(getPartnerForUser("user-A", null)).resolves.toBeNull();
    expect(state.reads.some(r => r.table === "partners")).toBe(false);
  });
  it("an administrator cannot buy their own zero negotiated price", async () => {
    state.rows.partner_package_prices = [{ partner_id: "A", package_id: "package", price_inr: 0 }];
    await expect(call(getMyPartnerPackages, "user-A")).rejects.toBeInstanceOf(Response);
    expect(state.reads.some(r => r.table === "partner_package_prices")).toBe(false);
  });
  it("an administrator cannot use a self-created free credit package", async () => {
    state.rows.partner_packages = [{ id: "package", name: "Free", credits: 100000, price_inr: 0, active: true }];
    await expect(call(getMyPartnerPackages, "user-A")).rejects.toBeInstanceOf(Response);
    expect(state.reads.some(r => r.table === "partner_packages")).toBe(false);
  });
});

describe("administrator partner mutation boundaries", () => {
  beforeEach(() => {
    state.requireAdmin.mockResolvedValue({ isAdmin: true, email: "admin@example.com" });
  });

  function mutate(fn: unknown, data: Record<string, unknown>, userId = "user-A") {
    return (fn as unknown as (input: {
      context: { userId: string; claims: { email: null }; supabase: typeof userClient };
      data: Record<string, unknown>;
    }) => Promise<any>)({ context: { userId, claims: { email: null }, supabase: userClient }, data });
  }

  it("an administrator cannot change their own partner settings", async () => {
    await expect(mutate(adminUpdatePartner, { id: "A", status: "suspended" })).rejects.toThrow(
      "Administrators cannot change their own partner account or pricing.",
    );
    expect(state.mutations).toEqual([]);
  });

  it("an administrator can change another partner's settings", async () => {
    await expect(mutate(adminUpdatePartner, { id: "B", status: "suspended" })).resolves.toEqual({ ok: true });
    expect(state.mutations).toContainEqual(expect.objectContaining({ table: "partners", operation: "update" }));
  });

  it("an administrator cannot set or remove their own negotiated package price", async () => {
    for (const priceInr of [0, null]) {
      await expect(mutate(adminSetNegotiatedPrice, { partnerId: "A", packageId: "package", priceInr })).rejects.toThrow(
        "Administrators cannot change their own partner account or pricing.",
      );
    }
    expect(state.mutations).toEqual([]);
  });

  it("an administrator can set another partner's negotiated package price", async () => {
    await expect(mutate(adminSetNegotiatedPrice, { partnerId: "B", packageId: "package", priceInr: 700 })).resolves.toEqual({ ok: true });
    expect(state.mutations).toContainEqual(expect.objectContaining({ table: "partner_package_prices", operation: "upsert" }));
  });
});

describe("payment QR access", () => {
  function readQr(activeInitially: boolean, activeAfterDownload: boolean) {
    let reads = 0;
    const client = { from: () => {
      const query = {
        select: () => query,
        eq: () => query,
        maybeSingle: async () => ({ data: ++reads === 1
          ? activeInitially ? { upi_id: "seller@upi", display_name: "Seller", instructions: null, qr_image_path: "qr/current.png", active: true } : null
          : activeAfterDownload ? { upi_id: "seller@upi" } : null }),
      };
      return query;
    } };
    return (getUpiConfig as unknown as (input: { context: { userId: string; supabase: typeof client } }) => Promise<any>)({ context: { userId: "user-A", supabase: client } });
  }
  it("returns inline image bytes instead of a reusable storage link", async () => {
    state.download.mockResolvedValue({ data: new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }), error: null });
    expect((await readQr(true, true)).qrUrl).toBe("data:image/png;base64,AQID");
    expect(state.download).toHaveBeenCalledWith("qr/current.png");
    expect(state.setResponseHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });
  it("does not fetch an inactive configuration's image", async () => {
    expect(await readQr(false, false)).toBeNull();
    expect(state.download).not.toHaveBeenCalled();
  });
  it("discards an image retired while it was being downloaded", async () => {
    state.download.mockResolvedValue({ data: new Blob(["image"], { type: "image/png" }), error: null });
    expect(await readQr(true, false)).toBeNull();
  });
});

describe("payment review authorization", () => {
  it("an administrator cannot approve their own pending payment", async () => {
    state.requireAdmin.mockResolvedValue({ isAdmin: true, email: "admin@example.com" });
    state.rows.payments = [{ id: "payment-self", user_id: "admin-user", status: "PENDING" }];
    await expect(callAdminPayment("admin-user", "payment-self")).rejects.toThrow(
      "Administrators cannot approve their own payments.",
    );
    expect(state.activatePaymentSubscription).not.toHaveBeenCalled();
  });

  it("an administrator can approve another customer's pending payment", async () => {
    state.requireAdmin.mockResolvedValue({ isAdmin: true, email: "admin@example.com" });
    state.rows.payments = [{ id: "payment-customer", user_id: "customer-user", status: "PENDING" }];
    await expect(callAdminPayment("admin-user", "payment-customer")).resolves.toEqual({ ok: true });
    expect(state.activatePaymentSubscription).toHaveBeenCalledWith("payment-customer", "Verified");
  });
});
