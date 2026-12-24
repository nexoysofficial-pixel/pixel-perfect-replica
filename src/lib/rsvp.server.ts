import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { RsvpFormValues } from "./rsvp";
import { notifyOwner } from "@lovable.dev/email-js";

export async function saveRsvp(values: RsvpFormValues): Promise<void> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("RSVP storage is currently unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const id = crypto.randomUUID();
  const { error } = await client.from("wedding_rsvps").insert({
    id,
    guest_name: values.guestName,
    guest_count: values.guestCount,
    attending: values.attendance === "yes",
    message: values.message || null,
  });

  if (error) {
    console.error("Unable to save wedding RSVP:", error.message);
    throw new Error("Your response could not be saved. Please try again.");
  }
  if (!values.trap) {
    await notifyOwner(
      {
        subject: "New wedding RSVP — Imran & Muskan",
        text: `Guest: ${values.guestName}\nAttendance: ${values.attendance === "yes" ? "Joyfully accepts" : "Regretfully declines"}\nParty size: ${values.guestCount}\n\n${values.message || "No message"}`,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `wedding-rsvp-${id}` },
    );
  }
}
