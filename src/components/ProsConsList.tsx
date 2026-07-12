import React, { useState } from 'react';
import { ProCon } from '../types';
import { Plus, Trash2, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProsConsListProps {
  prosCons: ProCon[];
  options: string[];
  onChange: (updatedList: ProCon[]) => void;
}

export default function ProsConsList({ prosCons, options, onChange }: ProsConsListProps) {
  const [activeOptionIdx, setActiveOptionIdx] = useState<number>(0);
  const [newText, setNewText] = useState<string>('');
  const [newType, setNewType] = useState<'pro' | 'con'>('pro');
  const [newImpact, setNewImpact] = useState<'high' | 'medium' | 'low'>('medium');
  const [newCategory, setNewCategory] = useState<string>('');

  // Filter items for the currently active option
  const activeItems = prosCons.filter(item => item.optionIndex === activeOptionIdx);
  const pros = activeItems.filter(item => item.type === 'pro');
  const cons = activeItems.filter(item => item.type === 'con');

  // Change impact levels on-click (cycles High -> Medium -> Low)
  const handleCycleImpact = (itemToCycle: ProCon) => {
    const cycleMap = {
      low: 'medium',
      medium: 'high',
      high: 'low',
    } as const;

    const nextImpact = cycleMap[itemToCycle.impact];
    
    // Recalculate score contribution accordingly
    // Pros: low=2, med=5, high=10
    // Cons: low=-2, med=-5, high=-10
    let nextScore = 5;
    if (itemToCycle.type === 'pro') {
      nextScore = nextImpact === 'low' ? 2 : nextImpact === 'medium' ? 5 : 10;
    } else {
      nextScore = nextImpact === 'low' ? -2 : nextImpact === 'medium' ? -5 : -10;
    }

    const updated = prosCons.map(item => {
      if (item.id === itemToCycle.id) {
        return { ...item, impact: nextImpact, scoreContribution: nextScore };
      }
      return item;
    });

    onChange(updated);
  };

  const handleDeleteItem = (id: string) => {
    onChange(prosCons.filter(item => item.id !== id));
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;

    // Define score based on pro/con and impact
    let score = 5;
    if (newType === 'pro') {
      score = newImpact === 'low' ? 2 : newImpact === 'medium' ? 5 : 10;
    } else {
      score = newImpact === 'low' ? -2 : newImpact === 'medium' ? -5 : -10;
    }

    const newItem: ProCon = {
      id: `custom-${Date.now()}`,
      text: newText.trim(),
      type: newType,
      impact: newImpact,
      scoreContribution: score,
      optionIndex: activeOptionIdx,
      category: newCategory.trim() || 'Custom',
    };

    onChange([...prosCons, newItem]);
    setNewText('');
    setNewCategory('');
  };

  // Helper colors for impact
  const getImpactColor = (impact: 'high' | 'medium' | 'low', type: 'pro' | 'con') => {
    if (type === 'pro') {
      if (impact === 'high') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      if (impact === 'medium') return 'bg-emerald-500/5 text-emerald-400/80 border-emerald-500/10';
      return 'bg-white/5 text-slate-400 border-white/10';
    } else {
      if (impact === 'high') return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      if (impact === 'medium') return 'bg-rose-500/5 text-rose-400/80 border-rose-500/10';
      return 'bg-white/5 text-slate-400 border-white/10';
    }
  };

  // Compute option total score
  const calculateOptionScore = (idx: number) => {
    const items = prosCons.filter(item => item.optionIndex === idx);
    const sum = items.reduce((acc, item) => acc + item.scoreContribution, 0);
    return sum;
  };

  return (
    <div className="space-y-6" id="pros-cons-weighted-section">
      {/* Header and Option Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-bold text-white">Weighted Pros & Cons List</h3>
          <p className="text-slate-400 text-xs">
            Review detailed arguments. Click on an impact badge to adjust its weight. Add custom points or prune irrelevant ones.
          </p>
        </div>

        {/* Option Tabs */}
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 self-start lg:self-center">
          {options.map((opt, idx) => {
            const score = calculateOptionScore(idx);
            const isSelected = activeOptionIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => setActiveOptionIdx(idx)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 flex items-center gap-2 ${
                  isSelected
                    ? 'bg-white/10 text-white shadow-sm border border-white/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{opt}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  score >= 0 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {score >= 0 ? `+${score}` : score}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Pros & Cons Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pros Column */}
        <div className="space-y-4" id="pros-column">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <span className="p-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h4 className="font-display font-bold text-sm text-white">Pros of {options[activeOptionIdx]}</h4>
            <span className="text-xs text-slate-500 font-medium ml-auto">({pros.length} points)</span>
          </div>

          <div className="space-y-3 min-h-[150px]">
            <AnimatePresence mode="popLayout">
              {pros.map((pro) => (
                <motion.div
                  key={pro.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white/[0.02] p-3.5 rounded-xl border border-white/5 shadow-inner flex items-start gap-3 group relative hover:border-emerald-500/30 transition-all"
                >
                  <div className="mt-1 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-slate-200 text-xs font-medium leading-relaxed pr-6">{pro.text}</p>
                    <div className="flex items-center gap-2">
                      {pro.category && (
                        <span className="px-1.5 py-0.5 bg-white/5 text-[10px] text-slate-400 font-semibold rounded uppercase tracking-wider border border-white/5">
                          {pro.category}
                        </span>
                      )}
                      <button
                        onClick={() => handleCycleImpact(pro)}
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer hover:shadow-sm transition-all uppercase ${getImpactColor(
                          pro.impact,
                          'pro'
                        )}`}
                        title="Click to cycle weight"
                      >
                        {pro.impact} ({pro.scoreContribution > 0 ? `+${pro.scoreContribution}` : pro.scoreContribution})
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteItem(pro.id)}
                    className="absolute right-3 top-3 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {pros.length === 0 && (
              <div className="flex flex-col items-center justify-center p-8 bg-white/[0.01] border border-dashed border-white/10 rounded-xl text-slate-500 text-xs text-center">
                <Sparkles className="w-5 h-5 mb-2 text-slate-600" />
                <p>No pros defined. Add a custom pro below!</p>
              </div>
            )}
          </div>
        </div>

        {/* Cons Column */}
        <div className="space-y-4" id="cons-column">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <span className="p-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <AlertCircle className="w-4 h-4" />
            </span>
            <h4 className="font-display font-bold text-sm text-white">Cons of {options[activeOptionIdx]}</h4>
            <span className="text-xs text-slate-500 font-medium ml-auto">({cons.length} points)</span>
          </div>

          <div className="space-y-3 min-h-[150px]">
            <AnimatePresence mode="popLayout">
              {cons.map((con) => (
                <motion.div
                  key={con.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white/[0.02] p-3.5 rounded-xl border border-white/5 shadow-inner flex items-start gap-3 group relative hover:border-rose-500/30 transition-all"
                >
                  <div className="mt-1 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-rose-400 block animate-pulse" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-slate-200 text-xs font-medium leading-relaxed pr-6">{con.text}</p>
                    <div className="flex items-center gap-2">
                      {con.category && (
                        <span className="px-1.5 py-0.5 bg-white/5 text-[10px] text-slate-400 font-semibold rounded uppercase tracking-wider border border-white/5">
                          {con.category}
                        </span>
                      )}
                      <button
                        onClick={() => handleCycleImpact(con)}
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer hover:shadow-sm transition-all uppercase ${getImpactColor(
                          con.impact,
                          'con'
                        )}`}
                        title="Click to cycle weight"
                      >
                        {con.impact} ({con.scoreContribution})
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteItem(con.id)}
                    className="absolute right-3 top-3 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {cons.length === 0 && (
              <div className="flex flex-col items-center justify-center p-8 bg-white/[0.01] border border-dashed border-white/10 rounded-xl text-slate-500 text-xs text-center">
                <Sparkles className="w-5 h-5 mb-2 text-slate-600" />
                <p>No cons defined. Add a custom con below!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Form to Add Custom Pro/Con */}
      <form onSubmit={handleAddItem} className="bg-white/[0.02] border border-white/10 p-4 rounded-2xl space-y-3" id="add-argument-form">
        <div className="flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-indigo-400" />
          <h5 className="font-display font-bold text-xs text-white">Add Your Own Factor</h5>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <input
              type="text"
              placeholder="E.g., It will take too much time to commute..."
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              className="w-full text-xs bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500 text-white placeholder-slate-500"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'pro' | 'con')}
              className="w-full text-xs bg-[#18181b] border border-white/10 rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500 text-white font-semibold"
            >
              <option value="pro" className="bg-[#18181b]">Pro (Advantage)</option>
              <option value="con" className="bg-[#18181b]">Con (Disadvantage)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={newImpact}
              onChange={(e) => setNewImpact(e.target.value as any)}
              className="w-full text-xs bg-[#18181b] border border-white/10 rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500 text-white"
            >
              <option value="low" className="bg-[#18181b]">Low Weight (2 pts)</option>
              <option value="medium" className="bg-[#18181b]">Medium Weight (5 pts)</option>
              <option value="high" className="bg-[#18181b]">High Weight (10 pts)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="text"
              placeholder="Category (e.g. Finance)"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full text-xs bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500 text-white placeholder-slate-500"
            />
          </div>

          <div className="md:col-span-1">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 font-semibold text-xs tracking-tight transition-colors cursor-pointer shadow-md"
            >
              Add
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
