import React, { useEffect } from 'react';
import { AnalysisResult, ColorRecommendation, BodyPartColor } from '../types';
import RadarChartComponent from './RadarChartComponent';

interface Props {
  result: AnalysisResult;
  userImage: string;
  onReset: () => void;
}

const SeasonBadge: React.FC<{ season: string }> = ({ season }) => {
  const colors = {
    spring: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    summer: 'bg-blue-100 text-blue-700 border-blue-300',
    autumn: 'bg-orange-100 text-orange-700 border-orange-300',
    winter: 'bg-purple-100 text-purple-700 border-purple-300',
  };
  const bgClass = colors[season as keyof typeof colors] || colors.spring;

  const icons = {
    spring: '🌷',
    summer: '🍉',
    autumn: '🍁',
    winter: '❄️',
  };

  const seasonText = {
    spring: '春季型',
    summer: '夏季型',
    autumn: '秋季型',
    winter: '冬季型',
  } as const;

  return (
    <span className={`px-4 py-1 rounded-full border text-sm font-bold flex items-center gap-2 ${bgClass}`}>
      {icons[season as keyof typeof icons]} {(seasonText as any)[season] || season}
    </span>
  );
};

const subtypeText: Record<string, string> = {
  // Spring
  clear_spring: '净春型',
  light_spring: '浅春型',
  soft_spring: '柔春型',
  bright_spring: '亮春型',
  // Summer
  light_summer: '浅夏型',
  soft_summer: '柔夏型',
  bright_summer: '亮夏型',
  deep_summer: '深夏型',
  // Autumn
  soft_autumn: '柔秋型',
  bright_autumn: '亮秋型',
  deep_autumn: '深秋型',
  light_autumn: '浅秋型',
  // Winter
  soft_winter: '柔冬型',
  bright_winter: '亮冬型',
  deep_winter: '深冬型',
  clear_winter: '净冬型',
};

const getDisplaySubtype = (result: AnalysisResult) => {
  // 优先使用 AI 返回的中文名（若有）
  if (result.season_display_name && result.season_display_name.trim()) {
    return result.season_display_name.trim();
  }
  // 否则用前端映射兜底
  if (result.subtype && subtypeText[result.subtype]) {
    return subtypeText[result.subtype];
  }
  return result.subtype || '';
};

const ColorSwatch: React.FC<{ color: string; label: string; subLabel?: string }> = ({ color, label, subLabel }) => (
  <div className="flex flex-col items-center gap-2">
    <div 
      className="w-16 h-16 rounded-full shadow-md border-2 border-white" 
      style={{ backgroundColor: color }}
    />
    <div className="text-center">
      <p className="text-xs font-medium text-gray-700">{label}</p>
      {subLabel && <p className="text-[10px] text-gray-400 uppercase">{subLabel}</p>}
    </div>
  </div>
);

const PaletteCard: React.FC<{ title: string; items: ColorRecommendation[]; type: 'recommend' | 'avoid' }> = ({ title, items, type }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
    <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${type === 'recommend' ? 'text-gray-800' : 'text-gray-800'}`}>
       {type === 'recommend' ? '✨ 最适合的推荐色' : '⚠️ 应避开的雷区色'}
    </h3>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {items.map((item, idx) => (
        <div key={idx} className="flex flex-col items-center gap-2">
            <div 
                className="w-20 h-20 rounded-full shadow-inner border border-gray-100"
                style={{ backgroundColor: item.hex }}
            ></div>
            <div className="text-center">
                <p className="text-sm font-medium text-gray-700">{item.name}</p>
                <p className="text-xs text-gray-400 uppercase tracking-wider font-mono">{item.hex}</p>
            </div>
        </div>
      ))}
    </div>
  </div>
);

const ProgressBar: React.FC<{ label: string; value: number; leftLabel: string; rightLabel: string }> = ({ label, value, leftLabel, rightLabel }) => (
  <div className="mb-6">
    <div className="flex justify-between items-end mb-2">
        <span className="font-bold text-gray-700 text-sm">{label} <span className="text-xs font-normal text-gray-500">({leftLabel}/{rightLabel})</span></span>
        <span className="text-xl font-bold text-gray-900">{value}</span>
    </div>
    <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden relative">
      <div 
        className="h-full bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${value}%` }}
      />
    </div>
    <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
    </div>
  </div>
);

const ResultView: React.FC<Props> = ({ result, userImage, onReset }) => {
  
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-20 pt-8 animate-fade-in">
      
      {/* 1. Header Section */}
      <div className="bg-white rounded-[2rem] shadow-xl p-8 mb-8 text-center relative overflow-hidden border border-yellow-50/50">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300"></div>
        
        <div className="relative inline-block mb-6">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-white shadow-lg mx-auto">
                <img src={userImage} alt="User" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
                <SeasonBadge season={result.season} />
            </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-2 mt-4">{getDisplaySubtype(result)}</h1>
        <p className="text-gray-500 italic font-light font-serif mb-6">
          "{result.season === 'spring' ? '你如同春日里的第一缕阳光，温暖而明媚' :
            result.season === 'summer' ? '你如同夏日雨后的荷塘，清爽而柔和' :
            result.season === 'autumn' ? '你如同秋日午后的麦田，醇厚而丰富' :
            '你如同冬日雪原的松柏，纯粹而冷艳'}"
        </p>

        {/* Five Dimensions Summary Icons */}
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
             {['明亮', '温暖', '清透', '鲜艳'].map(tag => (
                 <span key={tag} className="px-3 py-1 bg-yellow-400 text-white text-xs rounded-full font-bold shadow-sm">{tag}</span>
             ))}
        </div>

        {/* Text Analysis Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left bg-gray-50 p-6 rounded-xl">
            <div className="flex gap-3">
                <span className="text-xl">🌸</span>
                <div>
                    <h4 className="font-bold text-gray-800 text-sm">肤色</h4>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        {result.temperature > 50 ? '肤色基调偏暖，在自然光下呈现出温暖的蜜桃色或金色，散发健康光泽。' : '肤色基调偏冷，具有玫瑰色或青色的底调，呈现出清透的粉白感。'}
                    </p>
                </div>
            </div>
            <div className="flex gap-3">
                <span className="text-xl">👁️</span>
                <div>
                    <h4 className="font-bold text-gray-800 text-sm">瞳孔</h4>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        {result.contrast > 60 ? '瞳色深邃明亮，眼白与瞳孔边界清晰，具有强烈的对比度和神采。' : '瞳色柔和朦胧，眼白与瞳孔边界柔和，具有温柔的透明感和亲和力。'}
                    </p>
                </div>
            </div>
        </div>
      </div>

      {/* 2. Body Part Analysis */}
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-800 text-center mb-2">部位色号分析</h2>
        <p className="text-xs text-gray-400 text-center mb-8">AI 识别您各部位的精准色号</p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-4 justify-items-center">
            {result.body_part_colors.map((part, idx) => (
                <ColorSwatch key={idx} color={part.color} label={part.part} subLabel={part.color} />
            ))}
        </div>
      </div>

      {/* 3. Color Dimensions (Bars & Radar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">色彩维度分析</h2>
            <ProgressBar label="色调 (冷暖倾向)" value={result.temperature} leftLabel="冷色调" rightLabel="暖色调" />
            <ProgressBar label="明度 (深浅程度)" value={result.value_score} leftLabel="深色系" rightLabel="浅色系" />
            <ProgressBar label="彩度 (饱和程度)" value={result.chroma} leftLabel="低饱和" rightLabel="高饱和" />
            <ProgressBar label="清浊 (清透程度)" value={result.clarity} leftLabel="柔雾感" rightLabel="清透感" />
            <ProgressBar label="对比度 (明暗反差)" value={result.contrast} leftLabel="低对比" rightLabel="高对比" />
          </div>
          <RadarChartComponent data={result} />
      </div>

      {/* 4. Recommendations */}
      <div className="space-y-8 mb-8">
          <PaletteCard title="最适合的推荐色" items={result.recommended_colors} type="recommend" />
          <PaletteCard title="应避开的雷区色" items={result.avoid_colors} type="avoid" />
      </div>

      {/* 5. Detailed Advice */}
      <div className="bg-amber-50 rounded-2xl p-8 border border-amber-100 shadow-sm space-y-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">美学建议</h2>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-lg text-amber-600 mb-3 flex items-center gap-2">
                🎨 色彩时尚搭配建议
            </h3>
            <p className="text-gray-700 text-sm leading-7 whitespace-pre-line">{result.detailed_styling_tips}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
             <h3 className="font-bold text-lg text-amber-600 mb-3 flex items-center gap-2">
                ⭐ 明星参考
            </h3>
             <p className="text-gray-700 text-sm leading-7 whitespace-pre-line">
                 {result.star_reference || "该色型通常具有鲜明的个人特色，参考同类型明星的穿搭能更快找到灵感。"}
             </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
             <h3 className="font-bold text-lg text-amber-600 mb-3 flex items-center gap-2">
                💎 饰品颜色建议
            </h3>
             <p className="text-gray-700 text-sm leading-7 whitespace-pre-line">
                 {result.accessories_tips || "选择与肤色色调一致的金属颜色能增加和谐感。"}
             </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
             <h3 className="font-bold text-lg text-amber-600 mb-3 flex items-center gap-2">
                💋 口红腮红妆容建议
            </h3>
             <p className="text-gray-700 text-sm leading-7 whitespace-pre-line">{result.makeup_tips}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
             <h3 className="font-bold text-lg text-amber-600 mb-3 flex items-center gap-2">
                👗 穿搭风格
            </h3>
             <p className="text-gray-700 text-sm leading-7 whitespace-pre-line">{result.styling_tips}</p>
          </div>
      </div>

      <div className="text-center mt-12">
        <button 
            onClick={onReset}
            className="bg-amber-400 hover:bg-amber-500 text-white text-lg font-bold py-4 px-12 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95 flex items-center gap-2 mx-auto"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            重新测试
        </button>
        <p className="text-gray-400 text-xs mt-4">© 2025 ColorScan 16 · 原创保护</p>
      </div>

    </div>
  );
};

export default ResultView;