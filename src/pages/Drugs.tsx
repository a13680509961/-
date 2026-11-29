import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Search, Pill, Filter, ChevronRight, Loader2, Database, AlertTriangle, Sparkles, Globe } from 'lucide-react';
import { DRUG_DISCLAIMER, DrugIndexEntry, DrugMeta, loadDrugIndex, loadDrugMeta } from '@/utils/drugs';

const PAGE_SIZE = 30;
const KIND_TABS = ['全部', '西药', '中成药'];
const HOT_SEARCH = ['阿莫西林', '布洛芬', '二甲双胍', '阿托伐他汀', '连花清瘟', '蒙脱石散', '奥美拉唑'];

export default function Drugs() {
  const [index, setIndex] = useState<DrugIndexEntry[]>([]);
  const [meta, setMeta] = useState<DrugMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('全部');
  const [cat, setCat] = useState('全部');
  const [form, setForm] = useState('全部');
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    let alive = true;
    Promise.all([loadDrugIndex(), loadDrugMeta()])
      .then(([idx, m]) => {
        if (!alive) return;
        setIndex(idx);
        setMeta(m);
      })
      .catch((err) => alive && setError(err instanceof Error ? err.message : String(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(
    () => (meta ? Object.entries(meta.categories).sort((a, b) => b[1] - a[1]) : []),
    [meta]
  );
  const forms = useMemo(
    () => (meta ? Object.entries(meta.dosageForms).sort((a, b) => b[1] - a[1]).filter(([, n]) => n >= 20) : []),
    [meta]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return index.filter((d) => {
      if (kind !== '全部' && d.k !== kind) return false;
      if (cat !== '全部' && d.c !== cat) return false;
      if (form !== '全部' && d.f !== form) return false;
      if (!q) return true;
      return d.n.toLowerCase().includes(q) || d.p.includes(q) || d.y.includes(q) || d.g.toLowerCase().includes(q);
    });
  }, [index, query, kind, cat, form]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [query, kind, cat, form]);

  const visible = filtered.slice(0, limit);
  const hasFilter = kind !== '全部' || cat !== '全部' || form !== '全部' || query.trim() !== '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900">药品说明书库</h1>
          <Link to="/fda-drugs" className="btn-secondary whitespace-nowrap">
            <Globe className="w-4 h-4" />国际药品查询（FDA）
          </Link>
        </div>
        <p className="text-neutral-500 max-w-3xl mt-3">
          收录 {index.length || '…'} 份市售药品说明书原文摘录，覆盖适应症、成分、用法用量、不良反应、禁忌、注意事项、药物相互作用与批准文号，支持按名称、拼音首字母、成分检索。
        </p>
      </div>

      {error && (
        <div className="card p-5 mb-6 border-red-200 bg-red-50/60 text-sm text-red-600 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>说明书数据加载失败：{error}。请确认 `public/data/` 下的药品数据文件存在后刷新页面。</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: '收录说明书', value: index.length ? `${index.length} 份` : '—', icon: Database },
          { label: '西药', value: meta ? `${meta.kinds['西药'] ?? 0}` : '—', icon: Pill },
          { label: '中成药', value: meta ? `${meta.kinds['中成药'] ?? 0}` : '—', icon: Sparkles },
          { label: '药物相互作用', value: '13,316 条', icon: AlertTriangle },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon className="w-4 h-4 text-primary mb-2" />
            <p className="font-display text-xl font-bold text-neutral-900">{s.value}</p>
            <p className="text-xs text-neutral-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card p-5 sm:p-6 mb-8 space-y-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入药品名称、拼音首字母（如 amxl）或成分…"
            className="input-base pl-11"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-400 mr-1">热门：</span>
          {HOT_SEARCH.map((h) => (
            <button
              key={h}
              onClick={() => setQuery(h)}
              className="px-2.5 py-1 rounded-full text-xs bg-neutral-100 text-neutral-600 hover:bg-primary/10 hover:text-primary transition-colors"
            >
              {h}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {KIND_TABS.map((k) => (
            <button key={k} onClick={() => setKind(k)} className={`tag ${kind === k ? 'tag-active' : 'tag-default'}`}>
              {k}
            </button>
          ))}
          <span className="hidden sm:inlne-flex items-center gap-1 text-xs text-neutral-400 ml-2">
            <Filter className="w-3.5 h-3.5" />筛选
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="input-base !py-2.5 text-sm">
            <option value="全部">全部药理 / 科属分类</option>
            {categories.map(([name, n]) => (
              <option key={name} value={name}>
                {name}（{n}）
              </option>
            ))}
          </select>
          <select value={form} onChange={(e) => setForm(e.target.value)} className="input-base !py-2.5 text-sm">
            <option value="全部">全部剂型</option>
            {forms.map(([name, n]) => (
              <option key={name} value={name}>
                {name}（{n}）
              </option>
            ))}
          </select>
        </div>

        {hasFilter && (
          <div className="flex items-center justify-between text-sm text-neutral-500">
            <span>
              命中 <b className="text-primary">{filtered.length}</b> 条
            </span>
            <button
              onClick={() => {
                setQuery('');
                setKind('全部');
                setCat('全部');
                setForm('全部');
              }}
              className="text-primary hover:underline"
            >
              清除筛选
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-neutral-400">
          <Loader2 className="w-5 h-5 animate-spin" />正在加载说明书索引…
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-20">
          <Pill className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <p className="text-neutral-500">没有找到匹配的药品，换个名称或拼音试试</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {visible.map((d, idx) => (
              <Link
                key={d.i}
                to={`/drugs/${d.i}`}
                className="card p-5 block group hover:-translate-y-0.5 animate-fadeIn"
                style={{ animationDelay: `${Math.min(idx, 12) * 0.03}s` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h3 className="font-display text-base sm:text-lg font-semibold text-neutral-900 group-hover:text-primary transition-colors">
                        {d.n}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                          d.k === '中成药'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {d.k}
                      </span>
                      {d.f !== '其他' && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-neutral-100 text-neutral-500">{d.f}</span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 mb-2">
                      {d.c}
                      {d.s ? ` · ${d.s}` : ''}
                      {d.g ? ` · 成分：${d.g}` : ''}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-neutral-300 group-hover:text-primary transition-colors shrink-0 mt-1" />
                </div>
              </Link>
            ))}
          </div>

          <div className="flex flex-col items-center gap-3 mt-8">
            <p className="text-xs text-neutral-400">
              已显示 {visible.length} / {filtered.length} 条
            </p>
            {visible.length < filtered.length && (
              <button onClick={() => setLimit((v) => v + PAGE_SIZE * 2)} className="btn-secondary text-sm">
                加载更多
              </button>
            )}
          </div>
        </>
      )}

      <div className="mt-10 card p-5 bg-amber-50/50 border-amber-200/60">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-sm text-neutral-600 leading-relaxed">
            <p className="font-medium text-neutral-800 mb-1">用药提示</p>
            <p>{DRUG_DISCLAIMER}</p>
            {meta && (
              <p className="text-xs text-neutral-500 mt-2">
                数据来源：{meta.source}（整理自 {meta.sourceRepo}），更新于 {meta.updatedAt}。
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}