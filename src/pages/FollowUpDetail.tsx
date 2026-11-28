import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, AlertTriangle, CalendarCheck, CalendarClock, CheckCircle2,
  Stethoscope, Hospital, UserRound, Pill, ClipboardList, Plus, Trash2,
  Activity, Info, CalendarPlus, Thermometer, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  loadVisit, deleteVisit, submitCheckin, addFollowUpEntry, deleteFollowUpEntry,
  dueState, relativeDue, formatDay, formatDateTime, visitProgress, nextPendingEntry,
  conditionOptions, conditionMeta, adherenceOptions, adherenceLabels, sideEffectOptions,
  severityLabel, toDateInput, fromDateInput, addDaysToDate,
  type VisitRecord, type FollowUpEntry, type CheckinInput, type FollowUpAdvice,
  type AdviceLevel, type ConditionChange, type Adherence,
} from '@/utils/followUp';

const adviceTone: Record<AdviceLevel, { Icon: LucideIcon; box: string; badge: string; icon: string }> = {
  continue: { Icon: CheckCircle2, box: 'bg-primary/5 border-primary/30', badge: 'bg-primary text-white', icon: 'text-primary' },
  revisit: { Icon: CalendarClock, box: 'bg-caution/soft border-caution/40', badge: 'bg-caution text-white', icon: 'text-caution' },
  urgent: { Icon: AlertTriangle, box: 'bg-warning/5 border-warning/40', badge: 'bg-warning text-white', icon: 'text-warning' },
};

const adviceLevelLabel: Record<AdviceLevel, string> = {
  continue: '继续观察',
  revisit: '建议复诊',
  urgent: '尽快就医',
};

function AdviceBox({ advice }: { advice: FollowUpAdvice }) {
  const tone = adviceTone[advice.level];
  return (
    <div className={`rounded-xl border p-4 ${tone.box}`}>
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${tone.badge}`}>{adviceLevelLabel[advice.level]}</span>
        <span className="text-sm font-semibold text-neutral-900">{advice.title}</span>
      </div>
      <p className="text-xs text-neutral-600 leading-relaxed mb-3">{advice.summary}</p>
      <ul className="space-y-1.5">
        {advice.items.map((item, i) => (
          <li key={i} className="text-xs text-neutral-700 leading-relaxed flex gap-2">
            <tone.Icon className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${tone.icon}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CheckinForm({
  entry, onCancel, onSubmit,
}: {
  entry: FollowUpEntry;
  onCancel: () => void;
  onSubmit: (input: CheckinInput) => void;
}) {
  const [condition, setCondition] = useState<ConditionChange | ''>('');
  const [severity, setSeverity] = useState(5);
  const [adherence, setAdherence] = useState<Adherence>('full');
  const [sideEffects, setSideEffects] = useState<string[]>([]);
  const [temperature, setTemperature] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const toggleEffect = (id: string) => {
    setSideEffects((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!condition) { setError('请选择与上次相比的症状变化'); return; }
    const tempNum = temperature.trim() === '' ? null : Number(temperature);
    if (tempNum !== null && (Number.isNaN(tempNum) || tempNum < 30 || tempNum > 45)) {
      setError('体温请填写 30–45 之间的数值，或留空');
      return;
    }
    onSubmit({ condition, severity, adherence, sideEffects, temperature: tempNum, note: note.trim() });
  };

  return (
    <form onSubmit={submit} className="mt-4 pt-4 border-t border-neutral-200/80 space-y-4">
      <div>
        <div className="text-sm font-medium text-neutral-900 mb-2">与上次相比，症状变化如何？<span className="text-warning">*</span></div>
        <div className="grid grid-cols-3 gap-2">
          {conditionOptions.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCondition(c.value)}
              className={`p-3 rounded-xl border text-left transition-all ${condition === c.value ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-neutral-200 hover:border-primary/60'}`}
            >
              <div className="text-sm font-semibold text-neutral-900 mb-0.5">{c.label}</div>
              <div className="text-[11px] text-neutral-500 leading-snug">{c.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-medium text-neutral-900">当前症状程度</span>
          <span className="text-sm font-semibold text-primary">{severity}/10 · {severityLabel(severity)}</span>
        </div>
        <input
          type="range" min={0} max={10} step={1} value={severity}
          onChange={(e) => setSeverity(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-[11px] text-neutral-400 mt-1"><span>0 无不适</span><span>10 难以忍受</span></div>
      </div>

      <div>
        <div className="text-sm font-medium text-neutral-900 mb-2">用药情况</div>
        <div className="grid sm:grid-cols-2 gap-2">
          {adherenceOptions.map((a) => (
            <button
              key={a.value}
              type="button"
              onClick={() => setAdherence(a.value)}
              className={`px-3 py-2 rounded-xl border text-left transition-all ${adherence === a.value ? 'border-primary bg-primary/5 text-primary' : 'border-neutral-200 text-neutral-600 hover:border-primary/60'}`}
            >
              <span className="text-sm font-medium">{a.label}</span>
              <span className="block text-[11px] text-neutral-400">{a.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-sm font-medium text-neutral-900 mb-2">是否出现药物相关不适<span className="text-xs text-neutral-400 font-normal ml-2">不选表示无</span></div>
        <div className="flex flex-wrap gap-2">
          {sideEffectOptions.map((s) => {
            const active = sideEffects.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleEffect(s.id)}
                className={`tag ${active ? 'bg-warning/10 border-warning text-warning' : 'tag-default'}`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-neutral-900 mb-1.5 flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-caution" />体温（℃）
          </label>
          <input
            type="number" step="0.1" placeholder="如 36.8，未测可留空"
            className="input-base" value={temperature} onChange={(e) => setTemperature(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-900 mb-1.5 block">本次回访时间</label>
          <div className="px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-500">
            {formatDay(entry.dueAt)} · {entry.label}
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-neutral-900 mb-1.5 block">补充说明</label>
        <textarea
          className="input-base min-h-[72px]"
          placeholder="如：夜间咳嗽明显，服药后胃部不适；已预约周五复查"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {error && <div className="text-xs text-warning">{error}</div>}

      <div className="flex gap-2">
        <button type="submit" className="btn-primary flex-1 justify-center">提交本次回访</button>
        <button type="button" onClick={onCancel} className="btn-secondary justify-center">取消</button>
      </div>
    </form>
  );
}

export default function FollowUpDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [visit, setVisit] = useState<VisitRecord | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newDue, setNewDue] = useState(toDateInput(addDaysToDate(Date.now(), 7)));
  const [newLabel, setNewLabel] = useState('');
  const [addError, setAddError] = useState('');

  useEffect(() => {
    if (!id) return;
    const found = loadVisit(id);
    if (!found) { navigate('/follow-up', { replace: true }); return; }
    setVisit(found);
  }, [id, navigate]);

  if (!visit) {
    return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><p className="text-neutral-500">加载中…</p></div>;
  }

  const progress = visitProgress(visit);
  const next = nextPendingEntry(visit);
  const nextState = next ? dueState(next) : 'done';

  const handleCheckin = (entryId: string, input: CheckinInput) => {
    const updated = submitCheckin(visit.id, entryId, input);
    if (updated) {
      setVisit(updated);
      setActiveEntryId(null);
    }
  };

  const handleDeleteEntry = (entryId: string) => {
    if (!confirm('确认删除这个回访节点吗？')) return;
    const updated = deleteFollowUpEntry(visit.id, entryId);
    if (updated) setVisit(updated);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const due = fromDateInput(newDue);
    if (!due || Number.isNaN(due)) { setAddError('请选择有效的回访日期'); return; }
    const updated = addFollowUpEntry(visit.id, due, newLabel);
    if (updated) {
      setVisit(updated);
      setShowAdd(false);
      setNewLabel('');
      setNewDue(toDateInput(addDaysToDate(Date.now(), 7)));
      setAddError('');
    }
  };

  const handleDeleteVisit = () => {
    if (!confirm('确认删除这条就医记录及全部回访记录吗？此操作不可恢复。')) return;
    deleteVisit(visit.id);
    navigate('/follow-up', { replace: true });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <Link to="/follow-up" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" />返回回访列表
      </Link>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-accent-dark text-white p-6 sm:p-8 mb-8 animate-fadeInUp">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-start gap-5">
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <Stethoscope className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold">{visit.diseaseName}</h1>
              {visit.resultId && (
                <Link to={`/result/${visit.resultId}`} className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
                  关联问诊记录
                </Link>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
              <span className="flex items-center gap-1"><Hospital className="w-3.5 h-3.5" />{visit.hospital || '未填写医院'}</span>
              <span className="flex items-center gap-1"><UserRound className="w-3.5 h-3.5" />{visit.department || '未填写科室'}{visit.doctor ? ` · ${visit.doctor}` : ''}</span>
              <span className="flex items-center gap-1"><CalendarCheck className="w-3.5 h-3.5" />就诊 {formatDay(visit.visitDate)}</span>
            </div>
          </div>
          <div className="text-left sm:text-right flex-shrink-0">
            <div className="font-display text-3xl font-bold">{progress.done}<span className="text-lg text-white/70">/{progress.total}</span></div>
            <div className="text-xs text-white/70">回访已完成</div>
            <div className="w-24 h-1.5 rounded-full bg-white/20 overflow-hidden mt-2">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="card p-5 mb-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-4">
          <ClipboardList className="w-4 h-4 text-primary" />就医信息
        </div>
        <div className="space-y-4 text-sm">
          <div>
            <div className="text-xs text-neutral-400 mb-1">诊断说明</div>
            <p className="text-neutral-700 leading-relaxed whitespace-pre-wrap">{visit.diagnosis || '未记录'}</p>
          </div>
          <div>
            <div className="text-xs text-neutral-400 mb-1">医生交代的注意事项</div>
            <p className="text-neutral-700 leading-relaxed whitespace-pre-wrap">{visit.doctorAdvice || '未记录'}</p>
          </div>
          <div>
            <div className="text-xs text-neutral-400 mb-1 flex items-center gap-1"><Pill className="w-3 h-3" />用药方案</div>
            <p className="text-neutral-700 leading-relaxed whitespace-pre-wrap">{visit.medications || '未记录'}</p>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold text-neutral-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />回访进度
          </h2>
          <button onClick={() => setShowAdd((v) => !v)} className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-1.5 transition-all">
            <CalendarPlus className="w-4 h-4" />追加回访
          </button>
        </div>

        {next && (
          <div className={`rounded-2xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3 border ${
            nextState === 'overdue' ? 'bg-warning/10 border-warning/40' : nextState === 'today' ? 'bg-caution/soft border-caution/40' : 'bg-primary/5 border-primary/20'
          }`}>
            {nextState === 'overdue' ? <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" /> : <CalendarClock className="w-5 h-5 text-primary flex-shrink-0" />}
            <div className="flex-1 text-sm">
              <p className="font-semibold text-neutral-900">
                {nextState === 'overdue' ? '本次回访已逾期' : nextState === 'today' ? '今天需要回访' : '下次回访'}
                <span className={`ml-2 text-xs font-medium ${nextState === 'overdue' ? 'text-warning' : 'text-primary'}`}>{relativeDue(next.dueAt)}</span>
              </p>
              <p className="text-neutral-600">{formatDay(next.dueAt)} · {next.label}，登记当前症状与用药情况即可</p>
            </div>
            <button onClick={() => setActiveEntryId(next.id)} className="btn-primary !py-2 !px-5 text-sm whitespace-nowrap">立即登记回访</button>
          </div>
        )}

        {showAdd && (
          <form onSubmit={handleAdd} className="card p-4 mb-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-900">追加一次回访</span>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 rounded text-neutral-400 hover:text-neutral-700"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">回访日期</label>
                <input type="date" className="input-base" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">节点名称（可不填）</label>
                <input className="input-base" placeholder="如：复查血常规" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
              </div>
            </div>
            {addError && <div className="text-xs text-warning">{addError}</div>}
            <button type="submit" className="btn-secondary w-full justify-center">添加到回访计划</button>
          </form>
        )}

        <div>
          {visit.entries.map((entry, idx) => {
            const state = dueState(entry);
            const isActive = activeEntryId === entry.id;
            return (
              <div key={entry.id} className="flex gap-3">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    state === 'done' ? 'bg-primary/10 text-primary' : state === 'overdue' ? 'bg-warning/10 text-warning' : state === 'today' ? 'bg-caution/soft text-caution' : 'bg-neutral-100 text-neutral-400'
                  }`}>
                    {state === 'done' ? <CheckCircle2 className="w-4 h-4" /> : state === 'overdue' ? <AlertTriangle className="w-4 h-4" /> : <CalendarClock className="w-4 h-4" />}
                  </div>
                  {idx < visit.entries.length - 1 && <div className="w-px flex-1 bg-neutral-200 my-1" />}
                </div>

                <div className="flex-1 min-w-0 pb-4">
                  <div className={`card p-4 ${state === 'overdue' && !isActive ? 'border-warning/40' : ''} ${isActive ? 'ring-1 ring-primary/30' : ''}`}>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-neutral-900">{entry.label}</span>
                          {state === 'done' && entry.checkin && (
                            <span className={`text-[11px] px-2 py-0.5 rounded font-medium ${conditionMeta[entry.checkin.condition].className}`}>
                              {conditionMeta[entry.checkin.condition].label}
                            </span>
                          )}
                          {state === 'overdue' && <span className="text-[11px] px-2 py-0.5 rounded bg-warning text-white font-medium">逾期</span>}
                          {state === 'today' && <span className="text-[11px] px-2 py-0.5 rounded bg-caution text-white font-medium">今日</span>}
                        </div>
                        <div className="text-xs text-neutral-400 mt-1">
                          计划 {formatDay(entry.dueAt)}
                          {entry.doneAt ? ` · 完成于 ${formatDateTime(entry.doneAt)}` : ` · ${relativeDue(entry.dueAt)}`}
                        </div>
                      </div>
                      {entry.status === 'pending' && !isActive && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => setActiveEntryId(entry.id)} className="text-xs font-medium text-primary bg-primary/10 hover:bg-primary/15 px-3 py-1.5 rounded-full">登记回访</button>
                          <button onClick={() => handleDeleteEntry(entry.id)} className="p-1.5 rounded-lg text-neutral-300 hover:text-warning hover:bg-warning/10" aria-label="删除回访节点"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </div>

                    {entry.checkin && (
                      <div className="mt-3 space-y-3">
                        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          <div><span className="text-neutral-400">症状程度：</span><span className="text-neutral-700 font-medium">{entry.checkin.severity}/10（{severityLabel(entry.checkin.severity)}）</span></div>
                          <div><span className="text-neutral-400">用药情况：</span><span className="text-neutral-700">{adherenceLabels[entry.checkin.adherence]}</span></div>
                          <div><span className="text-neutral-400">体温：</span><span className="text-neutral-700">{entry.checkin.temperature !== null ? `${entry.checkin.temperature} ℃` : '未测量'}</span></div>
                          <div>
                            <span className="text-neutral-400">不良反应：</span>
                            <span className="text-neutral-700">
                              {entry.checkin.sideEffects.length > 0
                                ? entry.checkin.sideEffects.map((sid) => sideEffectOptions.find((o) => o.id === sid)?.name || sid).join('、')
                                : '无'}
                            </span>
                          </div>
                          {entry.checkin.note && <div className="sm:col-span-2"><span className="text-neutral-400">补充说明：</span><span className="text-neutral-700">{entry.checkin.note}</span></div>}
                        </div>
                        <AdviceBox advice={entry.checkin.advice} />
                      </div>
                    )}

                    {isActive && (
                      <CheckinForm
                        entry={entry}
                        onCancel={() => setActiveEntryId(null)}
                        onSubmit={(input) => handleCheckin(entry.id, input)}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-neutral-900 text-white mb-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">回访建议不能替代医生面诊</p>
            <p className="text-sm text-neutral-300">
              建议由固定规则根据您登记的信息生成，仅供参考。若症状突然加重、出现呼吸困难、意识改变、持续胸痛或高热不退，请立即拨打 120 或前往急诊。
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/follow-up/new" className="btn-primary flex-1 justify-center"><Plus className="w-4 h-4" />记录新的就医</Link>
        <Link to="/consult" className="btn-secondary flex-1 justify-center">再次智能问诊</Link>
        <button onClick={handleDeleteVisit} className="btn-ghost text-warning hover:bg-warning/10"><Trash2 className="w-4 h-4" />删除记录</button>
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs text-neutral-400 justify-center">
        <Info className="w-3.5 h-3.5" />记录保存在本机浏览器，不会上传
      </div>
    </div>
  );
}