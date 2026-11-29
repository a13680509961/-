// ICD-11 疾病库数据加载（运行时从 public/data/icd11.json 加载，避免进入 JS 主包）

export interface Icd11Entry {
  code: string;
  name: string;
  chapterCode: string;
  chapter: string;
  block: string;
  department: string;
}

export interface Icd11Chapter {
  code: string;
  name: string;
  count: number;
}

export interface Icd11Data {
  source: string;
  total: number;
  chapters: Icd11Chapter[];
  entries: Icd11Entry[];
}

const BASE = import.meta.env.BASE_URL || '/';

let cache: Icd11Data | null = null;

export async function loadIcd11(): Promise<Icd11Data> {
  if (cache) return cache;
  const res = await fetch(`${BASE}data/icd11.json`);
  if (!res.ok) throw new Error(`加载疾病库失败: ${res.status}`);
  cache = await res.json();
  return cache;
}
