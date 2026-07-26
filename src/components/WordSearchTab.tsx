import React, { useState } from "react";
import { Search, Volume2, Bookmark, Check, Sparkles, Lightbulb, BookOpen, ArrowRight, RefreshCw, Layers } from "lucide-react";
import { VocabItem } from "../types";
import { speakEnglish } from "../utils/speech";

interface WordSearchTabProps {
  onSaveVocab: (item: VocabItem) => void;
  savedVocabList: VocabItem[];
  onNavigateToQuiz?: () => void;
  onNavigateToList?: () => void;
}

const QUICK_RECOMMENDATIONS = [
  "reluctant",
  "persevere",
  "meticulous",
  "inevitable",
  "ubiquitous",
  "ambiguous",
  "vulnerable",
  "subtle",
];

export const WordSearchTab: React.FC<WordSearchTabProps> = ({
  onSaveVocab,
  savedVocabList,
  onNavigateToQuiz,
  onNavigateToList,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedWord, setGeneratedWord] = useState<VocabItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Check if word is already saved in My Vocabulary
  const isAlreadySaved = generatedWord
    ? savedVocabList.some((v) => v.word.toLowerCase() === generatedWord.word.toLowerCase())
    : false;

  const handleSearch = async (wordToSearch?: string) => {
    const target = (wordToSearch || searchTerm).trim();
    if (!target) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/vocab/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: target }),
      });

      if (!res.ok) {
        throw new Error("서버 응답 오류");
      }

      const data = await res.json();
      
      const newVocabItem: VocabItem = {
        id: `vocab_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        word: data.word || target,
        phonetic: data.phonetic || `/${target}/`,
        partOfSpeech: data.partOfSpeech || "단어",
        meanings: Array.isArray(data.meanings) ? data.meanings : [data.meanings || "의미"],
        examples: Array.isArray(data.examples) ? data.examples : [],
        memoryTip: data.memoryTip || "💡 단어의 오디오 발음을 듣고 문장 속 의미를 반복 연습해보세요!",
        synonyms: Array.isArray(data.synonyms) ? data.synonyms : [],
        antonyms: Array.isArray(data.antonyms) ? data.antonyms : [],
        difficulty: data.difficulty || "고등 필수",
        isMemorized: false,
        createdAt: new Date().toISOString(),
      };

      setGeneratedWord(newVocabItem);
    } catch (err) {
      console.error(err);
      setErrorMsg("단어 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickClick = (word: string) => {
    setSearchTerm(word);
    handleSearch(word);
  };

  const handleSave = () => {
    if (!generatedWord) return;
    onSaveVocab(generatedWord);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Banner / Intro Box */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100/80 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 맞춤형 어원 & 연상학습</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight mb-2">
            외우기 힘든 영단어, AI 연상 팁으로 한 번에!
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            고등학생 수준에 맞춘 <strong>쉬운 한글 뜻</strong>, <strong>수능 스타일 예문 2개</strong>, 그리고 한 번 보면 안 잊혀지는 <strong>AI 연상 기억 팁(비유/어원)</strong>을 자동 생성합니다.
          </p>
        </div>

        {/* Search Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="mt-6 flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-indigo-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="search-word-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="궁금한 영단어나 숙어를 입력하세요 (예: reluctant, persevere)"
              className="w-full bg-white text-slate-800 placeholder-slate-400 pl-12 pr-4 py-3.5 rounded-2xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base shadow-sm transition-all"
            />
          </div>
          <button
            id="search-submit-btn"
            type="submit"
            disabled={loading || !searchTerm.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold px-6 py-3.5 rounded-2xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>분석 중...</span>
              </>
            ) : (
              <>
                <span>AI 생성</span>
                <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Suggestion Chips */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            🔥 고등 필수 추천:
          </span>
          {QUICK_RECOMMENDATIONS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => handleQuickClick(word)}
              className="text-xs px-2.5 py-1 rounded-xl bg-white/80 hover:bg-white text-indigo-700 border border-indigo-100 hover:border-indigo-300 font-medium transition-all cursor-pointer shadow-2xs"
            >
              {word}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-xs underline font-semibold">
            닫기
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white border border-indigo-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-8 bg-indigo-100 rounded-lg w-48" />
            <div className="h-6 bg-slate-100 rounded-full w-24" />
          </div>
          <div className="h-6 bg-amber-100/80 rounded-xl w-3/4" />
          <div className="p-5 bg-indigo-50/50 rounded-2xl space-y-3">
            <div className="h-4 bg-indigo-200/60 rounded-md w-1/4" />
            <div className="h-4 bg-indigo-100/60 rounded-md w-full" />
            <div className="h-4 bg-indigo-100/60 rounded-md w-5/6" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded-md w-1/3" />
            <div className="h-16 bg-slate-100 rounded-xl w-full" />
            <div className="h-16 bg-slate-100 rounded-xl w-full" />
          </div>
        </div>
      )}

      {/* Generated Word Card (Pastel Card News Style) */}
      {!loading && generatedWord && (
        <div className="bg-white border border-indigo-100 rounded-3xl shadow-md overflow-hidden transition-all duration-300">
          {/* Card Top Accent Bar */}
          <div className="h-2.5 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400" />

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header: Word & Pronunciation & Badges */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">
                    {generatedWord.word}
                  </h3>
                  <button
                    onClick={() => speakEnglish(generatedWord.word)}
                    title="발음 듣기"
                    className="p-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-all cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-sm">
                  <span className="font-mono bg-slate-100 px-2.5 py-0.5 rounded-md font-medium text-slate-600">
                    {generatedWord.phonetic}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold text-xs">
                    {generatedWord.partOfSpeech}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  {generatedWord.difficulty}
                </span>
              </div>
            </div>

            {/* Meanings */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                쉬운 한글 뜻
              </span>
              <div className="flex flex-wrap gap-2">
                {generatedWord.meanings.map((m, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 rounded-2xl bg-indigo-50 text-indigo-900 font-bold text-base sm:text-lg border border-indigo-100/80 shadow-2xs"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Memory Tip (AI Associative Tip) - Highlighted Pastel Box */}
            <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/80 to-amber-100/50 border border-amber-200/80 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-400 text-white shrink-0 shadow-xs">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase text-amber-800 tracking-wider flex items-center gap-1.5">
                    <span>AI 연상 기억 팁 (어원 & 비유)</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  </h4>
                  <p className="text-sm sm:text-base font-semibold text-amber-950 leading-relaxed pt-0.5">
                    {generatedWord.memoryTip}
                  </p>
                </div>
              </div>
            </div>

            {/* High School Example Sentences */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  고등학생 맞춤 예문 (2개)
                </span>
              </div>

              <div className="space-y-3">
                {generatedWord.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50/90 border border-slate-100 rounded-2xl space-y-1.5 hover:border-indigo-200 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm sm:text-base font-medium text-slate-800 leading-snug">
                        {ex.en}
                      </p>
                      <button
                        onClick={() => speakEnglish(ex.en)}
                        title="예문 발음 듣기"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white transition-all shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-indigo-600 font-medium">
                      {ex.kr}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Synonyms and Antonyms */}
            {(generatedWord.synonyms.length > 0 || generatedWord.antonyms.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                {generatedWord.synonyms.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                      유의어 (Synonyms)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {generatedWord.synonyms.map((syn) => (
                        <span
                          key={syn}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-100"
                        >
                          {syn}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {generatedWord.antonyms.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                      반의어 (Antonyms)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {generatedWord.antonyms.map((ant) => (
                        <span
                          key={ant}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium border border-rose-100"
                        >
                          {ant}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                id="save-to-vocab-btn"
                onClick={handleSave}
                disabled={isAlreadySaved}
                className={`w-full sm:w-auto px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer ${
                  isAlreadySaved
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-none cursor-default"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 active:scale-98"
                }`}
              >
                {isAlreadySaved ? (
                  <>
                    <Check className="w-5 h-5 text-emerald-600" />
                    <span>내 단어장에 저장됨</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-5 h-5" />
                    <span>내 단어장에 저장하기</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {onNavigateToList && (
                  <button
                    onClick={onNavigateToList}
                    className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Layers className="w-4 h-4" />
                    <span>내 단어장 목록 보기</span>
                  </button>
                )}
                {onNavigateToQuiz && (
                  <button
                    onClick={onNavigateToQuiz}
                    className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>복습 퀴즈로 풀기</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
