import React, { useState } from "react";
import { BrainCircuit, Sparkles, CheckCircle2, XCircle, RotateCcw, ArrowRight, Award, Lightbulb, RefreshCw, Layers } from "lucide-react";
import { VocabItem, QuizQuestion, QuizUserAnswer } from "../types";

interface QuizTabProps {
  vocabList: VocabItem[];
  onBatchMarkMemorized: (wordIds: string[]) => void;
  onNavigateToSearch: () => void;
}

export const QuizTab: React.FC<QuizTabProps> = ({
  vocabList,
  onBatchMarkMemorized,
  onNavigateToSearch,
}) => {
  const [loading, setLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<QuizUserAnswer[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);

  // Filter unmemorized words
  const unmemorized = vocabList.filter((v) => !v.isMemorized);

  const handleGenerateQuiz = async () => {
    setLoading(true);
    setQuizQuestions(null);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setUserAnswers([]);
    setQuizFinished(false);

    try {
      // Pick 5 words (prefer unmemorized, fill from all saved if needed)
      let pool = [...unmemorized];
      if (pool.length < 5) {
        const remaining = vocabList.filter((v) => v.isMemorized);
        pool = [...pool, ...remaining];
      }

      // Shuffle pool and slice 5
      const selectedWords = pool.sort(() => 0.5 - Math.random()).slice(0, 5);

      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words: selectedWords }),
      });

      if (!res.ok) {
        throw new Error("퀴즈 생성 에러");
      }

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setQuizQuestions(data.questions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !quizQuestions) return; // Prevent double selection
    setSelectedOption(idx);

    const currentQ = quizQuestions[currentQuestionIdx];
    const isCorrect = idx === currentQ.correctIndex;

    const answerRecord: QuizUserAnswer = {
      question: currentQ,
      selectedIndex: idx,
      isCorrect,
    };

    setUserAnswers((prev) => [...prev, answerRecord]);
  };

  const handleNextQuestion = () => {
    if (!quizQuestions) return;
    if (currentQuestionIdx + 1 < quizQuestions.length) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  };

  // Correct word list for batch marking
  const correctWordsToMark = userAnswers
    .filter((a) => a.isCorrect)
    .map((a) => a.question.word);

  const matchedVocabIdsToMark = vocabList
    .filter((v) => correctWordsToMark.some((cw) => cw.toLowerCase() === v.word.toLowerCase()))
    .map((v) => v.id);

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Quiz Intro / Setup Screen */}
      {!loading && !quizQuestions && !quizFinished && (
        <div className="bg-white border border-indigo-100 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-purple-500 via-indigo-500 to-pink-400 text-white flex items-center justify-center mx-auto shadow-lg shadow-purple-100">
            <BrainCircuit className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 4지선다 복습 퀴즈</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              미암기 단어 AI 맞춤 퀴즈
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
              저장된 단어 중 <strong>미암기 단어 5개</strong>를 추출하여 AI가 수능 문제 스타일의 4지선다 복습 퀴즈를 생성합니다.
            </p>
          </div>

          {/* Unmemorized status banner */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl max-w-sm mx-auto flex items-center justify-between text-xs sm:text-sm">
            <span className="text-slate-600 font-medium">현재 미암기 단어:</span>
            <span className="font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              {unmemorized.length}개
            </span>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            {vocabList.length === 0 ? (
              <button
                onClick={onNavigateToSearch}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md cursor-pointer"
              >
                단어 검색에서 단어 추가하기
              </button>
            ) : (
              <button
                onClick={handleGenerateQuiz}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>AI 퀴즈 생성하기 (5문항)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white border border-indigo-100 rounded-3xl p-10 shadow-xs text-center space-y-4">
          <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <h3 className="text-xl font-bold text-slate-800">AI가 맞춤 퀴즈를 출제하는 중입니다...</h3>
          <p className="text-xs text-slate-500">
            고등 수능 문맥과 매력적인 오답을 조합하여 퀴즈를 생성하고 있습니다.
          </p>
        </div>
      )}

      {/* Active Quiz View */}
      {!loading && quizQuestions && !quizFinished && (
        <div className="bg-white border border-indigo-100 rounded-3xl shadow-md overflow-hidden space-y-6 p-6 sm:p-8">
          {/* Progress Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
                Q{currentQuestionIdx + 1}
              </span>
              <span className="text-xs font-bold text-slate-500">
                {currentQuestionIdx + 1} / {quizQuestions.length} 문제
              </span>
            </div>

            <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{
                  width: `${((currentQuestionIdx + 1) / quizQuestions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Question Box */}
          <div className="space-y-4">
            <div className="p-5 bg-gradient-to-r from-indigo-50/70 to-purple-50/70 border border-indigo-100 rounded-2xl">
              <span className="text-[11px] font-bold uppercase text-indigo-500 block mb-1">
                어휘: {quizQuestions[currentQuestionIdx].word}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 leading-snug">
                {quizQuestions[currentQuestionIdx].question}
              </h3>
            </div>

            {/* 4 Options Buttons */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {quizQuestions[currentQuestionIdx].options.map((optionText, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectIndex =
                  idx === quizQuestions[currentQuestionIdx].correctIndex;
                const hasAnswered = selectedOption !== null;

                let optionStyle =
                  "bg-slate-50 hover:bg-slate-100/90 border-slate-200 text-slate-800";

                if (hasAnswered) {
                  if (isCorrectIndex) {
                    optionStyle =
                      "bg-emerald-500 border-emerald-600 text-white font-bold shadow-md";
                  } else if (isSelected && !isCorrectIndex) {
                    optionStyle =
                      "bg-rose-500 border-rose-600 text-white font-bold shadow-md";
                  } else {
                    optionStyle = "bg-slate-50 border-slate-100 text-slate-400 opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={hasAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full p-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-xl bg-white/30 flex items-center justify-center text-xs font-bold shrink-0">
                        {["①", "②", "③", "④"][idx]}
                      </span>
                      <span>{optionText}</span>
                    </div>

                    {hasAnswered && isCorrectIndex && (
                      <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                    )}
                    {hasAnswered && isSelected && !isCorrectIndex && (
                      <XCircle className="w-5 h-5 text-white shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Next Button (Shows after option selected) */}
            {selectedOption !== null && (
              <div className="space-y-4 pt-2 animate-fadeIn">
                <div
                  className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-1 ${
                    selectedOption ===
                    quizQuestions[currentQuestionIdx].correctIndex
                      ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                      : "bg-rose-50 border-rose-200 text-rose-950"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>
                      {selectedOption ===
                      quizQuestions[currentQuestionIdx].correctIndex
                        ? "정답입니다! 🎉"
                        : "아쉽네요! 오답입니다."}
                    </span>
                  </div>
                  <p>{quizQuestions[currentQuestionIdx].explanation}</p>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleNextQuestion}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <span>
                      {currentQuestionIdx + 1 < quizQuestions.length
                        ? "다음 문제"
                        : "결과 확인"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quiz Finished / Score Summary View */}
      {quizFinished && (
        <div className="bg-white border border-indigo-100 rounded-3xl p-6 sm:p-10 shadow-lg space-y-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-400 to-indigo-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-100">
            <Award className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">
              복습 퀴즈 완료!
            </h2>
            <p className="text-sm text-slate-500">
              5문제 중 <strong className="text-indigo-600 text-lg">{userAnswers.filter((a) => a.isCorrect).length}개</strong>를 맞혔습니다.
            </p>
          </div>

          {/* Big Score Box */}
          <div className="p-6 bg-slate-50 border border-slate-200/80 rounded-2xl max-w-sm mx-auto space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              최종 점수
            </span>
            <span className="text-4xl font-extrabold text-indigo-600">
              {Math.round((userAnswers.filter((a) => a.isCorrect).length / userAnswers.length) * 100)}점
            </span>
          </div>

          {/* Batch Mark Memorized Action */}
          {matchedVocabIdsToMark.length > 0 && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 text-xs sm:text-sm space-y-2 max-w-md mx-auto">
              <p className="font-bold">
                🎯 맞힌 단어 {matchedVocabIdsToMark.length}개를 '암기 완료' 상태로 전환할까요?
              </p>
              <button
                onClick={() => {
                  onBatchMarkMemorized(matchedVocabIdsToMark);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>맞힌 단어 모두 '암기 완료'로 저장</span>
              </button>
            </div>
          )}

          {/* Question Breakdown List */}
          <div className="text-left space-y-2 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              문항별 복습 요약
            </h4>
            {userAnswers.map((ans, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                  ans.isCorrect
                    ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                    : "bg-rose-50/60 border-rose-200 text-rose-950"
                }`}
              >
                <div className="flex items-center gap-2">
                  {ans.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="font-bold">{ans.question.word}</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500 truncate max-w-[200px]">
                  {ans.question.question}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleGenerateQuiz}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>새로운 AI 퀴즈 풀기</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
