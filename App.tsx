
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ScriptInput from './components/ScriptInput';
import ResultView from './components/ResultView';
import { generateStoryboard } from './services/geminiService';
import { AppState, StoryboardResponse } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  const [result, setResult] = useState<StoryboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastScript, setLastScript] = useState("");

  const handleGenerate = useCallback(async (script: string) => {
    setLastScript(script);
    setAppState(AppState.LOADING);
    setError(null);
    try {
      const data = await generateStoryboard(script);
      setResult(data);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      setError(err.message || "分镜生成失败，请检查网络并重试。");
      setAppState(AppState.INPUT);
    }
  }, []);

  const handleBack = () => {
    setAppState(AppState.INPUT);
  };

  const handleShowLastResult = () => {
    if (result) {
      setAppState(AppState.RESULT);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] selection:bg-yellow-500 selection:text-slate-900">
      <Header />
      
      <main className="flex-1">
        {appState === AppState.INPUT && (
          <div className="animate-in fade-in duration-500">
            {error && (
              <div className="max-w-4xl mx-auto mt-6 px-4">
                <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl text-sm font-medium flex items-center gap-3">
                  <span className="text-xl">⚠️</span>
                  {error}
                </div>
              </div>
            )}
            
            {result && (
              <div className="max-w-4xl mx-auto mt-6 px-4">
                <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-yellow-500 text-lg">💡</span>
                    <span className="text-sm text-yellow-500/90 font-medium">上次推理的结果已为您保留</span>
                  </div>
                  <button 
                    onClick={handleShowLastResult}
                    className="text-xs bg-yellow-500 text-slate-900 px-3 py-1.5 rounded-lg font-bold hover:bg-yellow-400 transition-all active:scale-95 shadow-lg shadow-yellow-500/20"
                  >
                    直接查看结果 →
                  </button>
                </div>
              </div>
            )}
            
            <ScriptInput onGenerate={handleGenerate} isLoading={false} />
          </div>
        )}

        {appState === AppState.LOADING && (
          <div className="flex-1 flex flex-col items-center justify-center py-32 px-4 animate-in zoom-in duration-500">
            <div className="relative">
               <div className="w-24 h-24 border-4 border-slate-800 border-t-yellow-500 rounded-full animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center text-2xl">🎬</div>
            </div>
            <h2 className="mt-8 text-2xl font-bold text-white tracking-tight text-center">正在解析剧本并生成分镜...</h2>
            <div className="mt-4 flex flex-col items-center gap-2">
              <p className="text-slate-400 text-sm max-w-md text-center">
                “找茬狗”协议正在运行，正在嗅探画面中的视觉冲突并确保中英文提示词对齐。
              </p>
              <div className="flex gap-1 mt-2">
                <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}

        {appState === AppState.RESULT && result && (
          <ResultView data={result} originalScript={lastScript} onBack={handleBack} />
        )}
      </main>

      <footer className="py-8 px-4 text-center border-t border-slate-800/50 mt-auto">
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
          AI 导演分镜系统 • 由 Gemini 3 Pro 提供强力支持 • V2.1 稳定版
        </p>
      </footer>
    </div>
  );
};

export default App;
