import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CommunityInput, type CommunityRecord } from "./community-sharing";

export const listCommunityShares = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CommunityRecord[]> => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: roles, error: roleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin");
    if (roleError || !roles?.length) throw new Error("Administrator access required.");
    const { data, error } = await context.supabase.from("community_shares")
      .select("id,name,platform,permission,destination,visits,period_start,period_end,feedback,created_at")
      .eq("user_id", context.userId).order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("Could not load communities.");
    return (data ?? []).map(({ created_at, ...row }) => ({ ...CommunityInput.parse(row), id: row.id, created_at }));
  });

export const saveCommunityShare = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => CommunityInput.parse(input))
  .handler(async ({ data, context }) => {
    const { data: roles, error: roleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin");
    if (roleError || !roles?.length) throw new Error("Administrator access required.");
    const { id, ...values } = data;
    const query = id
      ? context.supabase.from("community_shares").update(values).eq("id", id).eq("user_id", context.userId)
      : context.supabase.from("community_shares").insert({ ...values, user_id: context.userId });
    const { data: row, error } = await query.select("id").single();
    if (error || !row) throw new Error("Could not save this community.");
    return { id: row.id };
  });

export const deleteCommunityShare = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).strict().parse(input))
  .handler(async ({ data, context }) => {
    const { data: roles, error: roleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin");
    if (roleError || !roles?.length) throw new Error("Administrator access required.");
    const { data: row, error } = await context.supabase.from("community_shares").delete().eq("id", data.id).eq("user_id", context.userId).select("id").single();
    if (error || !row) throw new Error("Could not delete this community.");
    return { ok: true };
  });