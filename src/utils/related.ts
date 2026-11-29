// 疾病与科普文章关联匹配工具
// 从疾病名提取核心词，匹配常见病详情与健康科普文章。

import { mockArticles, type Article } from '@/data/mockArticles';
import { mockDiseases, type Disease } from '@/data/mockDiseases';

// 提取疾病名的核心词（完整名、去括号、去前缀/后缀变体），用于跨库匹配
function coreTerms(name: string): string[] {
  const terms = new Set<string>();
  const add = (t: string) => {
    const s = t.trim();
    if (s.length >= 2) terms.add(s);
  };
  add(name);
  const noParen = name.replace(/[（(].*?[)）]/g, '').trim();
  add(noParen);
  const noType = noParen.replace(/^[0-9０-９]+\s*型/, '');
  if (noType !== noParen) add(noType);
  for (const pre of ['原发性', '继发性', '特发性', '急性', '慢性', '单纯性', '复发性', '感染性', '非感染性', '良性', '恶性']) {
    if (noParen.startsWith(pre)) add(noParen.slice(pre.length));
  }
  const stripped = noParen.replace(/(性|症|病|综合征)$/, '');
  if (stripped !== noParen) add(stripped);
  return [...terms];
}

// 按名称匹配常见病（含完整处理意见）
export function matchDiseaseByName(name: string): Disease | null {
  const terms = coreTerms(name);
  let best: Disease | null = null;
  let bestScore = 0;
  for (const d of mockDiseases) {
    let score = 0;
    if (terms.includes(d.name)) score = 100;
    else if (terms.some((t) => d.name.includes(t) || t.includes(d.name))) score = 60;
    else if (d.keywords.some((k) => k.length >= 2 && terms.some((t) => t.includes(k) || k.includes(t)))) score = 40;
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

// 按疾病名匹配相关科普文章（标题 > 摘要 > 标签 加权）
export function matchArticlesByDisease(name: string, limit = 6): Article[] {
  const terms = coreTerms(name);
  return mockArticles
    .map((a) => {
      let score = 0;
      for (const t of terms) {
        if (a.title.includes(t)) score += 3;
        else if (a.summary.includes(t)) score += 2;
        else if (a.tag.includes(t)) score += 1;
      }
      return { a, score };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((x) => x.a);
}

// 按疾病列表聚合相关文章（去重）
export function matchArticlesByDiseases(names: string[], limit = 6): Article[] {
  const seen = new Set<string>();
  const out: Article[] = [];
  for (const n of names) {
    for (const a of matchArticlesByDisease(n, 3)) {
      if (seen.has(a.slug)) continue;
      seen.add(a.slug);
      out.push(a);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
