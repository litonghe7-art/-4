
import React, { useState } from 'react';

interface ScriptInputProps {
  onGenerate: (script: string) => void;
  isLoading: boolean;
}

const ScriptInput: React.FC<ScriptInputProps> = ({ onGenerate, isLoading }) => {
  const [text, setText] = useState("");

  const handleSubmit = () => {
    if (!text.trim()) return;
    onGenerate(text);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 p-6 sm:p-8 backdrop-blur-sm shadow-2xl">
        <label className="block text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">
          请输入剧本或小说片段
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="例如：秦锋在昏暗的档案室，发现屏幕数据异常，转头对搭档喊道：“你先来看那些有冲突的！”"
          className="w-full h-64 bg-slate-900/60 border border-slate-700 rounded-xl p-4 text-slate-200 font-mono text-sm focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500/50 transition-all resize-none shadow-inner"
        />
        
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 max-w-sm italic">
            “AI 导演将把您的文字拆解为 4 个精准的电影分镜，包含详细的光影、运镜和 AI 绘画提示词。”
          </p>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !text.trim()}
            className={`
              w-full sm:w-auto px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all
              ${isLoading 
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                : 'bg-yellow-500 hover:bg-yellow-400 text-slate-900 hover:scale-105 active:scale-95 shadow-xl shadow-yellow-500/20'}
            `}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                正在导演中...
              </>
            ) : (
              <>
                <span>开始导演</span>
                <span className="text-lg">🎬</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
        <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
          <h4 className="text-yellow-500 text-sm font-bold mb-1">Grid 1 锚点</h4>
          <p className="text-xs text-slate-400">严格全黑开头，防止 AI 视频生成崩溃。</p>
        </div>
        <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
          <h4 className="text-yellow-500 text-sm font-bold mb-1">找茬狗协议</h4>
          <p className="text-xs text-slate-400">系统内置监管，确保中英文描述精准对齐。</p>
        </div>
        <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
          <h4 className="text-yellow-500 text-sm font-bold mb-1">电影感节奏</h4>
          <p className="text-xs text-slate-400">极慢速动作描写，为高质量视频生成提供基础。</p>
        </div>
      </div>
    </div>
  );
};

export default ScriptInput;
