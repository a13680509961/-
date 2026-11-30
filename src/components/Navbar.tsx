import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Heart, Menu, X, LibraryBig } from 'lucide-react';

const navItems = [
  { to: '/', label: '首页', lgOnly: false },
  { to: '/consult', label: '智能问诊', lgOnly: false },
  { to: '/lab-report', label: '报告解读', lgOnly: false },
  { to: '/health', label: '健康管理', lgOnly: true },
  { to: '/follow-up', label: '就医回访', lgOnly: false },
  { to: '/diseases', label: '疾病库', lgOnly: false },
  { to: '/drugs', label: '药品库', lgOnly: true },
  { to: '/scales', label: '临床量表', lgOnly: false },
  { to: '/clinical-tools', label: '临床工具', lgOnly: true },
  { to: '/guidelines', label: '临床指南', lgOnly: false },
  { to: '/knowledge', label: '健康知识', lgOnly: true },
  { to: '/history', label: '问诊历史', lgOnly: true },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-neutral-200/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center gap-2">
            <div className="relative w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Heart className="w-5 h-5 text-white animate-heartbeat" fill="currentColor" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-lg font-bold text-neutral-900">诊知</span>
              <span className="text-[10px] text-neutral-500 tracking-wider">ZHEN ZHI</span>
            </div>
          </NavLink>
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to} to={item.to} end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 lg:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    item.lgOnly ? 'hidden lg:inline-flex items-center' : ''
                  } ${
                    isActive ? 'text-primary bg-primary/10' : 'text-neutral-600 hover:text-primary hover:bg-primary/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden lg:block">
            <NavLink to="/consult" className="btn-primary !py-2 !px-5 text-sm">开始问诊</NavLink>
          </div>
          <button
            className="lg:hidden p-2 -mr-1 rounded-lg hover:bg-neutral-100 active:bg-neutral-200"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-neutral-200/60 bg-white">
          <nav className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-sm font-medium ${isActive ? 'text-primary bg-primary/10' : 'text-neutral-600'}`
                }>
                {item.label}
              </NavLink>
            ))}
            <NavLink to="/consult" onClick={() => setOpen(false)} className="btn-primary mt-2 col-span-full justify-center">开始问诊</NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
