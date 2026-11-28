import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  ArrowLeft, Loader2, AlertTriangle, Pill, FileText, FlaskConical, Syringe, ShieldAlert,
  Ban, Siren, GitCompareArrows, Package, CalendarClock, Building2, ExternalLink, Stethoscope,
} from 'lucide-react';
import {
  DRUG_DISCLAIMER, DrugIndexEntry, DrugRecord, RISK_STYLES, loadDrug, loadDrugIndex,
} from '@/utils/drugs';

export default function DrugDetail() {
  const { id } = useParams<{ id: string }>();
  const [entry, setEntry] = useState<DrugIndexEntry | null>(null);
  const [record, setRecord] = useState<DrugRecord | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'missing' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setState('loading');
    loadDrugIndex()
      .then(async (idx) => {
        const found = idx.find((d) => d.i === id) ?? null;
        if (!alive) return;
        setEntry(found);
        if (!found) {
          setState('missing');
          return;
        }
        const rec = await loadDrug(found);
        if (!alive) return;
        if (!rec) {
          setState('missing');
          return;
        }
        setRecord(rec);
        setState('ok');
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : String(err));
        setState('error');
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center gap-2 py-32 text-neutral-400">
        <Loader2 className="w-5 h-5 animate-spin" />正在读取说明书…
      </div>
    );
  }

  if (state === 'missing' || state === 'error') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <Pill className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
        <p className="text-neutral-600 mb-2">{state === 'missing' ? '未找到该药品的说明书' : '说明书加载失败'}</p>
        {error && <p className="text-xs text-neutral-400 mb-4">{error}</p>}
        <Link to="/drugs" className="btn-primary text-sm">返回药品库</Link>
      </div>
    );
  }

  const r = record as DrugRecord;
  const e = entry as DrugIndexEntry;

  const sections = [
    { key: 'indication', title: '适应症', icon: Stethoscope, text: r.indication },
    { key: 'composition', title: '成分', icon: FlaskConical, text: r.composition },
    { key: 'dosage', title: '用法用量', icon: Syringe, text: r.dosage },
    { key: 'adverse', title: '不良反应', icon: ShieldAlert, text: r.adverseReactions },
    { key: 'warnings', title: '注意事项与警示', icon: AlertTriangle, text: r.warnings },
    { key: 'interactions', title: '药物相互作用（说明原文）', icon: GitCompareArrows, text: r.drugInteractions },
  ].filter((s) => s.text && s.text.trim());

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <Link to="/drugs" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" />返回药品库
      </Link>

      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
              r.kind === '中成药'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            {r.kind}
          </span>
          {r.dosageForm !== '其他' && (
            <span className="px-2.5 py-1 rounded-full text-xs bg-neutral-100 text-neutral-600">{r.dosageForm}</span>
          )}
          <span className="text-xs text-neutral-400">
            {r.category}
            {r.subCategory ? ` · ${r.subCategory}` : ''}
            {e.g ? ` · ${e.g}` : ''}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 mb-2">{r.name}</h1>
        <p className="text-sm text-neutral-500">药品说明书 · 原文摘录</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { icon: Package, label: '贮藏', value: r.storage || '—' },
          { icon: CalendarClock, label: '有效期', value: r.validity || '—' },
          { icon: Building2, label: '生产企业', value: r.manufacturers.length ? `${r.manufacturers.length} 家` : '—' },
          { icon: FileText, label: '批准文号', value: r.approvals.length ? `${r.approvals.length} 条` : '—' },
        ].map((item) => (
          <div key={item.label} className="card p-4">
            <item.icon className="w-4 h-4 text-primary mb-2" />
            <p className="text-sm font-medium text-neutral-800 break-words leading-snug">{item.value}</p>
            <p className="text-xs text-neutral-400 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        {sections.map((s) => (
          <section key={s.key} className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-neutral-900 mb-3">
              <s.icon className="w-4.5 h-4.5 text-primary" />
              {s.title}
            </h2>
            <p className="text-[15px] leading-7 text-neutral-700 whitespace-pre-wrap">{s.text}</p>
          </section>
        ))}

        <section className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-neutral-900 mb-3">
            <Ban className="w-4.5 h-4.5 text-primary" />
            禁忌
          </h2>
          {r.contraindications.length ? (
            <ul className="space-y-2">
              {r.contraindications.map((c, i) => (
                <li key={i} className="flex gap-2 text-[15px] leading-7 text-neutral-700">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                  <span className="whitespace-pre-wrap">{c}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-400">该品种说明书未单列禁忌项，请参考上方注意事项。</p>
          )}
        </section>

        {r.interactions.length > 0 && (
          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-neutral-900 mb-1">
              <Siren className="w-4.5 h-4.5 text-primary" />
              合并用药提示
            </h2>
            <p className="text-xs text-neutral-400 mb-4">按说明书原文整理，共 {r.interactions.length} 条，仅提示风险等级，不代表完整相互作用清单。</p>
            <ul className="divide-y divide-neutral-100">
              {r.interactions.map((it, i) => (
                <li key={i} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-neutral-800">{it.with || '相关药物'}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] border ${RISK_STYLES[it.risk] ?? RISK_STYLES['低/无']}`}>
                      风险 {it.risk}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 leading-6 whitespace-pre-wrap">{it.note}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(r.approvals.length > 0 || r.manufacturers.length > 0) && (
          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-neutral-900 mb-3">
              <Building2 className="w-4.5 h-4.5 text-primary" />
              批准文号与生产企业
            </h2>
            <ul className="space-y-2 text-sm text-neutral-600">
              {r.manufacturers.map((m, i) => (
                <li key={`m${i}`} className="flex gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/40 shrink-0" />
                  <span className="break-words">{m}</span>
                </li>
              ))}
              {r.approvals.map((a, i) => (
                <li key={`a${i}`} className="flex gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-neutral-300 shrink-0" />
                  <span className="break-words text-neutral-500">{a}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="mt-8 card p-5 bg-amber-50/50 border-amber-200/60">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-sm text-neutral-600 leading-relaxed">
            <p className="font-medium text-neutral-800 mb-1">阅读提示</p>
            <p>{DRUG_DISCLAIMER}</p>
            {r.source && (
              <a href={r.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline mt-2 text-xs">
                查看资料来源页面<ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/consult" className="btn-primary text-sm">有症状？先做智能问诊</Link>
        <Link to="/drugs" className="btn-secondary text-sm">继续检索其他药品</Link>
      </div>
    </div>
  );
}