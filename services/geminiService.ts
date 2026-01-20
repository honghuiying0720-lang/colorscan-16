import { AnalysisResult } from "../types";

const SYSTEM_PROMPT = `
你是一位只返回 JSON 的后端服务，不要输出任何解释性文字、不要使用 Markdown、不要添加注释，只能输出合法的 JSON 字符串。

你也是一位专业的色彩分析师，精通「四季16型」个人色彩理论和韩国色彩测试体系。请仔细分析这张人物照片。

【第一步：五维度评估】
1. **色调 (Temperature)**：皮肤底色是偏暖（黄调）还是偏冷（蓝/粉调），给出 0-100 的分数（0=极冷，100=极暖）
2. **明度 (Value)**：整体色彩的深浅程度，给出 0-100 的分数（0=极深，100=极浅）
3. **彩度 (Chroma)**：色彩的饱和度、鲜艳程度，给出 0-100 的分数（0=极低饱和，100=极高饱和）
4. **清浊 (Clarity)**：色彩是清透干净还是带有灰色调的柔雾感，给出 0-100 的分数（0=极浊，100=极清）
5. **对比度 (Contrast)**：毛发、眼球与肤色之间的明暗反差，给出 0-100 的分数（0=极低对比，100=极高对比）

【第二步：部位色号分析】
请仔细识别并提供以下6个部位的颜色色号（十六进制格式 #RRGGBB）：
1. 前额
2. 脸颊
3. 颈部/胸口
4. 自然发色
5. 瞳孔颜色
6. 唇色

【第三步：四季16型分类】
根据以上分析，将此人归类到以下「四季16型」中的一种：
- **春季型 (spring)**：clear_spring（净春型）、light_spring（浅春型）、soft_spring（柔春型）、bright_spring（亮春型）
- **夏季型 (summer)**：light_summer（浅夏型）、soft_summer（柔夏型）、bright_summer（亮夏型）、deep_summer（深夏型）
- **秋季型 (autumn)**：soft_autumn（柔秋型）、bright_autumn（亮秋型）、deep_autumn（深秋型）、light_autumn（浅秋型）
- **冬季型 (winter)**：soft_winter（柔冬型）、bright_winter（亮冬型）、deep_winter（深冬型）、clear_winter（净冬型）

【第四步：详细美学建议】
1. **推荐色与避雷色**：请严格提供 **8个**「最适合的推荐色」和 **4个**「应避开的雷区色」。
2. **色彩时尚搭配建议**：结合韩国色彩测试理论，提供日常、职场、约会等场合的具体搭配组合
3. **明星参考**：列举2-3位同色型的中韩明星，说明她们的穿搭风格特点
4. **饰品颜色建议**：金属颜色（金色/银色）、珍珠颜色、宝石选择等
5. **口红腮红妆容建议**：推荐具体品牌和色号

【输出要求（极其重要，必须严格遵守）】
1. 只能返回 JSON，禁止返回任何自然语言说明、标题、Markdown 代码块。
2. JSON 的根对象必须严格符合下面 TypeScript 接口定义（字段名、嵌套结构完全一致）：

interface BodyPartColor {
  part: string;   // 部位名称，如「前额」「脸颊」
  color: string;  // 颜色十六进制色号，例如 "#FFE0CC"
}

interface ColorRecommendation {
  name: string;        // 色彩名称
  hex: string;         // 颜色十六进制色号
  description: string; // 适合的原因或搭配说明
}

interface AnalysisResult {
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  subtype: string; // 例如 "clear_spring"
  season_display_name?: string; // 例如 "净春型"
  temperature: number;
  value_score: number;
  chroma: number;
  clarity: number;
  contrast: number;
  body_part_colors: BodyPartColor[];
  recommended_colors: ColorRecommendation[];
  avoid_colors: ColorRecommendation[];
  detailed_styling_tips: string;
  makeup_tips: string;
  styling_tips: string;
  star_reference?: string;
  accessories_tips?: string;
}

3. 所有必填字段必须给出合法值：
   - season 必须在 "spring" | "summer" | "autumn" | "winter" 之中。
   - temperature、value_score、chroma、clarity、contrast 必须是 0-100 之间的数字。
   - body_part_colors 必须是长度为 6 的数组，且每个 part 为对应部位中文名称。
   - recommended_colors 必须有 8 个元素，avoid_colors 必须有 4 个元素。
4. 输出时不要使用多余字段，不要改变字段名。

5. 最终返回示例（只是一种参考，你需要根据实际人物照片填写具体内容）：
{
  "season": "spring",
  "subtype": "clear_spring",
  "season_display_name": "净春型",
  "temperature": 72,
  "value_score": 65,
  "chroma": 80,
  "clarity": 78,
  "contrast": 60,
  "body_part_colors": [
    { "part": "前额", "color": "#F4D3C2" },
    { "part": "脸颊", "color": "#F7C0AF" },
    { "part": "颈部/胸口", "color": "#EFC9B8" },
    { "part": "自然发色", "color": "#5D3A28" },
    { "part": "瞳孔颜色", "color": "#3B2A1D" },
    { "part": "唇色", "color": "#D6766A" }
  ],
  "recommended_colors": [
    { "name": "蜜桃珊瑚", "hex": "#FF8577", "description": "..." },
    { "name": "暖杏奶油", "hex": "#FBD8A5", "description": "..." },
    { "name": "浅柠檬黄", "hex": "#FFE27A", "description": "..." },
    { "name": "明亮薄荷绿", "hex": "#7FE0C2", "description": "..." },
    { "name": "清透天蓝", "hex": "#6EC8FF", "description": "..." },
    { "name": "蜜瓜绿", "hex": "#B8E986", "description": "..." },
    { "name": "暖米白", "hex": "#F5E9D8", "description": "..." },
    { "name": "蜂蜜焦糖", "hex": "#D1893B", "description": "..." }
  ],
  "avoid_colors": [
    { "name": "冷灰紫", "hex": "#8A7AAE", "description": "..." },
    { "name": "脏橄榄绿", "hex": "#6A6B3B", "description": "..." },
    { "name": "烟熏玫瑰色", "hex": "#A0676E", "description": "..." },
    { "name": "冷调深酒红", "hex": "#4C1824", "description": "..." }
  ],
  "detailed_styling_tips": "...",
  "makeup_tips": "...",
  "styling_tips": "...",
  "star_reference": "...",
  "accessories_tips": "..."
}
`;

export const analyzeImage = async (base64Image: string): Promise<AnalysisResult> => {
  if (!process.env.GEMINI_API_KEY && !process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  try {
    // 使用与「提取颜色」工具相同的 /api/v3/chat/completions 接口，而不是 Gemini SDK
    const imageDataUrl = `data:image/jpeg;base64,${base64Image}`;

    const response = await fetch("https://ark.cn-beijing.volces.com/api/v3/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GEMINI_API_KEY || process.env.API_KEY}`,
      },
      body: JSON.stringify({
        model: "ernie-4.5-turbo-vl-latest",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: SYSTEM_PROMPT,
              },
              {
                type: "image_url",
                image_url: {
                  url: imageDataUrl,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: `HTTP error! Status: ${response.status}`,
      }));
      throw new Error(errorData.error?.message || `HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();

    // 兼容不同返回结构，提取文本内容
    let content = data.choices?.[0]?.message?.content || "";

    if (!content) {
      throw new Error("Empty content from AI response");
    }

    if (typeof content !== "string") {
      if (Array.isArray(content)) {
        content = content.map((c: any) => c?.text || c?.content || "").join("\n");
      } else {
        content = String(content);
      }
    }

    let cleaned = content.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```json\s*/i, "");
      cleaned = cleaned.replace(/^```\s*/i, "");
      cleaned = cleaned.replace(/\s*```$/, "");
    }

    const result = JSON.parse(cleaned) as AnalysisResult;
    return result;
  } catch (error) {
    console.error("Analysis Error (via /api/v3/chat/completions):", error);
    throw error;
  }
};