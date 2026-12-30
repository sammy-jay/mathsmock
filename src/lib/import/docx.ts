import type { Line } from "@/lib/import/parse";
import { allOf, attribute, childOf, childrenOf, openZip, parseXml, shifted, type Zip } from "@/lib/import/zip";

/* Reads the text of a Word document in the order it is on the page, with the
   numbers and letters that Word adds to lists by itself and the pictures. */

const PICTURES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", webp: "image/webp" };
const EQUATION = "It has an equation. Check that it came through correctly.";
const UNREADABLE = "It has a drawing that can’t be read from the file. Add it as a picture.";

type Level = { format: string; label: string; start: number };
type Numbering = { abstractOf: Map<string, string>; levels: Map<string, Level[]>; starts: Map<string, number> };

async function readNumbering(zip: Zip): Promise<Numbering> {
  const numbering: Numbering = { abstractOf: new Map(), levels: new Map(), starts: new Map() };
  if (!zip.has("word/numbering.xml")) return numbering;
  const xml = parseXml(await zip.text("word/numbering.xml"));
  for (const item of allOf(xml, "abstractNum")) {
    numbering.levels.set(attribute(item, "abstractNumId") ?? "", childrenOf(item, "lvl").map((level) => ({
      format: attribute(childOf(level, "numFmt"), "val") ?? "decimal",
      label: attribute(childOf(level, "lvlText"), "val") ?? "",
      start: Number(attribute(childOf(level, "start"), "val") ?? 1),
    })));
  }
  for (const item of allOf(xml, "num")) {
    const id = attribute(item, "numId") ?? "";
    numbering.abstractOf.set(id, attribute(childOf(item, "abstractNumId"), "val") ?? "");
    for (const override of childrenOf(item, "lvlOverride")) {
      const start = attribute(childOf(override, "startOverride"), "val");
      if (start !== undefined) numbering.starts.set(`${id}/${attribute(override, "ilvl") ?? 0}`, Number(start));
    }
  }
  return numbering;
}

const roman = (value: number): string =>
  ([[100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]] as const)
    .reduce(({ left, text }, [size, letters]) => ({ left: left % size, text: text + letters.repeat(Math.floor(left / size)) }), { left: value, text: "" }).text;
const letter = (value: number) => String.fromCharCode(97 + ((value - 1) % 26)).repeat(Math.ceil(value / 26));
const FORMATS: Record<string, (value: number) => string> = {
  lowerLetter: letter, upperLetter: (value) => letter(value).toUpperCase(), lowerRoman: roman, upperRoman: (value) => roman(value).toUpperCase(), bullet: () => "•", none: () => "",
};

/** Counts lists the way Word does: each level starts again after a line at a level above it. */
function listCounter({ abstractOf, levels, starts }: Numbering) {
  const counts = new Map<string, number[]>();
  const begun = new Set<string>();
  return (numId: string, level: number): string => {
    const abstract = abstractOf.get(numId);
    const all = levels.get(abstract ?? "");
    const own = all?.[level];
    if (!all || !own || abstract === undefined) return "";
    const count = counts.get(abstract) ?? [];
    const override = starts.get(`${numId}/${level}`);
    if (override !== undefined && !begun.has(`${numId}/${level}`)) count[level] = override - 1;
    begun.add(`${numId}/${level}`);
    count[level] = (count[level] ?? own.start - 1) + 1;
    count.length = level + 1;
    counts.set(abstract, count);
    if (own.format === "bullet") return "• ";
    const label = own.label.replace(/%(\d)/g, (_, digit: string) => {
      const index = Number(digit) - 1;
      const value = count[index] ?? all[index]?.start ?? 1;
      return (FORMATS[all[index]?.format ?? "decimal"] ?? String)(value);
    });
    return label ? `${label} ` : "";
  };
}

/** An equation as one line of text. */
function mathText(node: Element): string {
  const part = (name: string) => mathText(childOf(node, name) ?? node.ownerDocument.createElement("none"));
  const wrap = (text: string) => (/^[\p{L}\p{N}.]*$/u.test(text) ? text : `(${text})`);
  if (node.localName === "t") return node.textContent ?? "";
  if (node.localName === "f") return `${wrap(part("num"))}/${wrap(part("den"))}`;
  if (node.localName === "sSup") return `${wrap(part("e"))}${shifted(part("sup"), "superscript")}`;
  if (node.localName === "sSub") return `${part("e")}${shifted(part("sub"), "subscript")}`;
  if (node.localName === "sSubSup") return `${part("e")}${shifted(part("sub"), "subscript")}${shifted(part("sup"), "superscript")}`;
  if (node.localName === "rad") {
    const degree = part("deg");
    return `${degree ? shifted(degree, "superscript") : ""}√${wrap(part("e"))}`;
  }
  if (node.localName === "d") return `(${childrenOf(node, "e").map(mathText).join(", ")})`;
  if (/Pr$/.test(node.localName)) return "";
  return childrenOf(node).map(mathText).join("");
}

export async function readDocx(file: Blob): Promise<{ lines: Line[]; pictures: Blob[] }> {
  const zip = await openZip(file);
  const body = allOf(parseXml(await zip.text("word/document.xml")), "body")[0];
  const label = listCounter(await readNumbering(zip));
  const targets = new Map<string, string>();
  if (zip.has("word/_rels/document.xml.rels")) {
    for (const item of allOf(parseXml(await zip.text("word/_rels/document.xml.rels")), "Relationship")) {
      targets.set(attribute(item, "Id") ?? "", attribute(item, "Target") ?? "");
    }
  }
  /** Lists can be set by a paragraph's style instead of on the paragraph itself. */
  const styles = new Map<string, Element>();
  if (zip.has("word/styles.xml")) {
    for (const style of allOf(parseXml(await zip.text("word/styles.xml")), "style")) {
      const list = childOf(childOf(style, "pPr"), "numPr");
      if (list) styles.set(attribute(style, "styleId") ?? "", list);
    }
  }

  const lines: Line[] = [];
  const pictures: Blob[] = [];

  const readParagraph = async (paragraph: Element) => {
    const properties = childOf(paragraph, "pPr");
    const list = childOf(properties, "numPr") ?? styles.get(attribute(childOf(properties, "pStyle"), "val") ?? "");
    const numId = attribute(childOf(list, "numId"), "val");
    let line: Line = { text: numId && numId !== "0" ? label(numId, Number(attribute(childOf(list, "ilvl"), "val") ?? 0)) : "" };
    const visit = async (node: Element, position: string | undefined): Promise<void> => {
      switch (node.localName) {
        // A drawing is often stored twice, the second time for old versions of Word.
        case "Fallback": case "pPr": case "rPr": case "instrText": case "del": return;
        case "t": {
          const text = node.textContent ?? "";
          line.text += position === "superscript" || position === "subscript" ? shifted(text, position) : text;
          return;
        }
        case "tab": line.text += "\t"; return;
        case "noBreakHyphen": line.text += "-"; return;
        case "br": case "cr":
          lines.push(line);
          line = { text: "" };
          return;
        case "oMath":
          line.text += mathText(node);
          line.warning = EQUATION;
          return;
        case "blip": {
          const target = targets.get(attribute(node, "embed") ?? "") ?? "";
          const type = PICTURES[target.split(".").at(-1)?.toLowerCase() ?? ""];
          const name = target.startsWith("/") ? target.slice(1) : `word/${target}`;
          if (type && zip.has(name)) {
            pictures.push(new Blob([await zip.bytes(name)], { type }));
            (line.pictures ??= []).push(pictures.length - 1);
          } else line.warning = UNREADABLE;
          return;
        }
        case "imagedata": case "chart": case "wsp": line.warning = UNREADABLE; break;
      }
      const shift = node.localName === "r" ? attribute(childOf(childOf(node, "rPr"), "vertAlign"), "val") : position;
      for (const child of childrenOf(node)) await visit(child, shift);
    };
    for (const child of childrenOf(paragraph)) await visit(child, undefined);
    lines.push(line);
  };
  const readBlock = async (block: Element): Promise<void> => {
    if (block.localName === "p") return readParagraph(block);
    if (block.localName === "sectPr") return;
    for (const child of childrenOf(block)) await readBlock(child);
  };
  await readBlock(body);
  return { lines, pictures };
}
