import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Pill, Globe, Loader2, AlertCircle, ChevronDown, ChevronUp,
  Info, ArrowLeft, Building2, ShieldAlert,
} from 'lucide-react';
import { searchFdaDrugs, type FdaDrug } from '@/utils/openfda';
import { translateText } from '@/utils/translate';

function Section({ label, text }: { label: string; text: string }) {
  const [zh, setZh] = useState('');
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading');
  const [showEn, setShowEn] = useState(false);

  useEffect(() => {
    if (!text) return;
    let alive = true;
    setStatus('loading');
    setShowEn(false);
    translateText(text)
      .then((t) => {
        if (alive) {
          setZh(t);
          setStatus('done');
        }
      })
      .catch(() => {
        if (alive) setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, [text]);

  if (!text) return null;
  return (
    <div className="border-t border-neutral-100 pt-4 mt-4 first:mt-0 first:pt-0 first:border-t-0">
      <h4 className="text-sm font-semibold text-neutral-900 mb-2">{label}</h4>
      {status === 'loading' && (
        <p className="text-sm text-neutral-400 flex items-center gap-2"><Loader2 className="w-3.5 h-3.5 animate-spin" />翻译中…</p>
      )}
      {status === 'error' && (
        <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">{text}</p>
      )}
      {status === 'done' && (
        <div>
          <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">{zh}</p>
          <button onClick={() => setShowEn((v) => !v)} className="text-xs text-primary hover:underline mt-2">
            {showEn ? '收起英文原文' : '查看英文原文'}
          </button>
          {showEn && (
            <p className="text-xs text-neutral-400 leading-relaxed whitespace-pre-wrap mt-2 max-h-64 overflow-y-auto">{text}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function DrugInternational() {
  const [query, setQuery] = useState('');
  const [drugs, setDrugs] = useState<FdaDrug[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const doSearch = async () => {
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    setError('');
    setDrugs([]);
    setSearched(true);
    setExpanded(null);
    try {
      const results = await searchFdaDrugs(q, 20);
      setDrugs(results);
      if (results.length === 0) setError('未找到相关药品，请尝试英文通用名（如 metformin、ibuprofen、aspirin）。');
    } catch (e) {
      setError('查询失败或超时。OpenFDA 为美国服务器，跨境访问可能较慢，请稍后重试。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <Link to="/drugs" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" />返回药品库
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900">国际药品查询</h1>
        </div>
        <p className="text-neutral-500 leading-relaxed">
          查询美国 FDA 批准的药品标签与说明书（适应症、用法用量、禁忌、警告、不良反应、相互作用等）。
          数据实时来自 OpenFDA，并自动翻译为中文（可切换查看英文原文）。输入英文通用名（generic name）或商品名。
        </p>
      </div>

      {/* 搜索框 */}
      <div className="card p-4 mb-6">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              className="input-base pl-10"
              placeholder="输入英文药名，如 metformin / ibuprofen / Lipitor"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && doSearch()}
            />
          </div>
          <button onClick={doSearch} disabled={loading} className="btn-primary whitespace-nowrap">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            查询
          </button>
        </div>
        <div className="flex items-center gap-2 mt-3 text-xs text-neutral-400">
          <Info className="w-3.5 h-3.5" />
          <span>OpenFDA 为美国服务器，首次查询可能需 10–30 秒；内容自动翻译为中文，免费翻译接口有每日额度，超限时自动显示英文原文。</span>
        </div>
      </div>

      {/* 状态 */}
      {loading && (
        <div className="card p-12 text-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
          <p className="text-neutral-500">正在查询 OpenFDA，请稍候…</p>
        </div>
      )}

      {!loading && error && (
        <div className="card p-8 text-center border-warning/30 bg-warning/5">
          <AlertCircle className="w-8 h-8 text-warning mx-auto mb-3" />
          <p className="text-neutral-600 mb-4">{error}</p>
        </div>
      )}

      {/* 结果 */}
      {!loading && !error && drugs.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs text-neutral-400">共 {drugs.length} 条结果（按英文药名匹配）</div>
          {drugs.map((d) => {
            const isOpen = expanded === d.id;
            return (
              <div key={d.id} className="card overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : d.id)}
                  className="w-full p-5 flex items-start gap-4 text-left hover:bg-neutral-50/60 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-neutral-900">{d.brandName || '（无商品名）'}</h3>
                      {d.genericName && <span className="text-xs text-neutral-500">{d.genericName}</span>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1 flex-wrap">
                      {d.manufacturer && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{d.manufacturer}</span>}
                      {d.route && <span>{d.route}</span>}
                      {d.pharmClass && <span className="truncate">{d.pharmClass}</span>}
                    </div>
                  </div>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-neutral-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-neutral-400 shrink-0" />}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5">
                    <Section label="适应症 Indications" text={d.indications} />
                    <Section label="用法用量 Dosage & Administration" text={d.dosage} />
                    <Section label="禁忌 Contraindications" text={d.contraindications} />
                    <Section label="黑框警告 Boxed Warning" text={d.boxedWarning} />
                    <Section label="警告与注意事项 Warnings" text={d.warnings} />
                    <Section label="不良反应 Adverse Reactions" text={d.adverseReactions} />
                    <Section label="药物相互作用 Drug Interactions" text={d.drugInteractions} />
                    <Section label="孕期使用 Pregnancy" text={d.pregnancy} />
                    <Section label="作用机制 Mechanism of Action" text={d.mechanism} />
                    <div className="text-xs text-neutral-400 mt-4 pt-3 border-t border-neutral-100">数据来源：{d.source} · 英文原文</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loading && !error && searched && drugs.length === 0 && (
        <div className="card p-8 text-center">
          <p className="text-neutral-500 mb-2">暂无结果</p>
          <p className="text-xs text-neutral-400">请尝试英文通用名，如 metformin、ibuprofen、aspirin、amoxicillin。</p>
        </div>
      )}

      <div className="mt-8 p-5 rounded-2xl bg-neutral-900 text-white">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-warning mt-0.5 flex-shrink-0" />
          <p className="text-sm text-neutral-300 leading-relaxed">
            本页数据实时来自美国 FDA OpenFDA 公开数据，为英文原文，仅供医药信息参考，不构成用药建议。
            用药请务必遵医嘱，并结合中国药品说明书与当地法规。
          </p>
        </div>
      </div>
    </div>
  );
}
