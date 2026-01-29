
import React, { useState, useMemo } from 'react';
import { StoryboardResponse, ShotData, GridData } from '../types';
import * as XLSX from 'xlsx';

interface ResultViewProps {
  data: StoryboardResponse;
  originalScript: string;
  onBack: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ data, originalScript, onBack }) => {
  const [activeShotIndex, setActiveShotIndex] = useState(0);
  
  const currentShot = useMemo(() => {
    if (!data.shots || data.shots.length === 0) return null;
    return data.shots[activeShotIndex] || data.shots[0];
  }, [data.shots, activeShotIndex]);

  // 优化推理日志显示逻辑，不再等待解析，直接显示内容
  const mergedPrompt = useMemo(() => {
    let rawText = "";

    if (currentShot) {
      // 虽然不显示在顶部，但我们依然保留提取逻辑确保 ShotData 中的数据是准确的
      if (currentShot.rawShotText) {
        rawText = currentShot.rawShotText;
      } else {
        // 兜底渲染逻辑
        const gridsInfo = currentShot.grids
          .map(grid => {
            const parts = [];
            parts.push(`Grid ${grid.id}`);
            if (grid.scene) parts.push(`- 镜头: ${grid.scene}`);
            if (grid.chinesePrompt) parts.push(`- 细节: ${grid.chinesePrompt}`);
            if (grid.englishPrompt) parts.push(`- 英文: ${grid.englishPrompt}`);
            if (grid.sfx && grid.sfx !== "无") parts.push(`- 音效: ${grid.sfx}`);
            if (grid.vo && grid.vo !== "无") parts.push(`- 台词: ${grid.vo}`);
            return parts.join("\n");
          })
          .join("\n\n");
        
        rawText = `[第${currentShot.id}镜]\n` + gridsInfo;
      }
    } else {
      // 如果没有提取到分镜（例如解析失败或正在处理），直接展示全量原始文本
      // 满足“没有显示出来...直接显示”的需求
      rawText = data.rawText || "等待解析结果...";
    }

    // 清理 Markdown 符号 (### 和 **) 以获得更干净的展示
    return rawText.replace(/###\s*/g, '').replace(/\*\*/g, '');
  }, [currentShot, data.rawText]);

  const downloadTxt = () => {
    const blob = new Blob([data.rawText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AI_Director_Storyboards.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadXlsx = () => {
    const excelData: any[] = [];
    data.shots.forEach((shot) => {
      excelData.push({
        "序号": `Shot-${shot.id}`,
        "提示词": shot.rawShotText || "N/A",
        "时长": "10s",
        "帧率": "30fps"
      });
    });
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "分镜合并导出");
    XLSX.writeFile(wb, "AI导演分镜导出.xlsx");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("已复制到剪贴板！");
  };

  return (
    <div className="max-w-[100vw] mx-auto py-8 px-4 sm:px-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4 px-2">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group">
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          <span>返回修改剧本</span>
        </button>
        <div className="flex flex-wrap gap-3">
          <button onClick={downloadTxt} className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors flex items-center gap-2">
            <span>📄</span> 导出全剧 TXT
          </button>
          <button onClick={downloadXlsx} className="px-4 py-2 bg-blue-600 border border-blue-500 rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors text-white">
            <span>📊</span> 导出 XLSX
          </button>
        </div>
      </div>

      <div className="flex overflow-x-auto gap-2 mb-8 pb-4 scrollbar-thin scrollbar-thumb-slate-700 px-2 snap-x">
        {data.shots.length > 0 ? (
          data.shots.map((shot, index) => (
            <button
              key={`${shot.id}-${index}`}
              onClick={() => setActiveShotIndex(index)}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border snap-start ${
                activeShotIndex === index 
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-400 text-slate-900 border-yellow-300 shadow-[0_0_20px_rgba(234,179,8,0.3)]' 
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:bg-slate-700/80'
              }`}
            >
              镜号 {shot.id}
            </button>
          ))
        ) : (
          <div className="text-slate-500 text-sm py-2">未提取到有效分镜，请尝试重新生成</div>
        )}
      </div>

      <div 
        key={activeShotIndex}
        className="grid grid-cols-1 xl:grid-cols-3 gap-6 px-2 animate-in fade-in zoom-in-95 duration-500 ease-out"
      >
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-5 bg-yellow-500 rounded-sm shadow-[0_0_10px_rgba(234,179,8,0.5)]"></span>
            绘画提示词
          </h3>
          <div className="bg-slate-800/60 border-2 border-dashed border-yellow-500/30 rounded-2xl p-5 relative group shadow-inner min-h-[600px]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-black text-yellow-500 uppercase tracking-widest bg-yellow-500/10 px-2 py-1 rounded">本镜全量推理日志 (15镜原子裂变协议 / 4-Grid / 10s)</span>
              <button onClick={() => copyToClipboard(mergedPrompt)} className="text-[10px] bg-yellow-500 text-slate-900 px-3 py-1 rounded-lg font-black hover:bg-yellow-400 hover:scale-105 active:scale-95 transition-all shadow-lg">复制日志</button>
            </div>
            <div className="text-xs font-mono text-slate-300 leading-relaxed h-[600px] overflow-y-auto pr-3 scrollbar-thin scrollbar-thumb-slate-700 whitespace-pre-wrap">
              {mergedPrompt}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-5 bg-blue-500 rounded-sm shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
            导演完整分镜稿
          </h3>
          <div className="bg-slate-900/60 rounded-2xl border border-slate-700 h-[660px] overflow-hidden flex flex-col shadow-2xl">
            <div className="bg-slate-800 p-3 px-5 border-b border-slate-700 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">RAW 脚本日志 (全量存档)</span>
              <button className="text-[10px] text-slate-400 hover:text-white uppercase font-bold px-2 py-1 rounded hover:bg-slate-700 transition-all" onClick={() => copyToClipboard(data.rawText)}>一键全选</button>
            </div>
            <textarea readOnly value={data.rawText} className="flex-1 w-full bg-transparent p-6 text-sm font-mono text-slate-300 leading-relaxed resize-none focus:outline-none scrollbar-thin scrollbar-thumb-slate-700" />
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-5 bg-red-500 rounded-sm shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
            原始文本参考
          </h3>
          <div className="bg-slate-900/60 rounded-2xl border border-slate-700 h-[660px] overflow-hidden flex flex-col shadow-2xl">
             <div className="bg-slate-800 p-3 px-5 border-b border-slate-700">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">INPUT SOURCE</span>
            </div>
            <div className="flex-1 w-full p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
               <pre className="whitespace-pre-wrap text-sm font-mono text-slate-300 leading-relaxed opacity-80 select-all">{originalScript}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
