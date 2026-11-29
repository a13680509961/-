// 原文献入口：生成权威数据库检索链接（避免硬编码可能失效或错误的直链，保证每条内容都可溯源）

// PubMed 检索（英文量表/文献）
export function pubmedSearch(term: string): string {
  return `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(term)}`;
}

// 百度学术检索（中文指南/文献）
export function scholarSearch(term: string): string {
  return `https://xueshu.baidu.com/s?wd=${encodeURIComponent(term)}`;
}

// 从量表 source 提取可用于检索的关键词（优先英文全称）
export function scaleSearchTerm(fullName: string, source: string): string {
  if (fullName && /[a-zA-Z]{4}/.test(fullName)) return fullName;
  // 取 source 里第一作者与年份之前的标题部分作为兜底
  return fullName || source;
}
