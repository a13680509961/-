import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, AlertTriangle, Stethoscope, Building2, UserRound, Wifi,
  CheckCircle2, XCircle, MapPin, ClipboardList, ShieldAlert, CalendarCheck,
  Info, ArrowRight, Activity, Clock, Smartphone, CircleDollarSign,
} from 'lucide-react';
import { loadById } from '@/utils/storage';
import type { DiagnosisResult } from '@/utils/diagnose';
import { buildTriage, triageLevelMeta, mapSearchUrl, type InternetFit, type InternetOption } from '@/utils/triage';

const fitMeta: Record<InternetFit, { label: string; badge: string; icon: typeof CheckCircle2; iconCls: string }> = {
  suitable: { label: '适合线上', badge: 'bg-primary text-white', icon: CheckCircle2, iconCls: 'text-primary' },
  limited: { label: '线上受限', badge: 'bg-caution text-white', icon: Info, iconCls: 'text-caution' },
  unsuitable: { label: '不适合线上', badge: 'bg-warning text-white', icon: XCircle, iconCls: 'text-warning' },
};

const optionMeta: Record<InternetOption['fit'], { label: string; className: string }> = {
  recommended: { label: '推荐', className: 'bg-primary/10 text-primary' },
  optional: { label: '可选', className: 'bg-neutral-100 text-neutral-500' },
  'not-suitable': { label: '不适用', className: 'bg-neutral-100 text-neutral-400' },
};

export default function Triage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    if (!id) return;
    const found = loadById(id);
    if (!found) { navigate('/', { replace: true }); return; }
    setResult(found);
  }, [id, navigate]);

  const plan = useMemo(() => (result ? buildTriage(result) : null), [result]);

  if (!result || !plan) {
    return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><p className="text-neutral-500">加载中…</p></div>;
  }

  const meta = triageLevelMeta[plan.level];
  const fit = fitMeta[plan.internet.fit];
  const FitIcon = fit.icon;
  const topDisease = result.diseases[0];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <Link to={`/result/${result.id}`} className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" />返回诊断结果
      </Link>

      {/* 分诊结论 */}
      <div className={`rounded-3xl border-2 p-6 sm:p-8 mb-6 animate-fadeInUp ${meta.box}`}>
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className={`w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-sm flex-shrink-0 ${meta.icon}`}>
            {plan.level === 'emergency' ? <AlertTriangle className="w-7 h-7" /> : plan.level === 'observe' ? <Activity className="w-7 h-7" /> : <Stethoscope className="w-7 h-7" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${meta.badge}`}>{meta.label}</span>
              <span className="text-sm font-medium text-neutral-700">建议 {meta.timeframe}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 mb-2">预诊分诊 · 就诊指引</h1>
            <p className="text-neutral-700 leading-relaxed text-sm">{plan.summary}</p>
            <div className="flex flex-wrap gap-2 mt-3 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-white/70 text-neutral-700 border border-white">就诊方式：{plan.visitMode}</span>
              <span className="px-2.5 py-1 rounded-full bg-white/70 text-neutral-700 border border-white">推荐科室：{plan.department.primary}</span>
              {topDisease && <span className="px-2.5 py-1 rounded-full bg-white/70 text-neutral-700 border border-white">最可能方向：{topDisease.disease.name}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* 分诊依据 */}
      <div className="card p-5 mb-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-3">
          <ClipboardList className="w-4 h-4 text-primary" />分诊依据
        </div>
        <ul className="space-y-2">
          {plan.reasons.map((r, i) => (
            <li key={i} className="text-sm text-neutral-600 leading-relaxed flex gap-2">
              <span className="text-primary font-semibold flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>{r}
            </li>
          ))}
        </ul>
      </div>

      {/* 推荐科室 */}
      <div className="card p-6 mb-4 border-l-4 border-primary">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Stethoscope className="w-4 h-4" /></div>
          <h2 className="font-semibold text-neutral-900">一、推荐科室</h2>
        </div>
        <div className="ml-0 sm:ml-10">
          <div className="flex flex-wrap items-baseline gap-2 mb-2">
            <span className="font-display text-2xl font-bold text-primary">{plan.department.primary}</span>
            <span className="text-xs text-neutral-400">挂号选择：{plan.department.registration}</span>
          </div>
          <p className="text-sm text-neutral-600 leading-relaxed mb-3">{plan.department.reason}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="text-xs text-neutral-400 self-center">备选科室</span>
            {plan.department.alternatives.map((d) => (
              <span key={d} className="px-2.5 py-1 rounded-full bg-neutral-100 text-xs text-neutral-600">{d}</span>
            ))}
          </div>
          <div className="p-3 rounded-xl bg-caution/soft text-xs text-neutral-700 leading-relaxed mb-3">
            <strong className="text-caution">注意：</strong>{plan.department.note}
          </div>
          <a
            href={mapSearchUrl(plan.mapQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <MapPin className="w-4 h-4" />在百度地图查找附近「{plan.department.primary}」医院<ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 医院选择 */}
      <div className="card p-6 mb-4 border-l-4 border-accent">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center"><Building2 className="w-4 h-4" /></div>
          <h2 className="font-semibold text-neutral-900">二、医院怎么选</h2>
        </div>
        <div className="ml-0 sm:ml-10">
          <p className="font-medium text-neutral-900 mb-2">{plan.hospital.tier}</p>
          <p className="text-sm text-neutral-600 leading-relaxed mb-3">{plan.hospital.detail}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {plan.hospital.examples.map((e) => (
              <span key={e} className="px-2.5 py-1 rounded-full bg-accent/10 text-xs text-accent">{e}</span>
            ))}
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed">{plan.hospital.note}</p>
        </div>
      </div>

      {/* 医生选择 */}
      <div className="card p-6 mb-4 border-l-4 border-info">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-info/soft text-info flex items-center justify-center"><UserRound className="w-4 h-4" /></div>
          <h2 className="font-semibold text-neutral-900">三、挂什么号、找什么医生</h2>
        </div>
        <div className="ml-0 sm:ml-10">
          <p className="font-medium text-neutral-900 mb-2">{plan.doctor.type}</p>
          <p className="text-sm text-neutral-600 leading-relaxed mb-3">{plan.doctor.detail}</p>
          <ul className="space-y-1.5">
            {plan.doctor.tips.map((t, i) => (
              <li key={i} className="text-xs text-neutral-600 flex gap-2"><span className="text-info">•</span>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 互联网医院 */}
      <div className="card p-6 mb-4 border-l-4 border-primary">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Wifi className="w-4 h-4" /></div>
          <h2 className="font-semibold text-neutral-900">四、互联网医院是否适合</h2>
          <span className={`ml-auto text-xs font-semibold px-2.5 py-1 rounded-full ${fit.badge}`}>{fit.label}</span>
        </div>
        <div className="ml-0 sm:ml-10">
          <p className="font-medium text-neutral-900 mb-2 flex items-center gap-1.5">
            <FitIcon className={`w-4 h-4 ${fit.iconCls}`} />{plan.internet.title}
          </p>
          <p className="text-sm text-neutral-600 leading-relaxed mb-4">{plan.internet.summary}</p>

          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/5">
              <div className="text-xs font-semibold text-primary mb-2 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {plan.internet.fit === 'unsuitable' ? '线上仅能处理这些（不适用于本次）' : '适合线上处理'}
              </div>
              <ul className="space-y-1">
                {plan.internet.suitedFor.map((s) => <li key={s} className="text-xs text-neutral-600 leading-relaxed">· {s}</li>)}
              </ul>
            </div>
            <div className="p-3 rounded-xl bg-warning/5">
              <div className="text-xs font-semibold text-warning mb-2 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" />必须线下处理</div>
              <ul className="space-y-1">
                {plan.internet.notSuitedFor.map((s) => <li key={s} className="text-xs text-neutral-600 leading-relaxed">· {s}</li>)}
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            {plan.internet.options.map((o) => {
              const om = optionMeta[o.fit];
              return (
                <div key={o.name} className={`p-3 rounded-xl border ${o.fit === 'not-suitable' ? 'border-neutral-200 bg-neutral-50' : 'border-primary/20 bg-white'}`}>
                  <div className="flex items-start gap-2">
                    <Smartphone className={`w-4 h-4 mt-0.5 flex-shrink-0 ${o.fit === 'not-suitable' ? 'text-neutral-300' : 'text-primary'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-sm font-medium ${o.fit === 'not-suitable' ? 'text-neutral-400' : 'text-neutral-900'}`}>{o.name}</span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${om.className}`}>{om.label}</span>
                      </div>
                      <p className="text-xs text-neutral-500 leading-relaxed">{o.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed mt-3 flex items-center gap-1">
            <CircleDollarSign className="w-3.5 h-3.5" />互联网医院多为自费或按当地医保政策结算，具体以平台提示与医院公示为准；急危重症请直接线下就医。
          </p>
        </div>
      </div>

      {/* 就诊准备 */}
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center"><ClipboardList className="w-4 h-4" /></div>
          <h2 className="font-semibold text-neutral-900">五、就诊前准备清单</h2>
        </div>
        <ul className="space-y-2 ml-0 sm:ml-10">
          {plan.preparation.map((item, i) => (
            <li key={i} className="text-sm text-neutral-700 leading-relaxed flex gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />{item}
            </li>
          ))}
        </ul>
      </div>

      {/* 红旗症状 */}
      <div className="card p-6 mb-6 border-warning/30 bg-warning/5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-warning/10 text-warning flex items-center justify-center"><ShieldAlert className="w-4 h-4" /></div>
          <h2 className="font-semibold text-neutral-900">六、出现这些情况立即急诊</h2>
          <span className="ml-auto text-xs text-warning font-medium flex items-center gap-1"><Clock className="w-3.5 h-3.5" />不要等待</span>
        </div>
        <ul className="space-y-2 ml-0 sm:ml-10">
          {plan.redFlags.map((flag, i) => (
            <li key={i} className="text-sm text-neutral-700 leading-relaxed flex gap-2">
              <AlertTriangle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />{flag}
            </li>
          ))}
        </ul>
      </div>

      {/* 到院后衔接 */}
      <div className="card p-6 mb-6 border-l-4 border-primary">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0"><CalendarCheck className="w-5 h-5" /></div>
          <div className="flex-1">
            <h3 className="font-semibold text-neutral-900 mb-1">就诊后记得记录并回访</h3>
            <p className="text-sm text-neutral-500 leading-relaxed">
              把医院、诊断和医嘱记下来，系统会按 3/7/14/30 天自动生成回访计划，跟踪症状与用药反应。
            </p>
          </div>
          <Link to={`/follow-up/new?resultId=${result.id}`} className="btn-primary whitespace-nowrap">记录就医 · 开始回访</Link>
        </div>
      </div>

      {/* 免责声明 */}
      <div className="p-5 rounded-2xl bg-neutral-900 text-white mb-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">分诊结果仅供参考，不构成诊断</p>
            <p className="text-sm text-neutral-300">
              分诊等级由症状程度、病程与 AI 可能性按固定规则推算，未接入医院号源与排班数据，不能替代医生面诊与急诊评估。任何危急情况请立即拨打 120 或前往最近医院急诊科。
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to={`/result/${result.id}`} className="btn-secondary flex-1 justify-center">返回诊断结果</Link>
        <Link to="/consult" className="btn-ghost flex-1 justify-center">再次问诊<ArrowRight className="w-4 h-4" /></Link>
      </div>
    </div>
  );
}