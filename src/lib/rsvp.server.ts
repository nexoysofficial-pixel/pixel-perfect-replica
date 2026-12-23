import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { RsvpFormValues } from "./rsvp";

export async function saveRsvp(values: RsvpFormValues): Promise<void> {
  const { error } = await supabaseAdmin.from("wedding_rsvps").insert({
    guest_name: values.guestName,
    guest_count: values.guestCount,
    attending: values.attendance === "yes",
    message: values.message || null,
  });

  if (error) {
    console.error("Unable to save wedding RSVP:", error.message);
    throw new Error("Your response could not be saved. Please try again.");
  }
}
