/**
 * Reads the first sheet of an .xlsx file as rows of text, in the browser.
 * An .xlsx file is a zip of XML parts, so this needs no spreadsheet library.
 */
const MAX_PART = 60 * 1024 * 1024;

async function unzip(file: Blob): Promise<(path: string) => Promise<Document | null>> {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end -= 1;
  if (end < 0) throw new Error('Not a zip file');

  const parts = new Map<string, { method: number; size: number; full: number; offset: number }>();
  let at = view.getUint32(end + 16, true);
  for (let count = view.getUint16(end + 10, true); count > 0; count -= 1) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new Error('Damaged zip file');
    const nameLength = view.getUint16(at + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(buffer, at + 46, nameLength));
    parts.set(name, {
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      full: view.getUint32(at + 24, true),
      offset: view.getUint32(at + 42, true),
    });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }

  return async (path) => {
    const part = parts.get(path);
    if (!part) return null;
    if (part.full > MAX_PART) throw new Error('Sheet is too large');
    const start = part.offset + 30 + view.getUint16(part.offset + 26, true) + view.getUint16(part.offset + 28, true);
    const packed = new Blob([new Uint8Array(buffer, start, part.size)]);
    const text = part.method === 0 ? await packed.text() : await new Response(packed.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    return new DOMParser().parseFromString(text, 'application/xml');
  };
}

const tags = (node: Document | Element, name: string) => [...node.getElementsByTagNameNS('*', name)];

/** "AB12" → 27, counting from zero. */
const columnOf = (reference: string) => [...reference.replace(/\d+/g, '')].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;

export async function readXlsx(file: Blob): Promise<string[][]> {
  const part = await unzip(file);
  const workbook = await part('xl/workbook.xml');
  const links = await part('xl/_rels/workbook.xml.rels');
  if (!workbook || !links) throw new Error('Not a workbook');

  const sheetId = tags(workbook, 'sheet')[0]?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
  const target = tags(links, 'Relationship').find((link) => link.getAttribute('Id') === sheetId)?.getAttribute('Target');
  const sheet = target ? await part(target.startsWith('/') ? target.slice(1) : `xl/${target}`) : null;
  if (!sheet) throw new Error('No sheet found');

  const strings = await part('xl/sharedStrings.xml');
  // A shared string can be split into styled runs; phonetic hints (rPh) are not part of the text.
  const textOf = (node: Element) => tags(node, 't').filter((run) => (run.parentNode as Element).localName !== 'rPh').map((run) => run.textContent).join('');
  const shared = strings ? tags(strings, 'si').map(textOf) : [];

  return tags(sheet, 'row').map((row) => {
    const cells: string[] = [];
    tags(row, 'c').forEach((cell, index) => {
      const reference = cell.getAttribute('r');
      const type = cell.getAttribute('t');
      const value = tags(cell, 'v')[0]?.textContent ?? '';
      cells[reference ? columnOf(reference) : index] = type === 's' ? shared[Number(value)] ?? '' : type === 'inlineStr' ? textOf(cell) : value;
    });
    return Array.from(cells, (cell) => cell ?? '');
  });
}
