import React, { useState } from "react";
import { Sparkles, Target, BookOpen, Plus, Check, ArrowRight, Volume2 } from "lucide-react";
import { PRESET_THEMES } from "../data/initialVocab";
import { VocabItem } from "../types";
import { speakEnglish } from "../utils/speech";

interface PresetThemesTabProps {
  onSaveVocab: (item: VocabItem) => void;
  savedVocabList: VocabItem[];
}

export const PresetThemesTab: React.FC<PresetThemesTabProps> = ({
  onSaveVocab,
  savedVocabList,
}) => {
  const [selectedThemeIdx, setSelectedThemeIdx] = useState(0);

  const currentTheme = PRESET_THEMES[selectedThemeIdx];

  const isWordSaved = (wordStr: string) => {
    return savedVocabList.some((v) => v.word.toLowerCase() === wordStr.toLowerCase());
  };

  const handleAddPresetWord = (wordObj: any) => {
    const newItem: VocabItem = {
      id: `vocab_preset_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      word: wordObj.word,
      phonetic: `/${wordObj.word}/`,
      partOfSpeech: "수능어휘",
      meanings: wordObj.meanings,
      examples: [
        {
          en: `Understanding the word '${wordObj.word}' is essential in high school English.`,
          kr: `'${wordObj.word}'라는 단어를 이해하는 것은 고등학교 영어에서 필수적이다.`,
        },
      ],
      memoryTip: wordObj.memoryTip || "💡 어원과 예문으로 기억해보세요!",
      synonyms: [],
      antonyms: [],
      difficulty: wordObj.difficulty || "수능필수",
      isMemorized: false,
      createdAt: new Date().toISOString(),
    };

    onSaveVocab(newItem);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-pink-50 border border-purple-100 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>고등 수능 & EBS 연계 추천</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight mb-2">
            테마별 필수 수능 영단어
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            수능 출제 빈도가 가장 높은 어휘부터 오답률 높은 유사철자까지 테마별로 엄선된 단어를 클릭 한 번으로 내 단어장에 추가해보세요!
          </p>
        </div>

        {/* Theme Select Pills */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {PRESET_THEMES.map((theme, idx) => {
            const isSelected = selectedThemeIdx === idx;
            return (
              <button
                key={theme.title}
                onClick={() => setSelectedThemeIdx(idx)}
                className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                    : "bg-white/80 hover:bg-white text-slate-700 border border-purple-100"
                }`}
              >
                <span>{theme.title}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${isSelected ? "bg-purple-800 text-purple-100" : "bg-purple-50 text-purple-700"}`}>
                  {theme.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Theme Details Box */}
      <div className="bg-white border border-purple-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-slate-800">
              {currentTheme.title}
            </h3>
            <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
              {currentTheme.badge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {currentTheme.description}
          </p>
        </div>

        {/* Word Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentTheme.words.map((w) => {
            const saved = isWordSaved(w.word);

            return (
              <div
                key={w.word}
                className="p-5 bg-slate-50/80 border border-slate-100 hover:border-purple-200 rounded-2xl space-y-3 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="text-xl font-bold text-slate-800">
                        {w.word}
                      </strong>
                      <button
                        onClick={() => speakEnglish(w.word)}
                        className="text-purple-600 hover:text-purple-800 p-1 rounded-lg hover:bg-white cursor-pointer"
                        title="발음 듣기"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="text-[10px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-md">
                      {w.difficulty}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {w.meanings.map((m, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-lg bg-purple-50 text-purple-900 font-bold text-xs"
                      >
                        {m}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-amber-800 bg-amber-50/80 border border-amber-100/80 p-2.5 rounded-xl font-medium mt-3">
                    {w.memoryTip}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex justify-end">
                  <button
                    onClick={() => handleAddPresetWord(w)}
                    disabled={saved}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                      saved
                        ? "bg-emerald-100 text-emerald-800 cursor-default"
                        : "bg-purple-600 hover:bg-purple-700 text-white shadow-xs"
                    }`}
                  >
                    {saved ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>저장됨</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>내 단어장에 추가</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
