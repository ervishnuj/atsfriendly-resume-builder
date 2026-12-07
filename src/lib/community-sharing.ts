import { z } from "zod";

export const COMMUNITY_DESTINATIONS = {
  checker: { label: "Free ATS checker", path: "/ats-checker" },
  format_guide: { label: "ATS format guide (draft)", path: "/guides/ats-resume-format" },
  bullet_guide: { label: "Resume bullet points", path: "/blog/resume-bullet-points-that-score" },
} as const;
export const COMMUNITY_PERMISSIONS = {
  not_asked: "Not asked", pending: "Awaiting permission", approved: "Permission granted", declined: "Declined",
} as const;
export const COMMUNITY_PLATFORMS = { linkedin: "LinkedIn", whatsapp: "WhatsApp", telegram: "Telegram", college: "College / alumni", other: "Other" } as const;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => {
  const parsed = new Date(`${s}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === s;
}, "Enter a valid date");
export const CommunityInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  platform: z.enum(["linkedin", "whatsapp", "telegram", "college", "other"]),
  permission: z.enum(["not_asked", "pending", "approved", "declined"]),
  destination: z.enum(["checker", "format_guide", "bullet_guide"]),
  visits: z.number().int().min(0).max(2147483647).nullable(),
  period_start: date.nullable(),
  period_end: date.nullable(),
  feedback: z.string().trim().max(3000),
}).strict().superRefine((v, ctx) => {
  if (v.visits !== null && (!v.period_start || !v.period_end)) ctx.addIssue({ code: "custom", message: "Choose the reporting dates for recorded visits", path: ["period_start"] });
  if (v.period_start && v.period_end && v.period_end < v.period_start) ctx.addIssue({ code: "custom", message: "End date must follow start date", path: ["period_end"] });
});
export type CommunityValues = z.infer<typeof CommunityInput>;
export type CommunityRecord = Omit<CommunityValues, "id"> & { id: string; created_at: string };
export function communitySource(id: string): string {
  return `community_${z.string().uuid().parse(id).replaceAll("-", "")}`;
}
export function communityShareLink(id: string, destination: CommunityValues["destination"]): string {
  const url = new URL(COMMUNITY_DESTINATIONS[destination].path, "https://theresumerocket.com");
  url.searchParams.set("utm_source", communitySource(id));
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", "community_sharing");
  url.searchParams.set("utm_content", destination);
  return url.toString();
}
export function canShareCommunity(permission: CommunityValues["permission"]): boolean {
  return permission === "approved";
}