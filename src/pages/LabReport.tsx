import { useMemo, useRef, useState } from 'react';
import {
  Upload, FileText, ClipboardPaste, ListChecks, AlertTriangle,
  ArrowUp, ArrowDown, Stethoscope, Hospital, RefreshCw, CheckCircle2, Sparkles, Trash2,
} from 'lucide-react';
import { labPanels, labCategories, type LabItem } from '@/data/labPanels';
import { parseLabText, buildLabAdvice, type AbnormalResult, type Direction } from '@/utils/labReport';

type Tab = 'text' | 'upload' | 'manual';

const urgencyMeta: Record<string, { label: string; cls: string }> = {
  high: { label: '尽快就医', cls: 'bg-warning/10 text-warning border-warning/30' },
  medium: { label: '建议就诊', cls: 'bg-caution/10 text-caution border-caution/30' },
  low: { label: '随访观察', cls: 'bg-info/10 text-info border-info/30' },
};

function directionBadge(d: Direction, finding?: boolean) {
  if (finding) return { label: '阳性发现', cls: 'bg-warning/10 text-warning' };
  return d === 'high'
    ? { label: '升高', cls: 'bg-caution/10 text-caution' }
    : { label: '降低', cls: 'bg-info/10 text-info' };
}

export default function LabReport() {
  const [tab, setTab] = useState<Tab>('text');
  const [text, setText] = useState('');
  const [results, setResults] = useState<AbnormalResult[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [cat, setCat] = useState('全部');
  const fileRef = useRef<HTMLInputElement>(null);

  const merge = (list: AbnormalResult[]) => {
    setResults((prev) => {
      const map = new Map<string, AbnormalResult>();
      [...prev, ...list].forEach((r) => map.set(`${r.item.id}:${r.direction}`, r));
      return Array.from(map.values());
    });
  };

  const handleTextParse = () => {
    const parsed = parseLabText(text);
    merge(parsed);
    if (parsed.length === 0) setText((v) => v);
  };

  const handleFile = (file: File) => {
    setFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
      return;
    }
    // 文本类文件
    if (/\.(txt|csv|md|text|log)$/i.test(file.name) || file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const content = String(reader.result || '');
        const parsed = parseLabText(content);
        merge(parsed);
        setText(content);
        setTab('text');
      };
      reader.readAsText(file);
    }
  };

  const toggleManual = (item: LabItem, direction: Direction) => {
    const key = `${item.id}:${direction}`;
    setResults((prev) => {
      const exists = prev.some((r) => `${r.item.id}:${r.direction}` === key);
      if (exists) return prev.filter((r) => `${r.item.id}:${r.direction}` !== key);
      const finding = direction === 'high' ? item.high : (item.low ?? item.high);
      return [...prev, { item, direction, finding }];
    });
  };

  const advice = useMemo(() => buildLabAdvice(results), [results]);
  const grouped = useMemo(() => {
    const g = new Map<string, LabItem[]>();
    labPanels.forEach((p) => {
      if (cat !== '全部' && p.category !== cat) return;
      const arr = g.get(p.category) || [];
      arr.push(p);
      g.set(p.category, arr);
    });
    return Array.from(g.entries());
  }, [cat]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      {/* 页头 */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" /> 检验检查报告解读
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 mb-3">上传报告，读懂异常指标</h1>
        <p className="text-neutral-500 max-w-2xl leading-relaxed">
          上传或粘贴检验检查报告，系统识别其中的异常指标，并给出相关临床意义、建议就诊科室与就医指引。结果仅供健康参考，不能替代医生面诊。
        </p>
      </div>

      {/* 输入方式切换 */}
      <div className="flex gap-2 mb-6 border-b border-neutral-200">
        {([
          ['text', ClipboardPaste, '粘贴报告文本'],
          ['upload', Upload, '上传报告文件'],
          ['manual', ListChecks, '手动勾选指标'],
        ] as const).map(([key, Icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === key ? 'border-primary text-primary' : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* ===== 粘贴文本 ===== */}
      {tab === 'text' && (
        <div className="card p-6 space-y-4">
          <p className="text-sm text-neutral-500">
            将检验报告中的指标行粘贴到下方（含 ↑↓ 或 H/L 标记识别效果最佳），点击解析即可识别异常项。
          </p>
          <textarea
            className="input-base min-h-[180px] font-mono text-sm leading-relaxed"
            placeholder={'示例：\n白细胞计数 ↑ 12.5 ×10⁹/L 参考 3.5-9.5\n血红蛋白 108 ↓ g/L 参考 115-150\n谷丙转氨酶 78 ↑ U/L 参考 7-40\n肌酐 132 ↑ μmol/L 参考 41-73'}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" onClick={handleTextParse} disabled={!text.trim()}>
              <Sparkles className="w-4 h-4" /> 解析报告
            </button>
            <button className="btn-secondary" onClick={() => setText('')} disabled={!text}>
              清空文本
            </button>
          </div>
        </div>
      )}

      {/* ===== 上传文件 ===== */}
      {tab === 'upload' && (
        <div className="card p-6 space-y-4">
          <div
            className="border-2 border-dashed border-neutral-300 rounded-2xl p-10 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
            <p className="text-neutral-700 font-medium">点击上传报告文件</p>
            <p className="text-sm text-neutral-500 mt-1">支持文本文件（.txt / .csv / .md，可自动解析）与图片（.png / .jpg，预览查看）</p>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.csv,.md,.text,.log,image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>

          {imagePreview && (
            <div className="space-y-3">
              <img src={imagePreview} alt="报告预览" className="max-h-72 rounded-xl border border-neutral-200 mx-auto" />
              <div className="flex items-start gap-2 text-sm text-neutral-600 bg-neutral-50 border border-neutral-200 rounded-xl p-4">
                <AlertTriangle className="w-5 h-5 text-caution shrink-0 mt-0.5" />
                <p>
                  图片暂不支持自动识别（避免识别误差误导判断）。请切换到「粘贴报告文本」粘贴指标内容，或在「手动勾选指标」中按报告逐项勾选异常项，系统同样会给出解读与建议。
                </p>
              </div>
            </div>
          )}

          {fileName && !imagePreview && (
            <p className="text-sm text-neutral-600 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> 已读取：{fileName}（识别结果见下方）
            </p>
          )}
        </div>
      )}

      {/* ===== 手动勾选 ===== */}
      {tab === 'manual' && (
        <div className="card p-6 space-y-4">
          <p className="text-sm text-neutral-500">对照您的报告，点击异常指标旁的「升高 / 降低」按钮加入解读（发现类指标点击「发现」）。</p>
          <div className="flex flex-wrap gap-2">
            {labCategories.filter((c) => c !== '全部').map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`tag ${cat === c ? 'tag-active' : 'tag-default'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="space-y-5 max-h-[520px] overflow-y-auto pr-1">
            {grouped.map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-neutral-700 mb-2">{category}</h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  {items.map((item) => {
                    const isHigh = results.some((r) => r.item.id === item.id && r.direction === 'high');
                    const isLow = results.some((r) => r.item.id === item.id && r.direction === 'low');
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-neutral-200 hover:border-primary/40">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-neutral-800 truncate">{item.name}</div>
                          <div className="text-xs text-neutral-400 truncate">{item.refRange} {item.unit}</div>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          {item.finding ? (
                            <button
                              onClick={() => toggleManual(item, 'high')}
                              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                isHigh ? 'bg-warning/10 text-warning border-warning/40' : 'bg-neutral-50 border-neutral-200 text-neutral-500 hover:text-warning hover:border-warning/40'
                              }`}
                            >
                              发现
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => toggleManual(item, 'high')}
                                className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                  isHigh ? 'bg-caution/10 text-caution border-caution/40' : 'bg-neutral-50 border-neutral-200 text-neutral-500 hover:text-caution hover:border-caution/40'
                                }`}
                              >
                                <ArrowUp className="w-3 h-3" /> 升高
                              </button>
                              <button
                                onClick={() => toggleManual(item, 'low')}
                                className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                  isLow ? 'bg-info/10 text-info border-info/40' : 'bg-neutral-50 border-neutral-200 text-neutral-500 hover:text-info hover:border-info/40'
                                }`}
                              >
                                <ArrowDown className="w-3 h-3" /> 降低
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== 结果区 ===== */}
      {results.length > 0 && (
        <div className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-neutral-900">解读结果</h2>
            <button className="btn-ghost text-sm" onClick={() => { setResults([]); setImagePreview(null); setFileName(null); }}>
              <Trash2 className="w-4 h-4" /> 清空结果
            </button>
          </div>

          {/* 分诊横幅 */}
          <div className={`rounded-2xl border p-5 sm:p-6 ${
            advice.level === 'urgent' ? 'bg-warning/10 border-warning/30'
              : advice.level === 'attention' ? 'bg-caution/10 border-caution/30'
              : 'bg-primary/5 border-primary/30'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className={`w-6 h-6 ${
                advice.level === 'urgent' ? 'text-warning' : advice.level === 'attention' ? 'text-caution' : 'text-primary'
              }`} />
              <span className="font-display text-xl font-bold text-neutral-900">{advice.levelLabel}</span>
              <span className="text-sm text-neutral-500">共识别 {results.length} 项异常</span>
            </div>
            <p className="text-neutral-700 leading-relaxed">{advice.levelDesc}</p>
          </div>

          {/* 红旗 */}
          {advice.redFlags.length > 0 && (
            <div className="rounded-2xl border border-warning/30 bg-warning/5 p-5">
              <div className="flex items-center gap-2 text-warning font-semibold mb-3">
                <AlertTriangle className="w-5 h-5" /> 需要尽快处理的指标
              </div>
              <ul className="space-y-2">
                {advice.redFlags.map((r) => (
                  <li key={`${r.item.id}:${r.direction}`} className="text-sm text-neutral-700">
                    <span className="font-medium text-neutral-900">{r.item.name}</span>：{r.finding.advice}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 建议科室 */}
          {advice.departments.length > 0 && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="flex items-center gap-2 text-primary font-semibold mb-3">
                <Hospital className="w-5 h-5" /> 建议就诊科室
              </div>
              <div className="flex flex-wrap gap-2">
                {advice.departments.map((d) => (
                  <span key={d} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary-dark text-sm font-medium">{d}</span>
                ))}
              </div>
            </div>
          )}

          {/* 异常清单 */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-neutral-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" /> 异常指标明细
            </h3>
            {results.map((r) => {
              const db = directionBadge(r.direction, r.item.finding);
              const um = urgencyMeta[r.finding.urgency];
              return (
                <div key={`${r.item.id}:${r.direction}`} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="font-display font-bold text-neutral-900">{r.item.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${db.cls}`}>{db.label}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${um.cls}`}>{um.label}</span>
                    <span className="text-xs text-neutral-400 ml-auto">{r.item.category} · 参考 {r.item.refRange} {r.item.unit}</span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed mb-2"><span className="text-neutral-400">临床意义：</span>{r.finding.meaning}</p>
                  <p className="text-sm text-neutral-700 leading-relaxed"><span className="text-neutral-400">建议科室：</span>{r.finding.department}</p>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-2 bg-neutral-50 rounded-xl p-3"><span className="text-neutral-400">就医建议：</span>{r.finding.advice}</p>
                </div>
              );
            })}
          </div>

          {/* 综合建议 */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h3 className="font-display text-lg font-bold text-neutral-900 mb-3">综合提示</h3>
            <ul className="space-y-2">
              {advice.suggestions.map((s, i) => (
                <li key={i} className="text-sm text-neutral-600 flex gap-2">
                  <span className="text-primary shrink-0">•</span>{s}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-2 text-xs text-neutral-400">
              <RefreshCw className="w-4 h-4 shrink-0 mt-0.5" />
              以上内容基于公开医学知识整理，仅作健康参考，不构成诊断；请务必结合医生面诊与完整报告综合判断。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
