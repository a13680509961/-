export interface DrugIndexEntry {
  /** 药品 ID */
  i: string;
  /** 药品名称 */
  n: string;
  /** 拼音首字母 */
  p: string;
  /** 全拼 */
  y: string;
  /** 西药 / 中成药 */
  k: string;
  /** 药理或科属分类 */
  c: string;
  /** 二级分类 */
  s: string;
  /** 剂型 */
  f: string;
  /** 成分摘录 */
  g: string;
  /** 详情分片序号 */
  h: number;
}

export interface DrugInteraction {
  with: string;
  risk: string;
  note: string;
}

export interface DrugRecord {
  id: string;
  name: string;
  kind: string;
  category: string;
  subCategory: string;
  dosageForm: string;
  indication: string;
  composition: string;
  dosage: string;
  adverseReactions: string;
  contraindications: string[];
  warnings: string;
  drugInteractions: string;
  storage: string;
  validity: string;
  approvals: string[];
  manufacturers: string[];
  source: string;
  interactions: DrugInteraction[];
  shard: number;
}

export interface DrugMeta {
  total: number;
  updatedAt: string;
  shards: number;
  kinds: Record<string, number>;
  categories: Record<string, number>;
  dosageForms: Record<string, number>;
  source: string;
  sourceRepo: string;
  fields: string[];
}

const BASE = import.meta.env.BASE_URL || '/';

let indexPromise: Promise<DrugIndexEntry[]> | null = null;
let metaPromise: Promise<DrugMeta> | null = null;
const shardCache = new Map<number, Promise<Record<string, DrugRecord>>>();

function loadJson<T>(file: string): Promise<T> {
  return fetch(`${BASE}data/${file}`).then((res) => {
    if (!res.ok) throw new Error(`加载失败：${file}（${res.status}）`);
    return res.json() as Promise<T>;
  });
}

export function loadDrugIndex(): Promise<DrugIndexEntry[]> {
  if (!indexPromise) {
    indexPromise = loadJson<DrugIndexEntry[]>('drugs-index.json').catch((err) => {
      indexPromise = null;
      throw err;
    });
  }
  return indexPromise;
}

export function loadDrugMeta(): Promise<DrugMeta> {
  if (!metaPromise) {
    metaPromise = loadJson<DrugMeta>('drugs-meta.json').catch((err) => {
      metaPromise = null;
      throw err;
    });
  }
  return metaPromise;
}

export function loadDrugShard(shard: number): Promise<Record<string, DrugRecord>> {
  let p = shardCache.get(shard);
  if (!p) {
    p = loadJson<Record<string, DrugRecord>>(`drugs/drugs-${String(shard).padStart(2, '0')}.json`).catch((err) => {
      shardCache.delete(shard);
      throw err;
    });
    shardCache.set(shard, p);
  }
  return p;
}

export async function loadDrug(entry: DrugIndexEntry): Promise<DrugRecord | null> {
  const shard = await loadDrugShard(entry.h);
  return shard[entry.i] ?? null;
}

export const DRUG_DISCLAIMER =
  '说明书内容为公开资料原文摘录，未做医学改写；不同厂家的同品种说明书可能存在差异，用药请以手边药品包装内的药监局核准说明书和医师、药师意见为准。';

export const RISK_STYLES: Record<string, string> = {
  高: 'bg-red-50 text-red-600 border-red-200',
  中: 'bg-amber-50 text-amber-700 border-amber-200',
  '低/无': 'bg-neutral-100 text-neutral-500 border-neutral-200',
};