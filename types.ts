
export interface GridData {
  id: string;
  scene: string;          // 镜头信息 (景别|运镜)
  details: string;        // 视觉增强/细节描述/物理感知
  chinesePrompt: string;  // 找茬狗标签内的中文 (可见画面)
  englishPrompt: string;  // 实际的英文提示词 (AI视频指令)
  sfx: string;            // 音效栏位
  vo: string;             // 台词 (VO)
  prompt: string;         // 兼容旧字段
  rawContent?: string;    // 该格位的原始文本块
}

export interface ShotData {
  id: string;
  header: string;
  grids: GridData[];
  videoPrompts?: string;  // 包含人物、地点的视频提示词
  plot?: string;          // 剧情描述
  rawShotText?: string;   // 该镜号对应的原始完整推理日志片段
}

export interface StoryboardResponse {
  rawText: string;
  analysis?: string;      // 剧本的前置角色/场景深度分析
  shots: ShotData[];
}

export enum AppState {
  INPUT = 'INPUT',
  LOADING = 'LOADING',
  RESULT = 'RESULT'
}
