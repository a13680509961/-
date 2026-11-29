// 数据导出/导入：把本机 localStorage 中的全部个人数据打包为 JSON 文件，
// 可在其他设备/浏览器导入，实现跨端数据迁移（无需后端）。

const DATA_KEYS = [
  'zhenzhientong_history_v1', // 问诊历史
  'zhenzhientong_followups_v1', // 就医回访
  'zhenzhientong_scale_results_v1', // 量表结果
  'zhenzhi_health_profile_v1', // 健康档案
  'zhenzhi_health_records_v1', // 健康记录
  'zhenzhi_medications_v1', // 用药计划
  'zhenzhi_medication_log_v1', // 用药打卡
];

export interface ExportBundle {
  app: string;
  version: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

export function buildExport(): ExportBundle {
  const data: Record<string, unknown> = {};
  DATA_KEYS.forEach((k) => {
    try {
      const raw = localStorage.getItem(k);
      if (raw != null) data[k] = JSON.parse(raw);
    } catch {
      /* 忽略无法解析的项 */
    }
  });
  return { app: 'zhenzhi', version: 1, exportedAt: new Date().toISOString(), data };
}

export function countDataItems(): number {
  return DATA_KEYS.reduce((n, k) => n + (localStorage.getItem(k) != null ? 1 : 0), 0);
}

export function downloadExport(): void {
  const json = JSON.stringify(buildExport(), null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `诊知数据备份_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  ok: boolean;
  message: string;
  imported: string[];
}

export function importData(text: string): ImportResult {
  try {
    const bundle = JSON.parse(text) as ExportBundle;
    if (!bundle || bundle.app !== 'zhenzhi' || typeof bundle.data !== 'object' || bundle.data == null) {
      return { ok: false, message: '不是有效的「诊知」备份文件。', imported: [] };
    }
    const imported: string[] = [];
    Object.entries(bundle.data).forEach(([k, v]) => {
      if (DATA_KEYS.includes(k)) {
        localStorage.setItem(k, JSON.stringify(v));
        imported.push(k);
      }
    });
    return { ok: true, message: `已导入 ${imported.length} 项数据。`, imported };
  } catch {
    return { ok: false, message: '文件解析失败，请确认为导出的 JSON 备份。', imported: [] };
  }
}
