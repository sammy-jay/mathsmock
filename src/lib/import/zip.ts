/* Word and Excel files are zip archives. This reads just enough of the format to
   open them in the browser, so a teacher's paper never leaves their computer until
   they have looked through it. */

const MAX_ENTRY = 60_000_000;

export type Zip = { has: (name: string) => boolean; text: (name: string) => Promise<string>; bytes: (name: string) => Promise<Uint8Array<ArrayBuffer>> };

export class ImportError extends Error {}

export async function openZip(file: Blob): Promise<Zip> {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  const damaged = new ImportError("This file can’t be opened. It may be damaged, or an older kind of file with its name changed.");
  // The list of files is at the end, after a comment of any length.
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw damaged;
  const entries = new Map<string, { method: number; size: number; full: number; at: number }>();
  let at = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    if (at + 46 > buffer.byteLength || view.getUint32(at, true) !== 0x02014b50) throw damaged;
    const nameLength = view.getUint16(at + 28, true);
    entries.set(new TextDecoder().decode(new Uint8Array(buffer, at + 46, nameLength)), {
      method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), full: view.getUint32(at + 24, true), at: view.getUint32(at + 42, true),
    });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  const bytes = async (name: string): Promise<Uint8Array<ArrayBuffer>> => {
    const entry = entries.get(name);
    if (!entry || entry.full > MAX_ENTRY) throw damaged;
    const start = entry.at + 30 + view.getUint16(entry.at + 26, true) + view.getUint16(entry.at + 28, true);
    const packed = new Uint8Array(buffer, start, entry.size);
    if (entry.method === 0) return packed;
    if (entry.method !== 8) throw damaged;
    const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };
  return { has: (name) => entries.has(name), bytes, text: async (name) => new TextDecoder().decode(await bytes(name)) };
}

export function parseXml(source: string): Document {
  const xml = new DOMParser().parseFromString(source, "application/xml");
  if (xml.querySelector("parsererror")) throw new ImportError("This file can’t be read. Open it, save it again, and try once more.");
  return xml;
}

/** The elements directly inside another, whatever prefix the file gives them. */
export const childrenOf = (parent: Element | null | undefined, name?: string): Element[] =>
  parent ? [...parent.children].filter((child) => !name || child.localName === name) : [];
export const childOf = (parent: Element | null | undefined, name: string): Element | undefined => childrenOf(parent, name)[0];
export const allOf = (parent: Element | Document, name: string): Element[] => [...parent.getElementsByTagNameNS("*", name)];
/** An attribute by its name without a prefix. */
export const attribute = (element: Element | undefined, name: string): string | undefined =>
  element && [...element.attributes].find((item) => item.localName === name)?.value;

const RAISED = new Map([..."0123456789+-−=()abcdefghijklmnoprstuvwxyz"].map((char, index) => [char, [..."⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ"][index]]));
const LOWERED = new Map([..."0123456789+-−=()aehijklmnoprstuvx"].map((char, index) => [char, [..."₀₁₂₃₄₅₆₇₈₉₊₋₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ"][index]]));

/** Writes a power or an index in plain text: x² or H₂O, and x^(2/3) for what has no small letters of its own. */
export function shifted(text: string, position: "superscript" | "subscript"): string {
  if (!text.trim()) return text;
  const small = position === "superscript" ? RAISED : LOWERED;
  const letters = [...text];
  if (letters.every((char) => small.has(char) || char === " ")) return letters.map((char) => small.get(char) ?? char).join("");
  return `${position === "superscript" ? "^" : "_"}${letters.length > 1 ? `(${text})` : text}`;
}
