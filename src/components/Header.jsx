import React from 'react';
import { Clapperboard, FileText, Film, Image as ImageIcon, LayoutGrid, LogOut, User } from 'lucide-react';

export default function Header({
  groqConfigured,
  replicateConfigured = false,
  cloudflareConfigured = false,
  onOpenGroqModal,
  onOpenReplicateModal,
  onOpenCloudflareModal,
  activePage = 'studio',
  onChangePage,
  currentUser = null,
  onLogout
}) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_1px_12px_-2px_rgba(15,23,42,0.06)] px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 transition-all">
      <div className="max-w-[1600px] w-full mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-3">
        {/* Brand & Studio Identity */}
        <div className="flex items-center justify-between md:justify-start gap-2.5 sm:gap-3.5 min-w-0 w-full md:w-auto">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <img
              src="/miway-logo.png"
              alt="MIWAY Logo"
              className="h-7 sm:h-9 md:h-10 w-auto object-contain shrink-0"
            />
            <div className="hidden sm:block h-7 w-px bg-slate-200 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-base font-extrabold tracking-tight text-slate-900 truncate">
                  MIWAY <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent font-bold">Video Application</span>
                </span>
                <span className="hidden md:inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-white font-semibold shrink-0 shadow-xs">
                  1080p HD
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block truncate">
                Autonomous Multi-Agent AI Video Application
              </p>
            </div>
          </div>
          <span className="md:hidden text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-white font-semibold shrink-0 shadow-xs">
            1080p HD
          </span>
        </div>

        {/* Center: Primary Navigation Tabs (Studio vs Created Videos) */}
        <nav className="grid grid-cols-2 md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={() => onChangePage && onChangePage('studio')}
            className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activePage === 'studio'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>Studio</span>
          </button>
          <button
            type="button"
            onClick={() => onChangePage && onChangePage('videos')}
            className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activePage === 'videos'
                ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>Created Videos</span>
          </button>
        </nav>

        {/* Right Actions: Agent Status Pills (Admin Only) + User Profile / Logout */}
        <div className="flex flex-wrap items-center justify-end gap-2 w-full md:w-auto shrink-0">
          {currentUser?.role === 'admin' && (
            <div className="grid grid-cols-3 md:flex items-center gap-1 sm:gap-2 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
              {/* Script Agent (Groq) */}
              <button
                type="button"
                onClick={onOpenGroqModal}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  groqConfigured
                    ? 'bg-white text-slate-800 shadow-xs border border-slate-200/80 hover:border-amber-300 hover:text-amber-700'
                    : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                }`}
                title="Configure Script Agent (Groq LLM)"
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${groqConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                <FileText className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${groqConfigured ? 'text-amber-500' : 'text-amber-600'}`} />
                <span className="tracking-tight">Script Agent</span>
              </button>

              {/* Image Agent (Cloudflare FLUX) */}
              <button
                type="button"
                onClick={onOpenCloudflareModal}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  cloudflareConfigured
                    ? 'bg-white text-slate-800 shadow-xs border border-slate-200/80 hover:border-blue-300 hover:text-blue-700'
                    : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                }`}
                title="Configure Image Agent (Cloudflare Workers AI)"
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cloudflareConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                <ImageIcon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${cloudflareConfigured ? 'text-blue-600' : 'text-amber-600'}`} />
                <span className="tracking-tight">Image Agent</span>
              </button>

              {/* Video Agent (Replicate) */}
              <button
                type="button"
                onClick={onOpenReplicateModal}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  replicateConfigured
                    ? 'bg-white text-slate-800 shadow-xs border border-slate-200/80 hover:border-indigo-300 hover:text-indigo-700'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs'
                }`}
                title="Configure Video Agent (Replicate)"
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${replicateConfigured ? 'bg-emerald-500' : 'bg-blue-200'}`} />
                <Clapperboard className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${replicateConfigured ? 'text-indigo-600' : 'text-white'}`} />
                <span className="tracking-tight">Video Agent</span>
              </button>
            </div>
          )}

          {currentUser && (
            <div className="flex items-center gap-2 bg-slate-100/90 px-2.5 py-1.5 rounded-xl border border-slate-200/90 text-xs">
              <User className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span className="font-semibold text-slate-800 max-w-[110px] truncate">{currentUser.name}</span>
              {currentUser.role === 'admin' && (
                <span className="text-[10px] font-mono uppercase bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-1 text-slate-600 hover:text-red-600 font-semibold pl-1.5 border-l border-slate-300 transition cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
