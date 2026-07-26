import React, { useState, useMemo } from "react";
import {
  Search,
  CheckCircle2,
  Circle,
  Volume2,
  Trash2,
  Lightbulb,
  BookOpen,
  Sparkles,
  Layers,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  Plus,
  Play,
  Edit3
} from "lucide-react";
import { VocabItem } from "../types";
import { speakEnglish } from "../utils/speech";

interface VocabListTabProps {
  vocabList: VocabItem[];
  onToggleMemorized: (id: string) => void;
  onDeleteVocab: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onStartFlashcard: () => void;
  onNavigateToQuiz: () => void;
}

export const VocabListTab: React.FC<VocabListTabProps> = ({
  vocabList,
  onToggleMemorized,
  onDeleteVocab,
  onUpdateNotes,
  onStartFlashcard,
  onNavigateToQuiz,
}) => {
  const [filterStatus, setFilterStatus] = useState<"all" | "unmemorized" | "memorized">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "alphabet" | "status">("latest");
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesInput, setNotesInput] = useState("");

  // Counts
  const totalCount = vocabList.length;
  const memorizedCount = vocabList.filter((v) => v.isMemorized).length;
  const unmemorizedCount = totalCount - memorizedCount;
  const progressPercent = totalCount > 0 ? Math.round((memorizedCount / totalCount) * 100) : 0;

  // Filtered & Sorted Vocab Items
  const filteredList = useMemo(() => {
    let result = [...vocabList];

    // Status filter
    if (filterStatus === "unmemorized") {
      result = result.filter((v) => !v.isMemorized);
    } else if (filterStatus === "memorized") {
      result = result.filter((v) => v.isMemorized);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (v) =>
          v.word.toLowerCase().includes(q) ||
          v.meanings.some((m) => m.toLowerCase().includes(q)) ||
          v.memoryTip.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "latest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === "alphabet") {
        return a.word.localeCompare(b.word);
      } else {
        // Unmemorized first
        if (a.isMemorized === b.isMemorized) return 0;
        return a.isMemorized ? 1 : -1;
      }
    });

    return result;
  }, [vocabList, filterStatus, searchQuery, sortBy]);

  const toggleTip = (id: string) => {
    setExpandedTips((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveNotes = (id: string) => {
    onUpdateNotes(id, notesInput);
    setEditingNotesId(null);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Header Card News Summary */}
      <div className="bg-white border border-indigo-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <span>내 단어장</span>
              <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-0.5 rounded-full">
                총 {totalCount}개 단어
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              저장한 단어를 주기적으로 복습하고, 미암기 단어 위주로 AI 퀴즈를 풀어보세요.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onStartFlashcard}
              disabled={totalCount === 0}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-indigo-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>플래시카드 학습</span>
            </button>

            <button
              onClick={onNavigateToQuiz}
              disabled={unmemorizedCount === 0}
              className="px-4 py-2.5 rounded-2xl bg-purple-50 hover:bg-purple-100 disabled:bg-slate-100 text-purple-700 font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>AI 퀴즈 풀기 ({unmemorizedCount}개)</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>암기 달성률</span>
            <span className="text-emerald-600">{progressPercent}% 완료 ({memorizedCount}/{totalCount})</span>
          </div>
          <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-400 to-indigo-500 h-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Controls Bar: Search, Status Filter, Sort & View Mode */}
      <div className="bg-white/80 border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="단어, 뜻, 기억 팁 검색..."
              className="w-full bg-slate-50 text-slate-800 placeholder-slate-400 pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterStatus === "all"
                  ? "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              전체 ({totalCount})
            </button>
            <button
              onClick={() => setFilterStatus("unmemorized")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterStatus === "unmemorized"
                  ? "bg-amber-500 text-white"
                  : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
              }`}
            >
              미암기 ({unmemorizedCount})
            </button>
            <button
              onClick={() => setFilterStatus("memorized")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterStatus === "memorized"
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              암기 완료 ({memorizedCount})
            </button>
          </div>

          {/* Sort & View Mode */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="latest">최신 등록순</option>
              <option value="alphabet">알파벳순</option>
              <option value="status">미암기 우선</option>
            </select>

            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl">
              <button
                onClick={() => setViewMode("card")}
                className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === "card" ? "bg-white text-indigo-600 shadow-2xs" : "text-slate-500"
                }`}
                title="카드 보기"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === "list" ? "bg-white text-indigo-600 shadow-2xs" : "text-slate-500"
                }`}
                title="리스트 보기"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredList.length === 0 && (
        <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-12 text-center space-y-3">
          <Layers className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-700">저장된 단어가 없습니다.</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? "검색 조건에 맞는 단어가 없습니다. 검색어를 확인해보세요."
              : "상단 '단어 검색 & AI 생성' 메뉴에서 관심 있는 영단어를 검색해 저장해보세요!"}
          </p>
        </div>
      )}

      {/* CARD VIEW MODE */}
      {viewMode === "card" && filteredList.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredList.map((item) => (
            <div
              key={item.id}
              className={`bg-white border rounded-3xl p-6 shadow-2xs transition-all duration-200 space-y-4 relative flex flex-col justify-between ${
                item.isMemorized
                  ? "border-emerald-200/80 bg-emerald-50/20"
                  : "border-indigo-100 hover:border-indigo-300"
              }`}
            >
              {/* Card Top: Word, Pronunciation, Toggle & Delete */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-2xl font-bold text-slate-800">
                        {item.word}
                      </h3>
                      <button
                        onClick={() => speakEnglish(item.word)}
                        className="p-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-all cursor-pointer"
                        title="발음 듣기"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.phonetic}
                      </span>
                      <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                        {item.partOfSpeech}
                      </span>
                    </div>
                  </div>

                  {/* Memorized Toggle Button */}
                  <button
                    onClick={() => onToggleMemorized(item.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                      item.isMemorized
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300"
                        : "bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300"
                    }`}
                  >
                    {item.isMemorized ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>암기 완료</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5 text-amber-600" />
                        <span>미암기</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Meanings */}
                <div className="flex flex-wrap gap-1.5">
                  {item.meanings.map((m, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-900 font-bold text-sm border border-indigo-100/60"
                    >
                      {m}
                    </span>
                  ))}
                </div>

                {/* AI Memory Tip Box */}
                <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-3.5 space-y-1">
                  <div
                    onClick={() => toggleTip(item.id)}
                    className="flex items-center justify-between text-xs font-bold text-amber-800 cursor-pointer select-none"
                  >
                    <span className="flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      AI 연상 기억 팁
                    </span>
                    {expandedTips[item.id] ? (
                      <ChevronUp className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-amber-600" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-amber-950 leading-relaxed">
                    {item.memoryTip}
                  </p>
                </div>

                {/* High School Example Sentence */}
                {item.examples.length > 0 && (
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-500 font-semibold">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-indigo-500" /> 수능 예문
                      </span>
                      <button
                        onClick={() => speakEnglish(item.examples[0].en)}
                        className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-medium text-slate-800">{item.examples[0].en}</p>
                    <p className="text-indigo-600 font-medium">{item.examples[0].kr}</p>
                  </div>
                )}

                {/* Custom Notes Section */}
                {item.notes ? (
                  <div className="p-2.5 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-start justify-between">
                    <div>
                      <span className="font-bold block text-[10px] text-indigo-500">내 메모:</span>
                      <span>{item.notes}</span>
                    </div>
                    <button
                      onClick={() => {
                        setEditingNotesId(item.id);
                        setNotesInput(item.notes || "");
                      }}
                      className="text-slate-400 hover:text-indigo-600 ml-2"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  editingNotesId === item.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={notesInput}
                        onChange={(e) => setNotesInput(e.target.value)}
                        placeholder="나만의 메모 추가 (예: 수능 21번)"
                        className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        onClick={() => handleSaveNotes(item.id)}
                        className="text-xs bg-indigo-600 text-white font-bold px-2.5 py-1 rounded-lg"
                      >
                        저장
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingNotesId(item.id);
                        setNotesInput("");
                      }}
                      className="text-[11px] text-slate-400 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> 메모 추가
                    </button>
                  )
                )}
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>{item.difficulty}</span>
                <button
                  onClick={() => onDeleteVocab(item.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                  title="단어 삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COMPACT LIST VIEW MODE */}
      {viewMode === "list" && filteredList.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs divide-y divide-slate-100">
          {filteredList.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                item.isMemorized ? "bg-emerald-50/20" : "hover:bg-slate-50/80"
              }`}
            >
              <div className="flex items-start sm:items-center gap-3">
                <button
                  onClick={() => onToggleMemorized(item.id)}
                  className="mt-1 sm:mt-0 cursor-pointer"
                >
                  {item.isMemorized ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-amber-500" />
                  )}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-lg font-bold text-slate-800">{item.word}</strong>
                    <span className="text-xs font-mono text-slate-400">{item.phonetic}</span>
                    <button
                      onClick={() => speakEnglish(item.word)}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-semibold text-indigo-700">
                      {item.meanings.join(", ")}
                    </span>
                    <span className="text-[11px] text-slate-400">• {item.difficulty}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => onDeleteVocab(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
