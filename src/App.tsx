import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { WordSearchTab } from "./components/WordSearchTab";
import { VocabListTab } from "./components/VocabListTab";
import { QuizTab } from "./components/QuizTab";
import { PresetThemesTab } from "./components/PresetThemesTab";
import { FlashcardModal } from "./components/FlashcardModal";
import { INITIAL_VOCAB_ITEMS } from "./data/initialVocab";
import { VocabItem } from "./types";
import { Check, Info, GraduationCap } from "lucide-react";

const LOCAL_STORAGE_KEY = "ai_highschool_vocab_items_v1";

export default function App() {
  const [activeTab, setActiveTab] = useState<"search" | "list" | "quiz" | "themes">("search");
  const [vocabList, setVocabList] = useState<VocabItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load vocab from localStorage", e);
    }
    return INITIAL_VOCAB_ITEMS;
  });

  const [isFlashcardOpen, setIsFlashcardOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(vocabList));
    } catch (e) {
      console.error("Failed to save vocab to localStorage", e);
    }
  }, [vocabList]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleSaveVocab = (item: VocabItem) => {
    // Check duplicate
    const exists = vocabList.some((v) => v.word.toLowerCase() === item.word.toLowerCase());
    if (exists) {
      showToast(`'${item.word}'은(는) 이미 내 단어장에 있습니다.`);
      return;
    }

    setVocabList((prev) => [item, ...prev]);
    showToast(`'${item.word}'이(가) 내 단어장에 저장되었습니다! 🎉`);
  };

  const handleToggleMemorized = (id: string) => {
    setVocabList((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const updated = !v.isMemorized;
          showToast(
            updated
              ? `'${v.word}' 암기 완료! 👏`
              : `'${v.word}' 미암기로 변경`
          );
          return { ...v, isMemorized: updated };
        }
        return v;
      })
    );
  };

  const handleDeleteVocab = (id: string) => {
    const target = vocabList.find((v) => v.id === id);
    setVocabList((prev) => prev.filter((v) => v.id !== id));
    if (target) {
      showToast(`'${target.word}' 삭제되었습니다.`);
    }
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setVocabList((prev) =>
      prev.map((v) => (v.id === id ? { ...v, notes } : v))
    );
    showToast("메모가 업데이트되었습니다.");
  };

  const handleBatchMarkMemorized = (wordIds: string[]) => {
    setVocabList((prev) =>
      prev.map((v) => (wordIds.includes(v.id) ? { ...v, isMemorized: true } : v))
    );
    showToast(`맞힌 단어 ${wordIds.length}개가 '암기 완료' 처리되었습니다! 🎉`);
  };

  // Counts
  const savedCount = vocabList.length;
  const memorizedCount = vocabList.filter((v) => v.isMemorized).length;
  const unmemorizedCount = savedCount - memorizedCount;

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-slate-800 flex flex-col selection:bg-indigo-100 selection:text-indigo-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedCount}
        memorizedCount={memorizedCount}
        unmemorizedCount={unmemorizedCount}
      />

      {/* Main Container View */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {activeTab === "search" && (
          <WordSearchTab
            onSaveVocab={handleSaveVocab}
            savedVocabList={vocabList}
            onNavigateToList={() => setActiveTab("list")}
            onNavigateToQuiz={() => setActiveTab("quiz")}
          />
        )}

        {activeTab === "list" && (
          <VocabListTab
            vocabList={vocabList}
            onToggleMemorized={handleToggleMemorized}
            onDeleteVocab={handleDeleteVocab}
            onUpdateNotes={handleUpdateNotes}
            onStartFlashcard={() => setIsFlashcardOpen(true)}
            onNavigateToQuiz={() => setActiveTab("quiz")}
          />
        )}

        {activeTab === "quiz" && (
          <QuizTab
            vocabList={vocabList}
            onBatchMarkMemorized={handleBatchMarkMemorized}
            onNavigateToSearch={() => setActiveTab("search")}
          />
        )}

        {activeTab === "themes" && (
          <PresetThemesTab
            onSaveVocab={handleSaveVocab}
            savedVocabList={vocabList}
          />
        )}
      </main>

      {/* Flashcard Modal */}
      <FlashcardModal
        isOpen={isFlashcardOpen}
        onClose={() => setIsFlashcardOpen(false)}
        vocabList={vocabList}
        onToggleMemorized={handleToggleMemorized}
      />

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200/60 bg-white/50 py-6 text-center text-xs text-slate-400 mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-500" />
            <span className="font-semibold text-slate-600">
              AI 맞춤형 영어 단어장
            </span>
            <span>• 고등 수능 연상 어원 학습 시스템</span>
          </div>
          <span>Gemini 3.6 Flash AI Powered</span>
        </div>
      </footer>
    </div>
  );
}
