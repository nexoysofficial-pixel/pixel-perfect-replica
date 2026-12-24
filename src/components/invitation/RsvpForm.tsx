import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Heart, LoaderCircle, Send } from "lucide-react";
import { submitRsvp } from "@/lib/rsvp.functions";
import { rsvpSchema, type RsvpFormValues } from "@/lib/rsvp";

const initialValues: RsvpFormValues = {
  guestName: "",
  guestCount: 1,
  attendance: "yes",
  message: "",
};

type FieldErrors = Partial<Record<keyof RsvpFormValues, string>>;

export function RsvpForm() {
  const [values, setValues] = useState<RsvpFormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<RsvpFormValues | null>(null);
  const save = useServerFn(submitRsvp);
  const reducedMotion = useReducedMotion();
  const mutation = useMutation({
    mutationFn: (input: RsvpFormValues) => save({ data: input }),
    onSuccess: (_, valuesSent) => setSubmitted(valuesSent),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = rsvpSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && field in initialValues) {
          nextErrors[field as keyof RsvpFormValues] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setSubmitted(null);
    mutation.reset();
  };

  return (
    <div className="relative mx-auto mt-12 max-w-3xl overflow-hidden rounded-sm border border-gold/35 bg-card/80 p-6 shadow-elegant backdrop-blur-sm sm:p-10 lg:p-12">
      <div className="pointer-events-none absolute inset-2 border border-gold/15" />
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="confirmation"
            className="relative py-10 text-center sm:py-14"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
          >
            <motion.div
              className="mx-auto grid size-20 place-items-center rounded-full border border-gold/50 bg-primary text-gold-light"
              initial={reducedMotion ? {} : { scale: 0.5, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 180, damping: 15 }}
            >
              <Check className="size-9" strokeWidth={1.4} aria-hidden="true" />
            </motion.div>
            <h3 className="mt-7 font-display text-4xl text-foreground sm:text-5xl">Thank you, {submitted.guestName}.</h3>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
              {submitted.attendance === "yes"
                ? `We look forward to welcoming your party of ${submitted.guestCount}. Your presence and prayers are a gift.`
                : "Thank you for letting us know. We will feel your good wishes from afar."}
            </p>
            <div className="mx-auto mt-6 flex w-fit items-center gap-2 text-xs tracking-[0.18em] text-primary uppercase">
              <Heart className="size-4" aria-hidden="true" /> JazakAllah Khair
            </div>
            <button type="button" onClick={reset} className="mt-8 border-b border-gold-dark/50 pb-1 text-[10px] font-semibold tracking-[0.2em] text-primary uppercase transition hover:border-primary">
              Send another response
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            className="relative space-y-7"
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="hidden" aria-hidden="true">
              <label htmlFor="rsvp-company">Leave this field empty</label>
              <input id="rsvp-company" tabIndex={-1} autoComplete="off" value={values.trap ?? ""} onChange={(event) => setValues({ ...values, trap: event.target.value })} />
            </div>
            <div>
              <label htmlFor="guest-name" className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">Guest name</label>
              <input
                id="guest-name"
                name="guestName"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={values.guestName}
                onChange={(event) => setValues({ ...values, guestName: event.target.value })}
                aria-invalid={Boolean(errors.guestName)}
                aria-describedby={errors.guestName ? "guest-name-error" : undefined}
                placeholder="Your full name"
                className="h-13 w-full rounded-none border-0 border-b border-input bg-transparent px-1 font-display text-2xl text-foreground outline-hidden transition focus:border-gold-dark focus:ring-0"
              />
              {errors.guestName && <p id="guest-name-error" className="mt-2 text-xs text-destructive">{errors.guestName}</p>}
            </div>

            <fieldset>
              <legend className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">Will you be joining us?</legend>
              <div className="grid grid-cols-2 gap-3">
                {[{ value: "yes", label: "Joyfully accepts" }, { value: "no", label: "Regretfully declines" }].map((option) => (
                  <label key={option.value} className={`flex cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-4 text-center text-xs transition sm:text-sm ${values.attendance === option.value ? "border-gold-dark bg-primary text-ivory" : "border-input bg-background/50 text-muted-foreground hover:border-gold-dark"}`}>
                    <input
                      type="radio"
                      name="attendance"
                      value={option.value}
                      checked={values.attendance === option.value}
                      onChange={() => setValues({ ...values, attendance: option.value as "yes" | "no" })}
                      className="sr-only"
                    />
                    {values.attendance === option.value && <Check className="size-4 shrink-0" aria-hidden="true" />}
                    {option.label}
                  </label>
                ))}
              </div>
              {errors.attendance && <p className="mt-2 text-xs text-destructive">{errors.attendance}</p>}
            </fieldset>

            <div>
              <label htmlFor="guest-count" className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">Number of guests</label>
              <input
                id="guest-count"
                name="guestCount"
                type="number"
                min={1}
                max={10}
                inputMode="numeric"
                value={values.guestCount}
                onChange={(event) => setValues({ ...values, guestCount: event.target.valueAsNumber })}
                aria-invalid={Boolean(errors.guestCount)}
                aria-describedby={errors.guestCount ? "guest-count-error" : undefined}
                className="h-12 w-full rounded-sm border border-input bg-background/60 px-4 text-foreground outline-hidden transition focus:border-gold-dark focus:ring-2 focus:ring-ring/30"
              />
              <p className="mt-2 text-xs text-muted-foreground">Including yourself, up to 10 guests.</p>
              {errors.guestCount && <p id="guest-count-error" className="mt-2 text-xs text-destructive">{errors.guestCount}</p>}
            </div>

            <div>
              <label htmlFor="guest-message" className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">A message for the couple <span className="font-normal text-muted-foreground">(optional)</span></label>
              <textarea
                id="guest-message"
                name="message"
                rows={3}
                maxLength={1000}
                value={values.message}
                onChange={(event) => setValues({ ...values, message: event.target.value })}
                aria-invalid={Boolean(errors.message)}
                placeholder="Share your prayers and warm wishes…"
                className="w-full resize-none rounded-sm border border-input bg-background/60 p-4 text-sm leading-6 text-foreground outline-hidden transition focus:border-gold-dark focus:ring-2 focus:ring-ring/30"
              />
              {errors.message && <p className="mt-2 text-xs text-destructive">{errors.message}</p>}
            </div>

            {mutation.isError && (
              <p className="rounded-sm border border-destructive/30 bg-destructive/5 p-3 text-center text-sm text-destructive" role="alert">
                We could not save your response. Please check your connection and try again.
              </p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="group flex min-h-13 w-full items-center justify-center gap-3 rounded-sm bg-primary px-6 py-4 text-[10px] font-semibold tracking-[0.22em] text-primary-foreground uppercase shadow-elegant transition hover:bg-emerald hover:shadow-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark disabled:cursor-wait disabled:opacity-70"
            >
              {mutation.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />}
              {mutation.isPending ? "Saving your response" : "Confirm your response"}
            </button>
            <p className="text-center text-[10px] leading-5 text-muted-foreground">Your response is saved privately for the family.</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
