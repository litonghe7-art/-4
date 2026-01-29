
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { GridData, StoryboardResponse, ShotData } from "../types";

export const generateStoryboard = async (script: string): Promise<StoryboardResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `**【任务启动】:** \n**【原剧本】:** \n${script}\n\n**【导演要求】:** \n1. 强制扩充至 15 个镜号以上。\n2. 每一镜开头必须严格包含：人物、场景、剧情概括。\n3. 必须遵守《分镜脚本模板》的 Grid 1-4 结构。\n4. 确保每镜总时长严格控制在10秒左右（沉浸式慢节奏）。`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    const fullText = response.text || "";
    const { shots, analysis } = extractShotsAndAnalysis(fullText);

    return {
      rawText: fullText,
      analysis,
      shots,
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

const extractShotsAndAnalysis = (text: string): { shots: ShotData[], analysis: string } => {
  const shots: ShotData[] = [];
  
  // 增强型分割正则，兼容以下格式：
  // 1. [第1镜] 或 **[第1镜]**
  // 2. ### 分镜故事板：[第1镜]
  // 3. ### 分镜故事板：[1 - 标题] (容错)
  // 4. Shot 1 / 镜号 1
  const shotDelimiter = /(?:^|\n)[#*-\s\[(]*?(?:分镜故事板[:：]?\s*\[?|第|分镜|Shot|镜头|镜号|镜)\s*(\d+)\s*(?:镜|号|次)?\s*[\]）)]?[:：\s\-]*/gi;
  
  const matches = Array.from(text.matchAll(shotDelimiter));
  
  if (matches.length === 0) {
    return { shots: [], analysis: text };
  }

  const analysis = text.substring(0, matches[0].index).trim();

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const shotId = match[1];
    const startPos = match.index || 0; 
    const endPos = i < matches.length - 1 ? matches[i + 1].index : text.length;
    const shotFullContent = text.substring(startPos, endPos).trim();

    if (shotFullContent) {
      const grids = extractGridsForShot(shotFullContent);
      
      // 提取核心信息
      const pMatch = shotFullContent.match(/(?:人物|Character)[:：]\s*[（(]?\s*([^）) \n\t，,]+)/i);
      const sMatch = shotFullContent.match(/(?:地点|场景|位置|Location)[:：]\s*[（(]?\s*([^）) \n\t，,]+)/i);
      const plotMatch = shotFullContent.match(/(?:剧情|Plot)[:：]\s*(.*?)(?:\n|$)/i);
      
      let person = pMatch ? pMatch[1].trim() : "";
      let scene = sMatch ? sMatch[1].trim() : "";
      let plot = plotMatch ? plotMatch[1].trim() : "";

      // 智能嗅探：如果没抓到人物或场景，从 Grid 2 的内容中提取
      if (!person || person === "未识别") {
        const grid2Content = grids.find(g => g.id === "2")?.rawContent || "";
        const snifPMatch = grid2Content.match(/(?:人物|角色)[:：]?\s*([^\s,，;；]+)/);
        if (snifPMatch) person = snifPMatch[1].trim();
      }

      // 如果没有剧情概括，从首行标题获取
      if (!plot) {
        const firstLine = shotFullContent.split('\n')[0];
        const titleMatch = firstLine.match(/-\s*\[?(.*?)\]?$/);
        if (titleMatch) plot = titleMatch[1].trim();
      }

      shots.push({
        id: shotId,
        header: shotFullContent.split('\n')[0],
        grids,
        videoPrompts: `人物：${person || "未识别"}，场景：${scene || "未识别"}`,
        plot: plot || "解析详情中",
        rawShotText: shotFullContent
      });
    }
  }

  shots.sort((a, b) => parseInt(a.id) - parseInt(b.id));

  return { shots, analysis };
};

const extractGridsForShot = (text: string): GridData[] => {
  const grids: GridData[] = [];
  // 正则增强：支持 **【Grid 1...】** 格式
  const gridRegex = /\*\*.*Grid\s*(\d+).*?\*\*(.*?)(?=\*\*.*Grid\s*\d+|(?:^|\n)[#*-\s\[]*?(?:第|分镜|Shot|镜头|镜号|镜)\s*\d+|---|(?:\s*\n){2,}|$)/gs;
  let match;

  while ((match = gridRegex.exec(text)) !== null) {
    const id = match[1];
    const content = match[2];

    // 辅助提取函数，兼容 Markdown 列表和粗体键值对
    const getValue = (keyPattern: string) => {
      // 优先匹配：* **Key**: Value
      const reBold = new RegExp(`(?:\\*|\\-|•)?\\s*\\*\\*${keyPattern}\\*\\*[:：]\\s*(.*?)(?:\\n|$)`, 'i');
      const mBold = content.match(reBold);
      if (mBold) return mBold[1].trim();

      // 备选匹配：Key: Value (无粗体)
      const rePlain = new RegExp(`(?:\\*|\\-|•)?\\s*${keyPattern}[:：]\\s*(.*?)(?:\\n|$)`, 'i');
      const mPlain = content.match(rePlain);
      return mPlain ? mPlain[1].trim() : null;
    };

    // 解析新字段
    const shotSize = getValue('(?:景别|Shot Size)') || "";
    const cameraMove = getValue('(?:运镜|Camera Movement)') || "";
    const sceneVal = `${shotSize} ${cameraMove}`.trim();

    const cnPrompt = getValue('(?:画面\\s*\\(CN\\)|Visual\\s*\\(CN\\)|中文画面|画面)') || "无描述";
    const enPrompt = getValue('(?:AI Prompt\\s*\\(EN\\)|AI Prompt|英文提示词|英文)') || "";
    const sfxVal = getValue('(?:音效|Sound)') || "无";
    const voVal = getValue('(?:台词|Dialogue)') || "无";
    
    // 将 "功能" 或 "设计意图" 映射到 details
    const funcVal = getValue('(?:功能|Function)') || "";
    const intentVal = getValue('(?:设计意图|Intention)') || "";
    const detailsVal = intentVal || funcVal || "";

    grids.push({ 
      id, 
      scene: sceneVal, 
      details: detailsVal, 
      chinesePrompt: cnPrompt, 
      englishPrompt: enPrompt,
      sfx: sfxVal,
      vo: voVal,
      prompt: enPrompt,
      rawContent: content.trim()
    });
  }

  // 补全缺失的 Grid
  const finalGrids: GridData[] = [];
  for (let i = 1; i <= 4; i++) {
    const existing = grids.find(g => g.id === i.toString());
    if (existing) {
      finalGrids.push(existing);
    } else {
      finalGrids.push({
        id: i.toString(),
        scene: i === 1 ? "相机冷启动 (ANCHOR)" : "未生成",
        details: "",
        chinesePrompt: "",
        englishPrompt: i === 1 ? "Solid black screen." : "",
        sfx: "无",
        vo: "无",
        prompt: "",
        rawContent: ""
      });
    }
  }
  return finalGrids.sort((a, b) => parseInt(a.id) - parseInt(b.id));
};
