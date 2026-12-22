import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'csv-parse/sync';

// Rendered once at build time into a static schools.json.
export const dynamic = 'force-static';

const CSV_PATH = path.join(process.cwd(), 'api', 'data', 'extracted_information.csv');

export async function GET() {
  const data = parse(await readFile(CSV_PATH, 'utf-8'), {
    bom: true,
    columns: true,
    cast: (value) => (value === 'N/A' ? '' : value),
  });
  return Response.json({ data });
}
