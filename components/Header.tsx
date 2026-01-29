
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-6 px-4 sm:px-8 bg-slate-900/50 border-b border-slate-700 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center text-slate-900 font-bold text-xl shadow-lg shadow-yellow-500/20">
            🎬
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">AI 导演分镜系统</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Storyboard V2.1 稳定版</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-xs text-slate-300 font-mono">Gemini 3 Pro 已就绪</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
