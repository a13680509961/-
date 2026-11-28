import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, CalendarCheck, CalendarPlus, ClipboardList, Hospital,
  Info, Pill, Stethoscope, UserRound, Sparkles,
} from 'lucide-react';
import {
  createVisit, departments, departmentFromCategory, planPresets, parsePlanDays,
  fromDateInput, addDaysToDate, formatDay, toDateInput, type VisitInput,
} from '@/utils/followUp';
import { loadById } from '@/utils/storage';

export default function FollowUpNew() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const resultId = params.get('resultId') || '';
  const result = useMemo(() => (resultId ? loadById(resultId) : null), [resultId]);
  const topDisease = result?.diseases[0];

  const [form, setForm] = useState({
    diseaseName: topDisease?.disease.name || '',
    hospital: '',
    department: topDisease ? departmentFromCategory(topDisease.disease.category) : '',
    doctor: '',
    visitDate: toDateInput(Date.now()),
    diagnosis: '',
    doctorAdvice: '',
    medications: '',
  });
  const [presetId, setPresetId] = useState('standard');
  const [customDays, setCustomDays] = useState('3,7,14,30');
  const [error, setError] = useState('');

  const days = useMemo(
    () => (presetId === 'custom' ? parsePlanDays(customDays) : planPresets.find((p) => p.id === presetId)?.days || []),
    [presetId, customDays]
  );

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.diseaseName.trim()) { setError('请填写诊断或疾病名称'); return; }
    const visitTs = fromDateInput(form.visitDate);
    if (!visitTs || Number.isNaN(visitTs)) { setError('请选择有效的就诊日期'); return; }
    if (days.length === 0) { setError('请至少选择一个回访时间点'); return; }

    const input: VisitInput = {
      resultId: resultId || undefined,
      diseaseName: form.diseaseName.trim(),
      hospital: form.hospital.trim(),
      department: form.department.trim(),
      doctor: form.doctor.trim(),
      visitDate: visitTs,
      diagnosis: form.diagnosis.trim(),
      doctorAdvice: form.doctorAdvice.trim(),
      medications: form.medications.trim(),
      intervalDays: days,
    };
    const visit = createVisit(input);
    navigate(`/follow-up/${visit.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <Link to="/follow-up" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" />返回回访列表
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <CalendarPlus className="w-5 h-5" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900">记录一次就医</h1>
      </div>
      <p className="text-neutral-500 mb-8">填写真实就诊信息，系统会自动生成回访计划，到期提醒您跟踪恢复情况</p>

      <form onSubmit={submit} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-neutral-900 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-primary" />就诊信息
            </h2>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">诊断 / 疾病名称 <span className="text-warning">*</span></label>
              <input
                className="input-base"
                placeholder="如：急性咽炎、高血压、过敏性鼻炎"
                value={form.diseaseName}
                onChange={(e) => set('diseaseName', e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">就诊医院</label>
                <input className="input-base" placeholder="如：市第一人民医院" value={form.hospital} onChange={(e) => set('hospital', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">科室</label>
                <select className="input-base" value={form.department} onChange={(e) => set('department', e.target.value)}>
                  <option value="">请选择科室</option>
                  {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">接诊医生</label>
                <input className="input-base" placeholder="如：张医生（可不填）" value={form.doctor} onChange={(e) => set('doctor', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">就诊日期 <span className="text-warning">*</span></label>
                <input type="date" className="input-base" value={form.visitDate} onChange={(e) => set('visitDate', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-neutral-900 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-accent" />医嘱记录
            </h2>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">医生的诊断说明</label>
              <textarea className="input-base min-h-[80px]" placeholder="医生的诊断结论、检查结果要点" value={form.diagnosis} onChange={(e) => set('diagnosis', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">医生交代的注意事项</label>
              <textarea className="input-base min-h-[80px]" placeholder="如：清淡饮食、多饮水、3 天后复查血常规" value={form.doctorAdvice} onChange={(e) => set('doctorAdvice', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5 flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-caution" />用药方案
              </label>
              <textarea className="input-base min-h-[80px]" placeholder="药名、剂量、频次、疗程，如：阿莫西林 0.5g 每日三次 共 5 天" value={form.medications} onChange={(e) => set('medications', e.target.value)} />
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-neutral-900 flex items-center gap-2 mb-1">
              <CalendarCheck className="w-4 h-4 text-primary" />回访计划
            </h2>
            <p className="text-xs text-neutral-500 mb-4">选择回访节奏，系统按就诊日期自动计算每次回访时间</p>

            <div className="grid sm:grid-cols-2 gap-3">
              {planPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${presetId === p.id ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-neutral-200 hover:border-primary/60'}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-neutral-900">{p.label}</span>
                    {presetId === p.id && <span className="text-[10px] font-bold text-white bg-primary px-1.5 py-0.5 rounded">已选</span>}
                  </div>
                  <p className="text-xs text-neutral-500 leading-relaxed">{p.desc}</p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPresetId('custom')}
                className={`text-left p-4 rounded-xl border transition-all ${presetId === 'custom' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-neutral-200 hover:border-primary/60'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-neutral-900">自定义</span>
                  {presetId === 'custom' && <span className="text-[10px] font-bold text-white bg-primary px-1.5 py-0.5 rounded">已选</span>}
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed">按需填写回访天数，用逗号分隔</p>
              </button>
            </div>

            {presetId === 'custom' && (
              <input
                className="input-base mt-3"
                placeholder="如：2,5,10,21"
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
              />
            )}

            {days.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {days.map((d) => (
                  <span key={d} className="px-2.5 py-1 rounded-full bg-neutral-100 text-xs text-neutral-600">
                    第 {d} 天 · {formatDay(addDaysToDate(fromDateInput(form.visitDate) || Date.now(), d))}
                  </span>
                ))}
              </div>
            )}
          </div>

          {error && <div className="p-3 rounded-xl bg-warning/10 text-warning text-sm">{error}</div>}

          <div className="flex flex-col sm:flex-row gap-3">
            <button type="submit" className="btn-primary flex-1 justify-center">创建回访计划</button>
            <Link to="/follow-up" className="btn-secondary justify-center">取消</Link>
          </div>
        </div>

        <aside className="space-y-4">
          {result && (
            <div className="card p-5 border-primary/20 bg-primary/5">
              <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />来自问诊记录
              </div>
              <p className="text-sm text-neutral-700 mb-1">{topDisease ? topDisease.disease.name : '未匹配到常见病症'}</p>
              {topDisease && <p className="text-xs text-neutral-500 mb-3">{topDisease.probability}% 可能性 · {topDisease.disease.category}</p>}
              <Link to={`/result/${result.id}`} className="text-xs text-primary font-medium hover:underline">查看问诊结果与医生处理意见 →</Link>
            </div>
          )}

          <div className="card p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-3">
              <Info className="w-4 h-4 text-info" />为什么要回访
            </div>
            <ul className="space-y-2 text-xs text-neutral-600 leading-relaxed">
              <li className="flex gap-2"><span className="text-primary font-bold">1</span>就诊后病情会变化，按节点记录能及早发现恶化信号</li>
              <li className="flex gap-2"><span className="text-primary font-bold">2</span>记录用药依从性与不良反应，帮助医生判断是否调整方案</li>
              <li className="flex gap-2"><span className="text-primary font-bold">3</span>回访结果会给出继续观察、复诊或尽快就医的建议</li>
            </ul>
          </div>

          <div className="card p-5 bg-neutral-50">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-2">
              <Hospital className="w-4 h-4 text-neutral-500" />填写建议
            </div>
            <p className="text-xs text-neutral-500 leading-relaxed">
              按病历或处方如实填写，不确定的项目可以留空。回访提醒仅在本机生效，请保持浏览器数据不被清理。
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-400 px-1">
            <UserRound className="w-3.5 h-3.5" />记录仅保存在本机，不会上传
          </div>
        </aside>
      </form>
    </div>
  );
}