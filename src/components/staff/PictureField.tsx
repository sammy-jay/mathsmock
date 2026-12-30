import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { QuestionImage } from "@/lib/types";

/** A picture that is on a question already, or one waiting to be sent with it. */
export type Picture = { src: string; alt: string; file?: Blob };

export const pictureOf = (image: QuestionImage | undefined): Picture | null => image ? { src: image.src, alt: image.alt } : null;

/** Chooses a picture by picking, dropping or pasting it, and says what is in it. */
export default function PictureField({ onChange, picture }: { onChange: (picture: Picture | null) => void; picture: Picture | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");
  const local = picture?.file ? picture.src : "";
  useEffect(() => () => { if (local) URL.revokeObjectURL(local); }, [local]);

  const choose = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setProblem("Choose a picture, such as a PNG or JPEG.");
    setProblem("");
    onChange({ src: URL.createObjectURL(file), alt: picture?.alt ?? "", file });
  };

  return (
    <div
      className="field"
      onPaste={(event) => {
        const file = [...event.clipboardData.files].find((item) => item.type.startsWith("image/"));
        if (file) { event.preventDefault(); choose(file); }
      }}
    >
      <span className="field-label">Picture, if it needs one</span>
      <input accept="image/*" aria-label="Choose a picture" className="sr-only" onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ""; }} ref={input} tabIndex={-1} type="file" />
      {picture ? (
        <div className="picture-field">
          {/* eslint-disable-next-line @next/next/no-img-element -- a file still on this computer */}
          <img alt="" onError={() => setProblem("This picture can’t be shown. Choose another one.")} src={picture.src} />
          <div>
            <label htmlFor="q-alt">What it shows</label>
            <input autoComplete="off" className="input" id="q-alt" maxLength={300} onChange={(event) => onChange({ ...picture, alt: event.target.value })} value={picture.alt} />
            <small>Read out to students who can’t see it. Don’t give the answer away.</small>
            <div className="button-row">
              <button className="btn btn-small btn-outline" onClick={() => input.current?.click()} type="button">Change picture</button>
              <button className="btn btn-small btn-outline" onClick={() => { setProblem(""); onChange(null); }} type="button">Remove picture</button>
            </div>
          </div>
        </div>
      ) : (
        <button
          className={`dropzone ${over ? "dropzone-over" : ""}`}
          onClick={() => input.current?.click()}
          onDragLeave={() => setOver(false)}
          onDragOver={(event) => { event.preventDefault(); setOver(true); }}
          onDrop={(event) => { event.preventDefault(); setOver(false); choose(event.dataTransfer.files[0]); }}
          type="button"
        >
          <ImagePlus aria-hidden="true" size={22} /><span><strong>Add a diagram, graph or photo</strong><small>Choose a file, drop it here, or paste it.</small></span>
        </button>
      )}
      {problem && <small className="form-error" role="alert">{problem}</small>}
    </div>
  );
}
