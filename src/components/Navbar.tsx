import React from "react";
import { Search, BookMarked, BrainCircuit, Sparkles, GraduationCap } from "lucide-react";

interface NavbarProps {
  activeTab: "search" | "list" | "quiz" | "themes";
  setActiveTab: (tab: "search" | "list" | "quiz" | "themes") => void;
  savedCount: number;
  memorizedCount: number;
  unmemorizedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  memorizedCount,
  unmemorizedCount,
}) => {
  const percent = savedCount > 0 ? Math.round((memorizedCount / savedCount) * 100) : 0;

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-indigo-100/60 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 sm:pb-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-400 to-pink-400 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                  AI 맞춤형 영어 단어장
                </h1>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                  고등·수능
                </span>
              </div>
              <p className="text-xs text-slate-500">
                AI 연상 기억 팁과 4지선다 복습 퀴즈로 쉽게 외우는 단어장
              </p>
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-50/80 border border-slate-200/80 rounded-2xl px-3.5 py-1.5 text-xs text-slate-600">
            <span className="font-medium">저장 <strong className="text-indigo-600">{savedCount}</strong></span>
            <span className="text-slate-300">•</span>
            <span className="font-medium">암기 <strong className="text-emerald-600">{memorizedCount}</strong></span>
            <span className="text-slate-300">•</span>
            <span className="font-medium">미암기 <strong className="text-amber-600">{unmemorizedCount}</strong></span>
            <div className="ml-1 w-12 bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-500 ml-0.5">{percent}%</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 sm:gap-2 mt-3 overflow-x-auto no-scrollbar pt-1">
          <button
            id="tab-search"
            onClick={() => setActiveTab("search")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "search"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                : "text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-600"
            }`}
          >
            <Search className="w-4 h-4" />
            <span>단어 검색 & AI 생성</span>
          </button>

          <button
            id="tab-list"
            onClick={() => setActiveTab("list")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "list"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                : "text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-600"
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>내 단어장</span>
            {unmemorizedCount > 0 && (
              <span className={`px-1.5 py-0.2 text-[10px] rounded-full ${
                activeTab === "list" ? "bg-indigo-800 text-indigo-100" : "bg-amber-100 text-amber-800 font-bold"
              }`}>
                {unmemorizedCount}
              </span>
            )}
          </button>

          <button
            id="tab-quiz"
            onClick={() => setActiveTab("quiz")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "quiz"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                : "text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-600"
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            <span>AI 오답/복습 퀴즈</span>
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
          </button>

          <button
            id="tab-themes"
            onClick={() => setActiveTab("themes")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "themes"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                : "text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-600"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>수능/EBS 추천</span>
          </button>
        </div>
      </div>
    </header>
  );
};
