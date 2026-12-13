import { instrumentImageUrl } from '@/lib/instrumentSeo.js';

export interface InstrumentCategory {
  id: number;
  name: string;
}

export interface InstrumentGroup {
  id: number;
  categoryId: number;
  name: string;
}

export interface SurgicalInstrument {
  id: number;
  categoryId: number;
  groupId: number;
  name: string;
  description: string;
  detailedDescription?: string;
  uses?: string | string[];
  parts?: string | string[];
  mechanism?: string;
  commonProcedures?: string | string[];
  clinicalTip?: string;
  imageName?: string;
}

export function normalizeList(val?: string | string[]): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((s) => s.trim()).filter(Boolean);
  return val
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export interface InstrumentsDataset {
  categories: InstrumentCategory[];
  groups: InstrumentGroup[];
  instruments: SurgicalInstrument[];
}

export function slugifyInstrument(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getInstrumentImageUrl(imageName?: string): string | null {
  return instrumentImageUrl(imageName);
}

let cachedDataset: InstrumentsDataset | null = null;

export async function fetchInstrumentsDataset(): Promise<InstrumentsDataset> {
  if (cachedDataset) return cachedDataset;
  const res = await fetch("/medortho/instruments/instruments_data.json");
  if (!res.ok) {
    throw new Error(`Failed to load instruments_data.json (${res.status})`);
  }
  const data = (await res.json()) as InstrumentsDataset;
  cachedDataset = data;
  return data;
}
