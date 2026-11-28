import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck, CalendarClock, AlertTriangle, Plus, ChevronRight,
  Hospital, Stethoscope, CheckCircle2, ClipboardList,
} from 'lucide-react';
import {
  loadVisits, countStats, nextPendingEntry, dueState, relativeDue,
  visitProgress, latestCheckinEntry, formatDay, conditionMeta,
  type VisitRecord,
} from '@/utils/followUp';

type Filter = 'active' | 'done' | 'all';

const stateStyle: Record<'overdue' | 'today' | 'upcoming' | 'done', { icon: string; text: string; box: string }> = {
  overdue: { icon: 'text-warning', text: 'text-warning', box: 'bg-warning/10' },
  today: { icon: 'text-caution', text: 'text-caution', box: 'bg-caution/soft' },
  upcoming: { icon: 'text-primary', text: 'text-primary', box: 'bg-primary/10' },
  done: { icon: 'text-info', text: 'text-info', box: 'bg-info/soft' },
};

export default function FollowUps() {
  const [visits] = useState<VisitRecord[]>(() => loadVisits());
  const [filter, setFilter] = useState<Filter>('active');
  const stats = useMemo(() => countStats(visits), [visits]);

  const visible = useMemo(() => {
    const active = visits
      .filter((v) => nextPendingEntry(v))
      .sort((a, b) => (nextPendingEntry(a)?.dueAt || 0) - (nextPendingEntry(b)?.dueAt || 0));
    const done = visits.filter((v) => !nextPendingEntry(v));
    if (filter === 'active') return active;
    if (filter === 'done') return done;
    return [...active, ...done];
  }, [visits, filter]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'active', label: '进行中', count: visits.filter((v) => nextPendingEntry(v)).length },
    { id: 'done', label: '已完成', count: visits.filter((v) => !nextPendingEntry(v)).length },
    { id: 'all', label: '全部', count: visits.length },
  ];

  const summary = [
    { icon: CalendarClock, label: '待回访', value: stats.pending, color: 'text-primary bg-primary/10' },
    { icon: AlertTriangle, label: '已逾期', value: stats.overdue, color: 'text-warning bg-warning/10' },
    { icon: CalendarCheck, label: '今日待回访', value: stats.today, color: 'text-caution bg-caution/soft' },
    { icon: CheckCircle2, label: '已完成回访', value: stats.done, color: 'text-info bg-info/soft' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900">就医后回访</h1>
          </div>
          <p className="text-neutral-500">就诊后记录诊断与医嘱，按计划回访跟踪症状变化与用药反应</p>
        </div>
        <Link to="/follow-up/new" className="btn-primary whitespace-nowrap">
          <Plus className="w-4 h-4" />记录一次就医
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {summary.map((s) => (
          <div key={s.label} className="card p-4">
            <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center mb-2`}>
              <s.icon className="w-4 h-4" />
            </div>
            <div className="font-display text-2xl font-bold text-neutral-900">{s.value}</div>
            <div className="text-xs text-neutral-500">{s.label}</div>
          </div>
        ))}
      </div>

      {visits.length > 0 && (
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                filter === t.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white border border-neutral-200 text-neutral-600 hover:border-primary hover:text-primary'
              }`}
            >
              {t.label} <span className={filter === t.id ? 'text-white/80' : 'text-neutral-400'}>{t.count}</span>
            </button>
          ))}
        </div>
      )}

      {visits.length === 0 ? (
        <div className="card p-10 sm:p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-8 h-8 text-primary" />
          </div>
          <h2 className="font-display text-xl font-bold text-neutral-900 mb-2">还没有就医记录</h2>
          <p className="text-neutral-500 text-sm mb-6 max-w-md mx-auto">
            就诊后记录医院、诊断与医嘱，系统会自动安排 3/7/14/30 天回访，逐次跟踪恢复情况，并提示是否需要复诊。
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/follow-up/new" className="btn-primary justify-center"><Plus className="w-4 h-4" />记录一次就医</Link>
            <Link to="/consult" className="btn-secondary justify-center">先去智能问诊</Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 mt-8 text-left">
            {[
              { step: '01', title: '记录就医', desc: '医院、科室、诊断、医嘱与用药' },
              { step: '02', title: '按时回访', desc: '到期提醒，登记症状与用药反应' },
              { step: '03', title: '获得建议', desc: '继续观察、复诊还是尽快就医' },
            ].map((s) => (
              <div key={s.step} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70">
                <div className="text-xs font-bold text-primary mb-1">{s.step}</div>
                <div className="text-sm font-semibold text-neutral-900 mb-1">{s.title}</div>
                <div className="text-xs text-neutral-500 leading-relaxed">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      ) : visible.length === 0 ? (
        <div className="card p-10 text-center">
          <ClipboardList className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500 text-sm">
            {filter === 'active' ? '所有回访都已完成，继续保持记录习惯。' : filter === 'done' ? '还没有全部完成回访的就医记录。' : '暂无记录。'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((visit, idx) => {
            const next = nextPendingEntry(visit);
            const state = next ? dueState(next) : 'done';
            const st = stateStyle[state];
            const progress = visitProgress(visit);
            const latest = latestCheckinEntry(visit);
            const meta = latest?.checkin ? conditionMeta[latest.checkin.condition] : null;
            return (
              <Link
                key={visit.id}
                to={`/follow-up/${visit.id}`}
                className={`card p-5 block hover:-translate-y-0.5 animate-fadeInUp ${state === 'overdue' ? 'border-warning/40' : ''}`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl ${st.box} ${st.icon} flex items-center justify-center flex-shrink-0`}>
                    {state === 'overdue' ? <AlertTriangle className="w-5 h-5" /> : state === 'done' ? <CheckCircle2 className="w-5 h-5" /> : <CalendarClock className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <h3 className="font-semibold text-neutral-900">{visit.diseaseName}</h3>
                      {meta && <span className={`text-xs px-2 py-0.5 rounded font-medium ${meta.className}`}>{meta.label}</span>}
                      {state === 'overdue' && <span className="text-xs px-2 py-0.5 rounded bg-warning text-white font-medium">逾期未回访</span>}
                      {state === 'today' && <span className="text-xs px-2 py-0.5 rounded bg-caution text-white font-medium">今日回访</span>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-400 mb-3">
                      <span className="flex items-center gap-1"><Hospital className="w-3 h-3" />{visit.hospital || '未填写医院'}</span>
                      <span className="flex items-center gap-1"><Stethoscope className="w-3 h-3" />{visit.department || '未填写科室'}</span>
                      <span>就诊 {formatDay(visit.visitDate)}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      {next ? (
                        <>
                          <span className="text-neutral-500">下次回访</span>
                          <span className="font-semibold text-neutral-900">{formatDay(next.dueAt)}</span>
                          <span className={`text-xs font-medium ${st.text}`}>{relativeDue(next.dueAt)}</span>
                        </>
                      ) : (
                        <span className="text-info font-medium">全部回访已完成</span>
                      )}
                      <span className="text-xs text-neutral-400">· {progress.done}/{progress.total} 次已完成</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden mt-2.5">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${progress.percent}%` }} />
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-300 flex-shrink-0 mt-2" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <p className="mt-8 text-xs text-neutral-400 leading-relaxed text-center">
        回访记录保存在本机浏览器中，不会上传。回访建议由固定规则根据您登记的症状、体温和用药情况生成，仅作参考，不能替代医生面诊。
      </p>
    </div>
  );
}