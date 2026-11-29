import { useState } from 'react';
import { Calculator, TrendingUp, FileHeart, Bell, HeartPulse, Database } from 'lucide-react';
import Tools from '@/components/health/Tools';
import Records from '@/components/health/Records';
import Profile from '@/components/health/Profile';
import Medication from '@/components/health/Medication';
import DataTransfer from '@/components/health/DataTransfer';

type Tab = 'tools' | 'records' | 'profile' | 'medication' | 'transfer';

const tabs: { id: Tab; name: string; icon: typeof Calculator }[] = [
  { id: 'tools', name: '健康工具', icon: Calculator },
  { id: 'records', name: '健康记录', icon: TrendingUp },
  { id: 'profile', name: '健康档案', icon: FileHeart },
  { id: 'medication', name: '用药提醒', icon: Bell },
  { id: 'transfer', name: '数据备份', icon: Database },
];

export default function Health() {
  const [tab, setTab] = useState<Tab>('tools');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <HeartPulse className="w-4 h-4" /> 健康管理
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 mb-3">日常健康，自己也能管理</h1>
        <p className="text-neutral-500 max-w-2xl leading-relaxed">
          体重指数、热量、心率等常用健康计算，血压血糖体重记录与趋势，个人健康档案与用药提醒，一站式日常健康管理。数据仅保存在本机。
        </p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-neutral-200 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors ${
              tab === t.id ? 'border-primary text-primary' : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}>
            <t.icon className="w-4 h-4" /> {t.name}
          </button>
        ))}
      </div>

      {tab === 'tools' && <Tools />}
      {tab === 'records' && <Records />}
      {tab === 'profile' && <Profile />}
      {tab === 'medication' && <Medication />}
      {tab === 'transfer' && <DataTransfer />}
    </div>
  );
}
