import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LibraryBig, Search, Filter, Stethoscope, ClipboardList, BookMarked,
  Info, ArrowRight, Database, ChevronDown,
} from 'lucide-react';
import { icd10Catalog, icd10Chapters } from '@/data/icd10Catalog';
import { mockDiseases } from '@/data/mockDiseases';
import { clinicalScales } from '@/data/clinicalScales';
import { clinicalGuidelines } from '@/data/guidelines';

const PAGE_SIZE = 40;

export default function Diseases() {
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState('all');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return icd10Catalog.filter((e) => {
      if (chapter !== 'all' && e.chapterCode !== chapter) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q) || e.department.includes(q);
    });
  }, [query, chapter]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [query, chapter]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <LibraryBig className="w-5 h-5" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900">疾病库</h1>
          </div>
          <p className="text-neutral-500">ICD-10 中文全类目检索，按名称或编码查找疾病与参考就诊科室</p>
        </div>
        <div className="flex gap-2">
          <Link to="/consult" className="btn-primary whitespace-nowrap"><Stethoscope className="w-4 h-4" />症状问诊</Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-4">
          <Database className="w-4 h-4 text-primary mb-2" />
          <div className="font-display text-xl font-bold text-neutral-900">{icd10Catalog.length.toLocaleString()}</div>
          <div className="text-xs text-neutral-500">ICD-10 疾病类目</div>
        </div>
        <div className="card p-4">
          <Filter className="w-4 h-4 text-accent mb-2" />
          <div className="font-display text-xl font-bold text-neutral-900">{icd10Chapters.length}</div>
          <div className="text-xs text-neutral-500">疾病章节</div>
        </div>
        <div className="card p-4">
          <ClipboardList className="w-4 h-4 text-caution mb-2" />
          <div className="font-display text-xl font-bold text-neutral-900">{mockDiseases.length}</div>
          <div className="text-xs text-neutral-500">含完整处理意见</div>
        </div>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              className="input-base pl-10"
              placeholder="搜索疾病名称、ICD 编码或科室，如：高血压 / I10 / 皮肤科"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="relative sm:w-56">
            <select value={chapter} onChange={(e) => setChapter(e.target.value)} className="input-base pr-8 appearance-none">
              <option value="all">全部章节（{icd10Catalog.length}）</option>
              {icd10Chapters.map((c) => (
                <option key={c.code} value={c.code}>{c.name}（{c.count}）</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 text-xs text-neutral-400">
          <span>共 {filtered.length} 条结果{chapter !== 'all' ? ` · ${icd10Chapters.find((c) => c.code === chapter)?.name}` : ''}</span>
          <span>科室为按章节推断，仅供参考</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Search className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500 mb-4">没有匹配「{query}」的疾病类目</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button onClick={() => { setQuery(''); setChapter('all'); }} className="btn-secondary justify-center">清除筛选</button>
            <Link to="/consult" className="btn-primary justify-center">用症状问诊</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {shown.map((e) => (
              <div key={e.code} className="card p-4 flex items-start gap-3 hover:shadow-sm transition-shadow">
                <span className="font-mono text-[11px] px-2 py-1 rounded-md bg-neutral-100 text-neutral-500 flex-shrink-0 mt-0.5">{e.code}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-neutral-900 leading-snug">{e.name}</div>
                  <div className="text-xs text-neutral-400 mt-1 truncate">{e.chapter} · {e.block}</div>
                </div>
                <span className="text-[11px] px-2 py-1 rounded-full bg-primary/10 text-primary whitespace-nowrap flex-shrink-0">{e.department}</span>
              </div>
            ))}
          </div>

          {visible < filtered.length && (
            <div className="flex flex-col items-center gap-2 mt-6">
              <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn-secondary">
                加载更多（剩余 {filtered.length - visible} 条）<ChevronDown className="w-4 h-4" />
              </button>
              <span className="text-xs text-neutral-400">已显示 {shown.length} / {filtered.length} 条</span>
            </div>
          )}
        </>
      )}

      <div className="mt-8 p-5 rounded-2xl bg-neutral-900 text-white">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">数据说明</p>
            <p className="text-sm text-neutral-300 leading-relaxed">
              疾病类目来自 WHO ICD-10 中文版（19 章 {icd10Catalog.length.toLocaleString()} 个三位类目，数据整理自 MIT 许可的开源数据集 ICD-10-CN）。
              目录条目只提供分类编码与参考科室，不含个体化处理意见；完整处理意见覆盖常见病 {mockDiseases.length} 种，可通过症状问诊获取。
              具体诊疗请以医生面诊为准。
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <Link to="/scales" className="btn-secondary flex-1 justify-center"><ClipboardList className="w-4 h-4" />{clinicalScales.length} 份临床量表</Link>
        <Link to="/guidelines" className="btn-secondary flex-1 justify-center"><BookMarked className="w-4 h-4" />{clinicalGuidelines.length} 部临床指南</Link>
        <Link to="/follow-up" className="btn-ghost flex-1 justify-center">就医后回访<ArrowRight className="w-4 h-4" /></Link>
      </div>
    </div>
  );
}