import { allOf, attribute, childOf, childrenOf, openZip, parseXml, shifted } from "@/lib/import/zip";

/** Text that may be in several pieces, some of them raised or lowered. */
const richText = (node: Element): string => {
  const runs = childrenOf(node, "r");
  if (!runs.length) return childOf(node, "t")?.textContent ?? "";
  return runs.map((run) => {
    const text = childOf(run, "t")?.textContent ?? "";
    const position = attribute(childOf(childOf(run, "rPr"), "vertAlign"), "val");
    return position === "superscript" || position === "subscript" ? shifted(text, position) : text;
  }).join("");
};

const columnOf = (reference: string): number =>
  [...reference.replace(/\d/g, "")].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;

/** Reads the first sheet of an Excel workbook as rows of text. */
export async function readXlsx(file: Blob): Promise<string[][]> {
  const zip = await openZip(file);
  const shared = zip.has("xl/sharedStrings.xml") ? allOf(parseXml(await zip.text("xl/sharedStrings.xml")), "si").map(richText) : [];
  const firstId = attribute(allOf(parseXml(await zip.text("xl/workbook.xml")), "sheet")[0], "id");
  const link = allOf(parseXml(await zip.text("xl/_rels/workbook.xml.rels")), "Relationship").find((item) => attribute(item, "Id") === firstId);
  const target = attribute(link, "Target") ?? "worksheets/sheet1.xml";
  const sheet = parseXml(await zip.text(target.startsWith("/") ? target.slice(1) : `xl/${target}`));
  return allOf(sheet, "row").map((row) => {
    const cells: string[] = [];
    childrenOf(row, "c").forEach((cell, index) => {
      const type = attribute(cell, "t");
      const value = childOf(cell, "v")?.textContent ?? "";
      const inline = childOf(cell, "is");
      cells[columnOf(attribute(cell, "r") ?? "") >= 0 ? columnOf(attribute(cell, "r") ?? "") : index] =
        type === "s" ? shared[Number(value)] ?? "" : type === "inlineStr" && inline ? richText(inline) : type === "b" ? (value === "1" ? "True" : "False") : value;
    });
    return Array.from(cells, (cell) => cell ?? "");
  });
}
