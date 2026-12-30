"use client";

import { Maximize2, RotateCw } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { Dialog } from "@/components/ui";
import type { QuestionImage } from "@/lib/types";

const NO_DESCRIPTION = "Picture for this question";

/** The diagram, graph or photograph that goes with a question. Pressing it shows it larger. */
export default function QuestionPicture({ image }: { image: QuestionImage | undefined }) {
  const [large, setLarge] = useState(false);
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState(false);
  if (!image) return null;
  // The address changes with each try, because browsers remember a picture that failed.
  const src = tries ? `${image.src}?try=${tries}` : image.src;
  const alt = image.alt || NO_DESCRIPTION;
  if (failed) {
    return (
      <div className="picture-failed" role="status">
        <span>This question has a picture that didn’t load.</span>
        <button className="btn btn-small btn-outline" onClick={() => { setTries(tries + 1); setFailed(false); }} type="button"><RotateCw aria-hidden="true" size={16} /> Try again</button>
      </div>
    );
  }
  return (
    <>
      <button className="picture" onClick={() => setLarge(true)} type="button">
        {/* eslint-disable-next-line @next/next/no-img-element -- it needs the viewer's own sign-in, which the image optimiser doesn't have */}
        <img alt={alt} draggable={false} height={image.height} onError={() => setFailed(true)} src={src} width={image.width} />
        <span><Maximize2 aria-hidden="true" size={15} /><span className="sr-only">Make the picture larger</span></span>
      </button>
      <AnimatePresence>
        {large && (
          <Dialog onClose={() => setLarge(false)} title="Picture" wide>
            {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
            <img alt={alt} className="picture-large" draggable={false} height={image.height} src={src} width={image.width} />
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}
