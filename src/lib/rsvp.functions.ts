import { createServerFn } from "@tanstack/react-start";
import { rsvpSchema } from "./rsvp";
import { saveRsvp } from "./rsvp.server";

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((data) => rsvpSchema.parse(data))
  .handler(async ({ data }) => {
    await saveRsvp(data);
    return { ok: true as const };
  });
