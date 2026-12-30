export type RosterLine = { name: string; guardianEmail?: string };

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

/**
 * Reads names typed or pasted one to a line, each with a parent or guardian's
 * email after it if there is one: "Amina Bello, parent@example.com".
 */
export function readRoster(text: string): { people: RosterLine[]; unclear: string[] } {
  const people: RosterLine[] = [];
  const unclear: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const words = line.split(/[\s,;<>]+/).filter(Boolean);
    const address = words.find((word) => word.includes("@"));
    const name = (address ? line.replace(address, " ") : line).replace(/[<>;\t]/g, " ").trim().replace(/\s+/g, " ").replace(/\s*,\s*$/, "").replace(/^,\s*/, "");
    if (!name && !address) continue;
    if (!name || (address && !EMAIL.test(address))) unclear.push(line.trim());
    else people.push({ name, ...(address ? { guardianEmail: address.toLowerCase() } : {}) });
  }
  return { people, unclear };
}
