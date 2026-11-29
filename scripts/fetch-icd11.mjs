// 抓取 WHO ICD-11 中文版全类目（MMS），批次 BFS + 高并发 + 断点续传
// 用法：NO_PROXY='*' node scripts/fetch-icd11.mjs
import { writeFileSync, readFileSync, existsSync } from 'fs';

const CLIENT_ID = process.env.ICD_CLIENT_ID;
const CLIENT_SECRET = process.env.ICD_CLIENT_SECRET;
const RELEASE = '2024-01';
const BASE = `https://id.who.int/icd/release/11/${RELEASE}/mms`;
const OUT = 'scripts/icd11-raw.json';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('缺少凭据');
  process.exit(1);
}

let token = '';
async function getToken() {
  const r = await fetch('https://icdaccessmanagement.who.int/connect/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: CLIENT_ID, client_secret: CLIENT_SECRET }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('token 失败');
  token = j.access_token;
}
const H = () => ({ Authorization: `Bearer ${token}`, 'API-Version': 'v2', 'Accept-Language': 'zh', Accept: 'application/json' });
const https = (u) => u.replace(/^http:\/\//, 'https://');

async function fetchEntity(url, retry = 2) {
  for (let i = 0; i <= retry; i++) {
    try {
      const r = await fetch(https(url), { headers: H() });
      if (r.status === 401) { await getToken(); continue; }
      if (r.status !== 200) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if (i === retry) throw e;
      await new Promise((res) => setTimeout(res, 500));
    }
  }
}

await getToken();
console.log('token 已获取');

// 断点续传：已有结果则从磁盘恢复
const seen = new Set();
const entities = [];
const parentMap = new Map();
if (existsSync(OUT)) {
  const saved = JSON.parse(readFileSync(OUT, 'utf8'));
  if (saved.entities) {
    saved.entities.forEach((e) => { entities.push(e); seen.add(e.id); if (e.parent) parentMap.set(e.id, e.parent); });
    console.log(`从磁盘恢复 ${entities.length} 个已抓实体`);
  }
}

const root = await fetchEntity(BASE);
let queue = [];
for (const c of root.child || []) {
  const u = typeof c === 'string' ? c : c['@id'];
  if (u && !seen.has(u)) queue.push(https(u));
}

const BATCH = 60;
let round = 0;
const t0 = Date.now();

while (queue.length > 0) {
  round++;
  const batch = queue.splice(0, BATCH);
  const results = await Promise.all(batch.map((url) => fetchEntity(url).catch(() => null)));

  let pushed = 0;
  for (let i = 0; i < batch.length; i++) {
    const e = results[i];
    const url = batch[i];
    if (!e) continue;
    seen.add(url);
    const id = url.split('/').pop();
    entities.push({
      id,
      code: e.code || '',
      title: (e.title && e.title['@value']) || '',
      parent: parentMap.get(url) || '',
      hasChild: !!(e.child && e.child.length),
    });
    for (const c of e.child || []) {
      const cu = typeof c === 'string' ? c : c['@id'];
      if (!cu) continue;
      const cuu = https(cu);
      if (!seen.has(cuu) && !parentMap.has(cuu)) {
        parentMap.set(cuu, url);
        queue.push(cuu);
        pushed++;
      }
    }
  }

  if (round % 5 === 0 || queue.length === 0) {
    const el = ((Date.now() - t0) / 1000).toFixed(0);
    console.log(`轮 ${round} | 已抓 ${entities.length} | 队列 ${queue.length} | 用时 ${el}s`);
    // 每轮落盘，防丢
    writeFileSync(OUT, JSON.stringify({ entities, count: entities.length }), 'utf8');
  }
}

console.log(`完成：共 ${entities.length} 实体，用时 ${((Date.now() - t0) / 1000).toFixed(0)}s`);
console.log(`含编码: ${entities.filter((e) => e.code).length} | 叶子: ${entities.filter((e) => !e.hasChild).length}`);
writeFileSync(OUT, JSON.stringify({ entities, count: entities.length }), 'utf8');
