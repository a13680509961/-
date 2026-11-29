// 免费翻译工具 —— 基于 MyMemory API（免费、支持浏览器跨域）
// 用于把国外英文医学内容（药品标签、指南）实时翻译为中文。

const API = 'https://api.mymemory.translated.net/get';
const MAX_CHUNK = 450; // MyMemory 单次请求长度限制（约 500 字节，留余量）

// 会话内缓存：相同文本只翻译一次
const cache = new Map<string, string>();

// 按句子边界切分长文本，避免超过单次请求长度限制
function splitText(text: string, maxLen = MAX_CHUNK): string[] {
  const sentences = text.match(/[^.!?\n]+[.!?]*\s*/g) || [text];
  const chunks: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + s).length > maxLen && cur.trim()) {
      chunks.push(cur);
      cur = s;
    } else {
      cur += s;
    }
  }
  if (cur.trim()) chunks.push(cur);
  return chunks;
}

// 翻译一段文本（自动分段 + 缓存）
export async function translateText(text: string, from = 'en', to = 'zh-CN'): Promise<string> {
  const src = text.trim();
  if (!src) return '';
  const cacheKey = `${from}|${to}|${src}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey)!;

  const chunks = splitText(src);
  const parts: string[] = [];
  for (const chunk of chunks) {
    const url = `${API}?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(`${from}|${to}`)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`翻译失败 (${res.status})`);
    const data = await res.json();
    if (data.responseStatus !== 200 || !data.responseData) {
      throw new Error(data.responseDetails || '翻译服务异常');
    }
    parts.push(String(data.responseData.translatedText || chunk));
  }
  const result = parts.join('');
  cache.set(cacheKey, result);
  return result;
}
