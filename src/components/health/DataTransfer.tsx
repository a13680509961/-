import { useRef, useState } from 'react';
import { Download, Upload, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { downloadExport, importData, countDataItems } from '@/utils/dataTransfer';

const fieldNames: Record<string, string> = {
  zhenzhientong_history_v1: '问诊历史',
  zhenzhientong_followups_v1: '就医回访',
  zhenzhientong_scale_results_v1: '量表结果',
  zhenzhi_health_profile_v1: '健康档案',
  zhenzhi_health_records_v1: '健康记录',
  zhenzhi_medications_v1: '用药计划',
  zhenzhi_medication_log_v1: '用药打卡',
};

export default function DataTransfer() {
  const [count, setCount] = useState(() => countDataItems());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onExport = () => {
    downloadExport();
    setCount(countDataItems());
  };

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = importData(String(reader.result || ''));
      setMsg({ ok: result.ok, text: result.message });
      if (result.ok) {
        setTimeout(() => window.location.reload(), 800);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-neutral-800 flex items-center gap-2">
          <Download className="w-4 h-4 text-primary" /> 导出数据
        </h3>
        <p className="text-sm text-neutral-600">
          将本机的全部个人数据（问诊历史、就医回访、量表结果、健康档案、健康记录、用药提醒）打包为 JSON 文件下载，可保存到其他设备后导入。
        </p>
        <div className="flex items-center gap-3">
          <button className="btn-primary" onClick={onExport}><Download className="w-4 h-4" /> 导出全部数据</button>
          <span className="text-sm text-neutral-500">当前本机共 {count} 类数据</span>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-neutral-800 flex items-center gap-2">
          <Upload className="w-4 h-4 text-primary" /> 导入数据
        </h3>
        <p className="text-sm text-neutral-600">
          在新设备或新浏览器中选择之前导出的备份文件，即可恢复数据。导入会覆盖当前设备的对应数据，请谨慎操作。
        </p>
        <div
          className="border-2 border-dashed border-neutral-300 rounded-2xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
          <p className="text-sm text-neutral-600">点击选择备份文件（.json）</p>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        </div>
        {msg && (
          <div className={`flex items-center gap-2 text-sm rounded-xl p-3 ${msg.ok ? 'bg-primary/10 text-primary' : 'bg-warning/10 text-warning'}`}>
            {msg.ok ? <RefreshCw className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />} {msg.text}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h3 className="font-semibold text-neutral-800 mb-3">包含哪些数据</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(fieldNames).map(([k, v]) => (
            <span key={k} className="px-3 py-1.5 rounded-full bg-neutral-100 text-sm text-neutral-700">{v}</span>
          ))}
        </div>
        <p className="flex items-center gap-2 text-xs text-neutral-400 mt-4">
          <ShieldCheck className="w-4 h-4" /> 数据仅保存在本机与您导出的文件中，不会上传到任何服务器。
        </p>
      </div>
    </div>
  );
}
