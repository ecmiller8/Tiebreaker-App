import React from 'react';
import { Decision } from '../types';
import { Bookmark, Trash2, Calendar, ChevronRight, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface DecisionHistoryProps {
  decisions: Decision[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export default function DecisionHistory({
  decisions,
  activeId,
  onSelect,
  onDelete,
  onNew,
}: DecisionHistoryProps) {
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-[#121214] rounded-2xl border border-white/10 shadow-xl p-5 space-y-4 flex flex-col h-full" id="history-sidebar">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-indigo-400" />
          <h4 className="font-display font-bold text-sm text-white">Saved Dilemmas</h4>
        </div>
        <span className="px-2 py-0.5 bg-white/5 text-[10px] text-slate-400 font-bold rounded-full border border-white/5">
          {decisions.length}
        </span>
      </div>

      <button
        onClick={onNew}
        className="w-full bg-white/5 hover:bg-white/10 text-indigo-400 border border-white/10 rounded-xl py-2.5 px-4 font-semibold text-xs tracking-tight transition-all cursor-pointer text-center hover:border-indigo-500/30"
      >
        + New Decision Setup
      </button>

      {/* History List */}
      <div className="space-y-2 flex-1 overflow-y-auto max-h-[380px] pr-1">
        {decisions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center text-slate-400 space-y-1.5">
            <HelpCircle className="w-8 h-8 text-slate-600" />
            <p className="text-xs font-medium">No saved decisions yet.</p>
            <p className="text-[10px] text-slate-500">Run an analysis to save your first tiebreaker.</p>
          </div>
        ) : (
          decisions.map((dec) => {
            const isActive = dec.id === activeId;
            const recommendation = dec.analysis?.verdict?.recommendation;
            const score = dec.analysis?.verdict?.score;

            return (
              <div
                key={dec.id}
                className={`group relative rounded-xl border p-3 transition-all duration-200 flex items-center justify-between ${
                  isActive
                    ? 'bg-indigo-950/20 border-indigo-500/30 shadow-md'
                    : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                }`}
              >
                <button
                  onClick={() => onSelect(dec.id)}
                  className="flex-1 text-left select-none outline-none pr-4"
                >
                  <p className="font-display font-bold text-xs text-slate-200 line-clamp-1 group-hover:text-white transition-colors">
                    {dec.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(dec.createdAt)}
                    </span>
                    {recommendation && (
                      <span className="px-1.5 py-0.5 bg-indigo-500/10 text-[9px] text-indigo-400 font-bold rounded">
                        {recommendation} ({score}%)
                      </span>
                    )}
                  </div>
                </button>

                <button
                  onClick={() => onDelete(dec.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                  title="Delete decision"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
