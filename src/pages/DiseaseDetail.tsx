import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, LibraryBig, Stethoscope, BookOpen, ShieldAlert, Info,
  Lightbulb, Clock, ArrowRight, ClipboardList,
} from 'lucide-react';
import { loadIcd11, type Icd11Entry } from '@/utils/icd11';
import { matchDiseaseByName, matchArticlesByDisease } from '@/utils/related';

const urgencyMeta: Record<string, { label: string; cls: string }> = {
  low: { label: '一般可观察', cls: 'bg-primary/10 text-primary' },
  medium: { label: '需要关注', cls: 'bg-warning/10 text-warning' },
  high: { label: '建议尽早就医', cls: 'bg-caution/soft text-caution' },
};

export default function DiseaseDetail() {
  const { code } = useParams();
  const [entry, setEntry] = useState<Icd11Entry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    loadIcd11()
      .then((d) => {
        if (!alive) return;
        setEntry(d.entries.find((e) => e.code === code) ?? null);
        setLoading(false);
      })
      .catch(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [code]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><p className="text-neutral-500">加载中…</p></div>;
  }

  if (!entry) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-neutral-500 mb-4">未找到该疾病类目。</p>
        <Link to="/diseases" className="btn-secondary justify-center">返回疾病库</Link>
      </div>
    );
  }

  const disease = matchDiseaseByName(entry.name);
  const articles = matchArticlesByDisease(entry.name, 6);
  const urMeta = disease ? urgencyMeta[disease.urgency] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <Link to="/diseases" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="w-4 h-4" />返回疾病库
      </Link>

      {/* 头部 */}
      <div className="card p-6 sm:p-8 mb-6 animate-fadeInUp">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-neutral-100 text-neutral-600">{entry.code}</span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary">{entry.department}</span>
          {urMeta && <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${urMeta.cls}`}>{urMeta.label}</span>}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 mb-2">{entry.name}</h1>
        <p className="text-sm text-neutral-500">
          {entry.chapter}{entry.block ? ` · ${entry.block}` : ''} · WHO ICD-11 分类
        </p>
      </div>

      {/* 常见病详情 */}
      {disease && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><ClipboardList className="w-4 h-4" /></div>
            <h2 className="font-display text-xl font-bold text-neutral-900">疾病概述</h2>
          </div>
          <div className="space-y-4">
            <div className="card p-5">
              <p className="text-neutral-700 leading-relaxed">{disease.description}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 text-accent flex items-center justify-center"><Lightbulb className="w-4 h-4" /></div>
                  <h3 className="font-semibold text-neutral-900">日常自我管理</h3>
                </div>
                <ul className="space-y-1.5">
                  {disease.advice.map((tip, i) => (
                    <li key={i} className="text-sm text-neutral-600 flex gap-2"><span className="text-accent">•</span>{tip}</li>
                  ))}
                </ul>
              </div>
              <div className="card p-5 border-warning/20 bg-warning/5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-warning/10 text-warning flex items-center justify-center"><ShieldAlert className="w-4 h-4" /></div>
                  <h3 className="font-semibold text-neutral-900">何时必须就医</h3>
                </div>
                <p className="text-sm text-neutral-700 leading-relaxed">{disease.whenToSeeDoctor}</p>
              </div>
            </div>

            <div className="card p-5 border-l-4 border-primary">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-900 mb-1">想了解完整处理意见？</h3>
                  <p className="text-sm text-neutral-500">该病种包含医生视角的初步处理、检查建议、用药参考与治疗方案，可通过症状问诊获取。</p>
                </div>
                <Link to="/consult" className="btn-primary whitespace-nowrap">症状问诊<ArrowRight className="w-4 h-4" /></Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 相关科普 */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center"><BookOpen className="w-4 h-4" /></div>
          <h2 className="font-display text-xl font-bold text-neutral-900">相关知识科普</h2>
        </div>
        {articles.length > 0 ? (
          <div className="space-y-3">
            {articles.map((a) => (
              <Link key={a.slug} to={`/knowledge/${a.slug}`} className="card p-5 flex items-start gap-4 hover:-translate-y-0.5 transition-all block">
                <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center" style={{ backgroundColor: a.imageColor }}>
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-neutral-900 leading-snug">{a.title}</h3>
                  </div>
                  <p className="text-sm text-neutral-500 leading-relaxed line-clamp-2">{a.summary}</p>
                  <div className="flex items-center gap-3 text-xs text-neutral-400 mt-2">
                    <span className="px-2 py-0.5 rounded bg-neutral-100">{a.category}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{a.readTime} 分钟阅读</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-300 shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="card p-6 text-center">
            <p className="text-sm text-neutral-500 leading-relaxed">
              该条目为 WHO ICD-11 疾病分类目录，暂无对应科普文章。
              {disease ? '相关健康知识可参考上方概述。' : '可通过症状问诊了解相关健康方向。'}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 text-xs text-neutral-400 leading-relaxed mb-8">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <span>疾病类目与编码来自 WHO ICD-11 中文版；内容仅供健康参考，具体诊疗请以医生面诊为准。</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/consult" className="btn-primary flex-1 justify-center"><Stethoscope className="w-4 h-4" />症状问诊</Link>
        <Link to="/diseases" className="btn-secondary flex-1 justify-center"><LibraryBig className="w-4 h-4" />返回疾病库</Link>
      </div>
    </div>
  );
}
