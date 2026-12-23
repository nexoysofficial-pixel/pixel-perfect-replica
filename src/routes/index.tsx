import { useCallback, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { OpeningScene } from "@/components/invitation/OpeningScene";
import { Invitation } from "@/components/invitation/Invitation";
import { MusicToggle } from "@/components/invitation/MusicToggle";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Imran & Muskan | Wedding Invitation" },
      {
        name: "description",
        content:
          "With the blessings of Allah, Mohammad Imran and Muskan invite you to celebrate their Nikah on 10 January 2027 and Walima on 11 January in Vijayawada.",
      },
      { property: "og:title", content: "Imran & Muskan | Wedding Invitation" },
      {
        property: "og:description",
        content:
          "Step inside our royal wedding invitation and celebrate with us on 10–11 January 2027 in Vijayawada.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WeddingExperience,
});

function WeddingExperience() {
  const [entered, setEntered] = useState(false);
  const completeOpening = useCallback(() => setEntered(true), []);

  return (
    <>
      <MusicToggle />
      <AnimatePresence mode="wait">
        {!entered ? <OpeningScene key="entrance" onComplete={completeOpening} /> : <Invitation key="invitation" />}
      </AnimatePresence>
    </>
  );
}
