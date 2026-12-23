import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { wedding } from "@/config/wedding";
import { OrnamentDivider } from "./Ornaments";

const PalaceScene = lazy(() => import("./PalaceScene"));

export function OpeningScene({ onComplete }: { onComplete: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = prefersReducedMotion === true;
  const [sceneReady, setSceneReady] = useState(false);
  const [opening, setOpening] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const handleReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const canvas = document.createElement("canvas");
    const supported = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    setWebglAvailable(supported);
    if (!supported) setSceneReady(true);
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(onComplete, reducedMotion ? 250 : 2300);
    return () => clearTimeout(timer);
  }, [onComplete, opening, reducedMotion]);

  return (
    <motion.section
      className="fixed inset-0 z-50 min-h-svh overflow-hidden bg-emerald-deep text-ivory"
      aria-label="Wedding invitation entrance"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.1 : 0.8 }}
    >
      <div className="palace-fallback absolute inset-0" aria-hidden="true" />
      {webglAvailable && (
        <div
          className="absolute inset-0"
          data-scene-ready={sceneReady ? "true" : undefined}
        >
          <Suspense fallback={null}>
            <PalaceScene opening={opening} reducedMotion={reducedMotion} onReady={handleReady} />
          </Suspense>
        </div>
      )}
      {!webglAvailable && <div data-scene-ready="true" className="absolute" />}

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,var(--emerald-deep)_105%)] opacity-55" />
      <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-emerald-deep/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-emerald-deep via-emerald-deep/70 to-transparent" />

      <motion.div
        className="relative z-10 flex min-h-svh flex-col items-center justify-between px-5 py-7 text-center sm:px-10 sm:py-9"
        animate={{ opacity: opening ? 0 : 1, scale: opening ? 1.035 : 1 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.75, ease: "easeInOut" }}
      >
        <motion.div
          className="flex flex-col items-center"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 0.35, duration: 0.9 }}
        >
          <div className="flex items-center gap-3 text-[10px] font-medium tracking-[0.32em] text-gold-light uppercase sm:text-xs">
            <span className="h-px w-8 bg-gold/60 sm:w-14" />
            A celebration of love, faith & forever
            <span className="h-px w-8 bg-gold/60 sm:w-14" />
          </div>
          <p className="mt-5 font-arabic text-xl leading-relaxed text-gold-light sm:text-2xl" dir="rtl">
            {wedding.messages.greetingArabic}
          </p>
          <p className="mt-1 max-w-md text-[10px] leading-relaxed tracking-wide text-ivory/65 sm:text-xs">
            {wedding.messages.greetingEnglish}
          </p>
        </motion.div>

        <div className="my-6 flex w-full max-w-5xl flex-col items-center">
          <motion.p
            className="mb-3 text-[10px] font-medium tracking-[0.34em] text-gold uppercase sm:text-xs"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 0.65, duration: 0.8 }}
          >
            {wedding.messages.announcement}
          </motion.p>
          <motion.p
            className="mb-5 font-display text-lg italic text-ivory/80 sm:text-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reducedMotion ? 0 : 0.85, duration: 0.9 }}
          >
            {wedding.messages.invitation}
          </motion.p>

          <motion.h1
            className="gold-text font-display text-[clamp(3.4rem,9vw,7.8rem)] leading-[0.8] font-medium tracking-[-0.045em]"
            initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: reducedMotion ? 0 : 1, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {wedding.couple.groomShort}
            <span className="mx-3 inline-block align-middle font-display text-[0.42em] font-normal italic sm:mx-7">&</span>
            {wedding.couple.brideShort}
          </motion.h1>
          <motion.div
            className="mt-5 w-56 text-gold sm:w-72"
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: reducedMotion ? 0 : 1.25, duration: 0.9 }}
          >
            <OrnamentDivider />
          </motion.div>
          <motion.p
            className="mt-4 text-xs tracking-[0.24em] text-ivory/75 uppercase sm:text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reducedMotion ? 0 : 1.4, duration: 0.8 }}
          >
            10 January 2027 · Vijayawada
          </motion.p>
        </div>

        <motion.div
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 1.55, duration: 0.85 }}
        >
          <button
            type="button"
            data-testid="open-invitation"
            disabled={!sceneReady || opening}
            onClick={() => setOpening(true)}
            className="ornate-button group relative inline-flex min-h-13 items-center justify-center gap-4 overflow-hidden rounded-full border border-gold/70 bg-gold px-7 py-3.5 text-[10px] font-semibold tracking-[0.22em] text-emerald-deep shadow-gold transition duration-500 hover:-translate-y-0.5 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:cursor-wait disabled:opacity-70 sm:px-10 sm:text-xs"
          >
            <span>{sceneReady ? "OPEN YOUR INVITATION" : "PREPARING YOUR INVITATION"}</span>
            <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
          </button>
          <span className="flex items-center gap-2 text-[9px] tracking-[0.24em] text-ivory/50 uppercase">
            Step inside <ArrowDown className="size-3 animate-bounce" aria-hidden="true" />
          </span>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
