import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Call only after authentication and configuration authorization. Inline image
// bytes cannot be reused to fetch a retired storage object through a bearer URL.
export async function readPaymentQr(path: string): Promise<string | null> {
  const { data: image, error } = await supabaseAdmin.storage.from("upi-qr").download(path);
  if (error || !image) return null;
  if (!["image/png", "image/jpeg", "image/webp"].includes(image.type)) return null;
  const bytes = new Uint8Array(await image.arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:${image.type};base64,${btoa(binary)}`;
}