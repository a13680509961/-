// OpenFDA 国际药品查询 —— 美国 FDA 公开数据（英文）
// 端点：https://api.fda.gov/drug/label.json ，免费、支持浏览器跨域（CORS）。

export interface FdaDrug {
  id: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  route: string;
  pharmClass: string;
  substanceName: string;
  indications: string;
  dosage: string;
  contraindications: string;
  boxedWarning: string;
  warnings: string;
  adverseReactions: string;
  drugInteractions: string;
  pregnancy: string;
  mechanism: string;
  source: string;
}

const BASE = 'https://api.fda.gov';

const s = (arr?: unknown): string => (Array.isArray(arr) && arr.length ? String(arr[0]) : '');
const t = (arr?: unknown): string => (Array.isArray(arr) && arr.length ? arr.map((x) => String(x)).join('\n\n') : '');

function mapResult(r: any): FdaDrug {
  const fda = r.openfda || {};
  return {
    id: String(r.id || ''),
    brandName: s(fda.brand_name),
    genericName: s(fda.generic_name),
    manufacturer: s(fda.manufacturer_name),
    route: s(fda.route),
    pharmClass: s(fda.pharm_class_epc) || s(fda.pharm_class_moa),
    substanceName: s(fda.substance_name),
    indications: t(r.indications_and_usage),
    dosage: t(r.dosage_and_administration),
    contraindications: t(r.contraindications),
    boxedWarning: t(r.boxed_warning),
    warnings: t(r.warnings_and_cautions),
    adverseReactions: t(r.adverse_reactions),
    drugInteractions: t(r.drug_interactions),
    pregnancy: t(r.pregnancy),
    mechanism: t(r.mechanism_of_action),
    source: 'U.S. FDA OpenFDA',
  };
}

// 按通用名或商品名搜索（先通用名，无结果时回退商品名）
export async function searchFdaDrugs(query: string, limit = 20): Promise<FdaDrug[]> {
  const q = query.trim();
  if (!q) return [];
  const trySearch = async (field: string): Promise<FdaDrug[]> => {
    const search = `${field}:"${q}"`;
    const url = `${BASE}/drug/label.json?search=${encodeURIComponent(search)}&limit=${limit}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`请求失败 (${res.status})`);
    const data = await res.json();
    if (data.error) throw new Error(data.error.message || '查询出错');
    return (data.results || []).map(mapResult);
  };

  const generic = await trySearch('openfda.generic_name');
  if (generic.length > 0) return generic;
  // 通用名无结果，回退商品名
  return trySearch('openfda.brand_name');
}
