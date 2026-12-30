/* Pictures are made smaller in the browser before they are sent. That keeps exams
   quick to load on a phone, and leaves behind the place and time that cameras
   write inside a photo. */

const MAX_SIDE = 1400;
const MAX_BYTES = 1_400_000;
const UNREADABLE = "This picture can’t be opened. Use a PNG or JPEG picture.";

const encode = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

export async function shrinkPicture(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => { throw new Error(UNREADABLE); });
    const longest = Math.max(image.naturalWidth, image.naturalHeight);
    if (!longest) throw new Error(UNREADABLE);
    const canvas = document.createElement("canvas");
    for (let side = Math.min(MAX_SIDE, longest); side > 200; side = Math.round(side * 0.7)) {
      canvas.width = Math.max(1, Math.round((image.naturalWidth * side) / longest));
      canvas.height = Math.max(1, Math.round((image.naturalHeight * side) / longest));
      const context = canvas.getContext("2d");
      if (!context) throw new Error(UNREADABLE);
      // Diagrams with a see-through background are drawn to be seen on white.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      // Browsers that can't write WebP give back a PNG here, which is fine if it is small enough.
      for (const [type, quality] of [["image/webp", 0.9], ["image/jpeg", 0.88]] as const) {
        const blob = await encode(canvas, type, quality);
        if (blob && blob.size <= MAX_BYTES) return blob;
      }
    }
    throw new Error("This picture is too big. Use a smaller one.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Sends a picture and returns where it now lives. */
export async function uploadPicture(file: Blob): Promise<{ src: string; width: number; height: number }> {
  const body = await shrinkPicture(file);
  const response = await fetch("/api/staff/images", { method: "POST", headers: { "Content-Type": body.type }, body }).catch(() => null);
  const result = await response?.json().catch(() => null) as { image?: { src: string; width: number; height: number }; error?: string } | null | undefined;
  if (!response?.ok || !result?.image) throw new Error(result?.error ?? "The picture couldn’t be sent. Check your connection and try again.");
  return result.image;
}
