import React, { useState, useEffect } from "react";
import { X, Volume2, CheckCircle2, Circle, ChevronLeft, ChevronRight, RotateCw, Lightbulb, Sparkles, BookOpen } from "lucide-react";
import { VocabItem } from "../types";
import { speakEnglish } from "../utils/speech";

interface FlashcardModalProps {
  isOpen: boolean;
  onClose: () => void;
  vocabList: VocabItem[];
  onToggleMemorized: (id: string) => void;
}

export const FlashcardModal: React.FC<FlashcardModalProps> = ({
  isOpen,
  onClose,
  vocabList,
  onToggleMemorized,
}) => {
  const [cards, setCards] = useState<VocabItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (vocabList.length > 0) {
      setCards([...vocabList]);
      setCurrentIndex(0);
      setIsFlipped(false);
    }
  }, [vocabList, isOpen]);

  if (!isOpen || cards.length === 0) return null;

  const currentCard = cards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    const shuffled = [...cards].sort(() => 0.5 - Math.random());
    setCards(shuffled);
    setCurrentIndex(0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-indigo-100 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative flex flex-col">
        {/* Top Header Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
              플래시카드 학습 모드
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {currentIndex + 1} / {cards.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShuffle}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all text-xs font-semibold flex items-center gap-1 cursor-pointer"
              title="카드 섞기"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">섞기</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-600 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* The Card container with Flip Action */}
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className="min-h-[280px] sm:min-h-[320px] bg-gradient-to-b from-indigo-50/70 via-white to-purple-50/50 border-2 border-indigo-200/80 hover:border-indigo-400 rounded-3xl p-6 sm:p-8 cursor-pointer flex flex-col justify-between shadow-md transition-all duration-300 relative select-none"
        >
          {/* Flip indicator badge */}
          <div className="absolute top-4 right-4">
            <span className="text-[10px] font-bold text-indigo-600 bg-white/90 border border-indigo-100 px-2.5 py-1 rounded-full shadow-2xs">
              {isFlipped ? "앞면 보기 🔄" : "카드 뒤집기 🔄"}
            </span>
          </div>

          {!isFlipped ? (
            /* FRONT OF CARD (English Word + Audio + Tip Preview) */
            <div className="my-auto space-y-4 text-center">
              <div className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-semibold">
                {currentCard.partOfSpeech} • {currentCard.difficulty}
              </div>

              <div>
                <h2 className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight">
                  {currentCard.word}
                </h2>
                <p className="text-slate-500 font-mono text-sm mt-1">
                  {currentCard.phonetic}
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakEnglish(currentCard.word);
                  }}
                  className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>발음 듣기</span>
                </button>
              </div>

              <p className="text-xs text-indigo-500 font-medium pt-3">
                💡 카드를 클릭하면 뜻과 AI 기억 팁이 나타납니다.
              </p>
            </div>
          ) : (
            /* BACK OF CARD (Korean Meaning + Memory Tip + Example) */
            <div className="my-auto space-y-4 text-left">
              {/* Meanings */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  한글 뜻
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {currentCard.meanings.map((m, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-base shadow-2xs"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              {/* Memory Tip */}
              <div className="p-3.5 bg-amber-50 border border-amber-200/80 rounded-2xl text-amber-900 text-xs sm:text-sm font-semibold">
                <div className="flex items-center gap-1.5 text-amber-700 text-[11px] font-bold uppercase mb-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  <span>AI 연상 기억 팁</span>
                </div>
                <p>{currentCard.memoryTip}</p>
              </div>

              {/* Example sentence */}
              {currentCard.examples.length > 0 && (
                <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-indigo-500" /> 예문
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglish(currentCard.examples[0].en);
                      }}
                      className="text-slate-400 hover:text-indigo-600"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-800">
                    {currentCard.examples[0].en}
                  </p>
                  <p className="text-xs text-indigo-600 font-medium">
                    {currentCard.examples[0].kr}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Navigation & Memorized Toggle */}
        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            onClick={handlePrev}
            className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all flex items-center gap-1 cursor-pointer text-xs"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>이전</span>
          </button>

          <button
            onClick={() => onToggleMemorized(currentCard.id)}
            className={`px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
              currentCard.isMemorized
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : "bg-amber-100 text-amber-800 border border-amber-300"
            }`}
          >
            {currentCard.isMemorized ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>암기 완료</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4 text-amber-600" />
                <span>미암기</span>
              </>
            )}
          </button>

          <button
            onClick={handleNext}
            className="p-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all flex items-center gap-1 cursor-pointer text-xs shadow-md shadow-indigo-100"
          >
            <span>다음</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
