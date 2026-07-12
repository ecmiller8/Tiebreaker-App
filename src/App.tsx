import React, { useState, useEffect } from 'react';
import { Decision, Priority, ProCon, AnalysisResult, Verdict } from './types';
import VerdictMeter from './components/VerdictMeter';
import SWOTGrid from './components/SWOTGrid';
import ProsConsList from './components/ProsConsList';
import ComparisonTable from './components/ComparisonTable';
import DecisionHistory from './components/DecisionHistory';
import { motion, AnimatePresence } from 'motion/react';
import {
  GitFork,
  ArrowRight,
  HelpCircle,
  TrendingUp,
  Sparkles,
  RefreshCw,
  Sliders,
  ChevronRight,
  BookmarkCheck,
  RotateCcw,
  Plus,
  X,
  FileText,
  AlertCircle
} from 'lucide-react';

const COMMON_PRIORITIES = [
  'Financial Cost',
  'Career Growth',
  'Time & Effort',
  'Personal Happiness',
  'Risk & Safety',
];

const PRESETS = [
  {
    title: "Startup Offer vs. Safe Corporate Job",
    description: "Accepting a role at an early-stage SaaS startup with equity, versus staying at my stable, well-paying corporate employer.",
    options: ["Accept Startup Offer", "Stay at Corporate Job"],
    priorities: [
      { name: "Financial Stability", weight: 5 },
      { name: "Career Growth", weight: 4 },
      { name: "Work-Life Balance", weight: 4 },
      { name: "Creative Freedom", weight: 5 }
    ]
  },
  {
    title: "Relocating to Chicago vs. Staying in NY",
    description: "Moving to Chicago for a lower cost of living and closer proximity to family, vs staying in New York with my current social group and career network.",
    options: ["Move to Chicago", "Stay in New York"],
    priorities: [
      { name: "Cost of Living", weight: 5 },
      { name: "Proximity to Family", weight: 4 },
      { name: "Social Circle", weight: 5 },
      { name: "Networking Opportunities", weight: 3 }
    ]
  },
  {
    title: "Launch Freemium Tier vs. Remain Premium",
    description: "Introducing a free-forever tier to increase acquisition and virality, vs maintaining a standard high-touch premium trial.",
    options: ["Launch Freemium Tier", "Keep Premium Model"],
    priorities: [
      { name: "User Growth Rate", weight: 5 },
      { name: "Short-term Revenue", weight: 4 },
      { name: "Support Overhead", weight: 3 },
      { name: "Brand Perception", weight: 4 }
    ]
  }
];

export default function App() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [activeDecision, setActiveDecision] = useState<Decision | null>(null);

  // Form Inputs
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<string[]>(['Option A', 'Option B']);
  const [priorities, setPriorities] = useState<Priority[]>([
    { name: 'Financial Cost', weight: 4 },
    { name: 'Time & Effort', weight: 3 },
    { name: 'Personal Happiness', weight: 5 },
  ]);

  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Gathering perspectives...');
  const [error, setError] = useState<string | null>(null);

  // Active sub-tab for report view
  const [activeTab, setActiveTab] = useState<'verdict' | 'proscons' | 'swot' | 'comparison'>('verdict');

  // Load Saved Decisions from Local Storage
  useEffect(() => {
    const saved = localStorage.getItem('tiebreaker_decisions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDecisions(parsed);
        if (parsed.length > 0) {
          // Set the first saved decision as active initially
          setActiveDecision(parsed[0]);
        }
      } catch (e) {
        console.error('Failed to load saved decisions', e);
      }
    }
  }, []);

  // Sync to Local Storage
  const saveDecisionsToStorage = (updatedList: Decision[]) => {
    setDecisions(updatedList);
    localStorage.setItem('tiebreaker_decisions', JSON.stringify(updatedList));
  };

  // Reassuring animated messages during Gemini analysis
  useEffect(() => {
    if (!loading) return;
    const messages = [
      'Gathering objective perspectives...',
      'Mapping Strengths and Weaknesses...',
      'Formulating opportunities and system risks...',
      'Structuring option comparison table...',
      'Calculating final decision weights...',
      'Deliberating on the Tiebreaker verdict...',
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % messages.length;
      setLoadingMessage(messages[i]);
    }, 2500);
    return () => clearInterval(interval);
  }, [loading]);

  // Handle Preset Clicks
  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setOptions([...preset.options]);
    setPriorities([...preset.priorities]);
    setError(null);
  };

  // Options Handlers
  const handleAddOption = () => {
    if (options.length >= 5) {
      setError("We recommend comparing up to 4 options for clear analysis.");
      return;
    }
    setOptions([...options, `Option ${String.fromCharCode(65 + options.length)}`]);
    setError(null);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 1) {
      setError("You must have at least one option under consideration.");
      return;
    }
    const updated = options.filter((_, idx) => idx !== index);
    setOptions(updated);
    setError(null);
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index] = val;
    setOptions(updated);
  };

  // Priorities Handlers
  const handleAddPriority = (name: string) => {
    if (!name.trim()) return;
    if (priorities.some(p => p.name.toLowerCase() === name.trim().toLowerCase())) {
      return;
    }
    setPriorities([...priorities, { name: name.trim(), weight: 3 }]);
  };

  const handlePriorityWeightChange = (index: number, weight: number) => {
    const updated = [...priorities];
    updated[index].weight = weight;
    setPriorities(updated);
  };

  const handleRemovePriority = (index: number) => {
    setPriorities(priorities.filter((_, idx) => idx !== index));
  };

  // Call API to analyze
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please specify what decision you are facing.');
      return;
    }
    if (options.some(opt => !opt.trim())) {
      setError('Please make sure all option labels are filled out.');
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingMessage('Initializing analytical models...');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          options: options.map(o => o.trim()),
          priorities
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server returned an error');
      }

      // Create new Decision record
      const newDecision: Decision = {
        id: `dec-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        options: options.map(o => o.trim()),
        priorities,
        status: 'completed',
        createdAt: new Date().toISOString(),
        analysis: data
      };

      const updated = [newDecision, ...decisions];
      saveDecisionsToStorage(updated);
      setActiveDecision(newDecision);
      setActiveTab('verdict');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to complete analysis.');
    } finally {
      setLoading(false);
    }
  };

  // Recalculate verdict recommendation and score dynamically if users edit prosCons list
  const handleProsConsChange = (updatedProsCons: ProCon[]) => {
    if (!activeDecision || !activeDecision.analysis) return;

    const { options: decOptions } = activeDecision;
    
    // Calculate raw scores for all options based on pros/cons
    const optionScores = decOptions.map((_, idx) => {
      const optionItems = updatedProsCons.filter(item => item.optionIndex === idx);
      return optionItems.reduce((acc, item) => acc + item.scoreContribution, 0);
    });

    // Find option with max score
    let winningIdx = 0;
    let maxScore = optionScores[0];
    optionScores.forEach((score, idx) => {
      if (score > maxScore) {
        maxScore = score;
        winningIdx = idx;
      }
    });

    const winningOption = decOptions[winningIdx];

    // Compute a dynamic confidence score (relative to margins)
    // Compare winning option against next highest
    const otherScores = optionScores.filter((_, idx) => idx !== winningIdx);
    const runnerUpScore = otherScores.length > 0 ? Math.max(...otherScores) : 0;
    const margin = maxScore - runnerUpScore;

    // Map margin into a 0-100 confidence scale
    let dynamicScore = 50; // default baseline
    if (margin > 0) {
      dynamicScore = Math.min(98, 50 + margin * 4);
    } else if (margin < 0) {
      dynamicScore = Math.max(15, 50 + margin * 4);
    }

    const updatedAnalysis: AnalysisResult = {
      ...activeDecision.analysis,
      prosCons: updatedProsCons,
      verdict: {
        ...activeDecision.analysis.verdict,
        recommendation: winningOption,
        score: Math.round(dynamicScore)
      }
    };

    const updatedDecision: Decision = {
      ...activeDecision,
      analysis: updatedAnalysis
    };

    setActiveDecision(updatedDecision);

    // Sync back to stored array
    const updatedHistory = decisions.map(d => d.id === activeDecision.id ? updatedDecision : d);
    saveDecisionsToStorage(updatedHistory);
  };

  const handleSelectDecision = (id: string) => {
    const selected = decisions.find(d => d.id === id);
    if (selected) {
      setActiveDecision(selected);
      // Pre-populate input forms for convenience if they want to edit
      setTitle(selected.title);
      setDescription(selected.description || '');
      setOptions([...selected.options]);
      setPriorities([...selected.priorities]);
      setError(null);
    }
  };

  const handleDeleteDecision = (id: string) => {
    const updated = decisions.filter(d => d.id !== id);
    saveDecisionsToStorage(updated);
    if (activeDecision?.id === id) {
      setActiveDecision(updated.length > 0 ? updated[0] : null);
    }
  };

  const handleNewDecisionSetup = () => {
    setActiveDecision(null);
    setTitle('');
    setDescription('');
    setOptions(['Option A', 'Option B']);
    setPriorities([
      { name: 'Financial Cost', weight: 4 },
      { name: 'Time & Effort', weight: 3 },
      { name: 'Personal Happiness', weight: 5 },
    ]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-300 flex flex-col font-sans" id="app-root">
      {/* Premium Header */}
      <header className="bg-[#0a0a0a]/90 border-b border-white/10 sticky top-0 z-40 backdrop-blur-md" id="header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/10">
              <GitFork className="w-5 h-5 transform rotate-90" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-white tracking-tight leading-none">The Tiebreaker</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-indigo-400 font-semibold mt-1">Analytical Decision Suite</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-500 font-mono">system.status // ready</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8" id="main-content">
        
        {/* Sidebar Panel - Saved Decisions */}
        <div className="w-full lg:w-80 shrink-0 space-y-6">
          <DecisionHistory
            decisions={decisions}
            activeId={activeDecision?.id || null}
            onSelect={handleSelectDecision}
            onDelete={handleDeleteDecision}
            onNew={handleNewDecisionSetup}
          />

          {/* Quick preset templates block */}
          {!activeDecision && (
            <div className="bg-[#121214] rounded-2xl border border-white/10 p-5 space-y-4 shadow-xl" id="presets-panel">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-400">Dilemma Presets</h4>
              </div>
              <p className="text-xs text-slate-400">Need some inspiration? Choose a quick setup template:</p>
              <div className="space-y-2">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplyPreset(preset)}
                    className="w-full text-left p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:border-indigo-500/30 hover:bg-indigo-950/20 transition-all text-xs space-y-1 font-medium text-slate-300"
                  >
                    <span className="font-display font-bold text-white block">{preset.title}</span>
                    <span className="line-clamp-1 text-slate-500 font-normal">{preset.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Workspace Panel */}
        <div className="flex-1 min-w-0 space-y-8" id="workspace">
          
          {/* Error Message Box */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-rose-950/20 border border-rose-500/20 p-4 rounded-xl flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-rose-400">Configuration Check</p>
                <p className="text-rose-500 mt-0.5">{error}</p>
              </div>
            </motion.div>
          )}

          {/* LOADING STATE VIEW */}
          {loading && (
            <div className="bg-[#121214] rounded-2xl border border-white/10 p-12 shadow-xl flex flex-col items-center justify-center text-center space-y-6 min-h-[450px]" id="loading-state">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-500/20 opacity-25 animate-ping" />
                <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-white">Consulting the Tiebreaker</h3>
                <p className="text-xs text-indigo-400 font-mono tracking-wider uppercase bg-white/5 py-1 px-3 rounded-lg border border-white/10">
                  {loadingMessage}
                </p>
              </div>
              <p className="text-slate-400 text-xs max-w-sm">
                Our Gemini model is analyzing core strengths, evaluating trade-offs, and calculating confidence matrices. This takes just a moment...
              </p>
            </div>
          )}

          {/* DRAFT STATE: CONFIGURE DILEMMA FORM */}
          {!loading && !activeDecision && (
            <div className="bg-[#121214] rounded-2xl border border-white/10 shadow-xl p-6 lg:p-8 space-y-6" id="setup-form">
              <div className="border-b border-white/10 pb-5 space-y-1">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white">Define Your Dilemma</h2>
                <p className="text-xs text-slate-400">Provide the central question, potential options, and your core values to analyze.</p>
              </div>

              <form onSubmit={handleAnalyze} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <label className="font-sans text-xs font-bold text-slate-400 uppercase tracking-wider block">What decision are you trying to make?</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Should I accept the startup offer or stay at my secure corporate job?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-sm bg-black/40 border border-white/10 hover:border-white/20 focus:bg-transparent focus:border-indigo-500 transition-all rounded-xl px-4 py-3 outline-none text-white placeholder-slate-500 font-medium"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="font-sans text-xs font-bold text-slate-400 uppercase tracking-wider block">Additional context or details (Optional)</label>
                  <textarea
                    rows={3}
                    placeholder="E.g., The startup has raised seed funding and offered 1% equity, but a 15% salary cut. My current corporate job is very steady but I feel stuck in my career."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-sm bg-black/40 border border-white/10 hover:border-white/20 focus:bg-transparent focus:border-indigo-500 transition-all rounded-xl px-4 py-3 outline-none text-white placeholder-slate-500 font-normal leading-relaxed"
                  />
                </div>

                {/* Options Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-sans text-xs font-bold text-slate-400 uppercase tracking-wider block">Options under comparison</label>
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="text-xs text-indigo-400 font-bold hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      + Add Option
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {options.map((option, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-black/40 p-2 rounded-xl border border-white/10">
                        <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          required
                          value={option}
                          onChange={(e) => handleOptionChange(idx, e.target.value)}
                          placeholder={`Option ${idx + 1}`}
                          className="flex-1 bg-transparent border-none text-xs font-semibold outline-none py-1 text-white"
                        />
                        {options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(idx)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Priorities Section */}
                <div className="space-y-4">
                  <div className="flex flex-col space-y-1">
                    <label className="font-sans text-xs font-bold text-slate-400 uppercase tracking-wider block">Your Core Decision Priorities</label>
                    <p className="text-[11px] text-slate-500">Grade what matters most to you in this decision (1 = Low Importance, 5 = Critical Importance)</p>
                  </div>

                  {/* Predefined Quick Priority Add buttons */}
                  <div className="flex flex-wrap gap-2">
                    {COMMON_PRIORITIES.map(name => {
                      const exists = priorities.some(p => p.name.toLowerCase() === name.toLowerCase());
                      return (
                        <button
                          key={name}
                          type="button"
                          disabled={exists}
                          onClick={() => handleAddPriority(name)}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-tight border transition-all ${
                            exists
                              ? 'bg-white/5 border-white/5 text-slate-600 cursor-not-allowed'
                              : 'bg-black/20 border-white/10 text-slate-300 hover:border-indigo-500/30 hover:bg-indigo-950/20'
                          }`}
                        >
                          + {name}
                        </button>
                      );
                    })}
                  </div>

                  {/* List of active priorities */}
                  <div className="space-y-2">
                    {priorities.map((priority, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-black/40 p-3 rounded-xl border border-white/10">
                        <span className="text-xs font-semibold text-slate-300">{priority.name}</span>
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                          {/* Rating score buttons */}
                          <div className="flex items-center bg-black/60 p-1 rounded-lg border border-white/10">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => handlePriorityWeightChange(idx, star)}
                                className={`px-2 py-1 rounded text-[10px] font-bold font-mono transition-all ${
                                  priority.weight === star
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                {star}
                              </button>
                            ))}
                          </div>
                          {/* Remove button */}
                          <button
                            type="button"
                            onClick={() => handleRemovePriority(idx)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add manual custom priority */}
                  <div className="flex items-center gap-2 max-w-sm">
                    <input
                      type="text"
                      id="custom-priority-input"
                      placeholder="Custom priority e.g., Fun Factor"
                      className="flex-1 text-xs bg-black/40 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-indigo-500 text-white placeholder-slate-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const input = e.currentTarget;
                          handleAddPriority(input.value);
                          input.value = '';
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('custom-priority-input') as HTMLInputElement;
                        if (input && input.value) {
                          handleAddPriority(input.value);
                          input.value = '';
                        }
                      }}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl px-3 py-2 text-xs transition-all cursor-pointer"
                    >
                      Add Priority
                    </button>
                  </div>
                </div>

                {/* Analyze Trigger */}
                <div className="pt-4 border-t border-white/10">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <span>Run Deep Dilemma Analysis</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ACTIVE ANALYZED STATE: PRESENT REPORT AND TABS */}
          {!loading && activeDecision && activeDecision.analysis && (
            <div className="space-y-8" id="analysis-report">
              
              {/* Back to Draft / Edit Trigger */}
              <div className="flex items-center justify-between bg-[#121214] border border-white/10 p-4 rounded-2xl shadow-xl">
                <div className="text-xs">
                  <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Currently Analyzing</span>
                  <p className="font-display font-bold text-white text-sm mt-0.5">{activeDecision.title}</p>
                </div>
                <button
                  onClick={handleNewDecisionSetup}
                  className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl py-2 px-3.5 font-semibold text-xs tracking-tight transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Configure New Dilemma</span>
                </button>
              </div>

              {/* 1. Verdict & Executive Recommendation */}
              <VerdictMeter
                verdict={activeDecision.analysis.verdict}
                options={activeDecision.options}
              />

              {/* Framework Selection Tabs */}
              <div className="flex overflow-x-auto bg-white/5 border border-white/10 p-1.5 rounded-2xl shadow-xl gap-1" id="report-tabs">
                <button
                  onClick={() => setActiveTab('verdict')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all shrink-0 cursor-pointer ${
                    activeTab === 'verdict'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Verdict Overview
                </button>
                <button
                  onClick={() => setActiveTab('proscons')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'proscons'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>Interactive Pros & Cons</span>
                  <span className="px-1.5 py-0.5 bg-white/5 text-slate-400 text-[10px] font-mono font-bold rounded-full border border-white/5">
                    {activeDecision.analysis.prosCons.length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('swot')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all shrink-0 cursor-pointer ${
                    activeTab === 'swot'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SWOT Framework
                </button>
                <button
                  onClick={() => setActiveTab('comparison')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all shrink-0 cursor-pointer ${
                    activeTab === 'comparison'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Comparison Matrix
                </button>
              </div>

              {/* REPORT DISPLAY CHASSIS */}
              <div className="bg-[#121214] rounded-2xl border border-white/10 shadow-xl p-6 lg:p-8" id="report-body">
                <AnimatePresence mode="wait">
                  {activeTab === 'verdict' && (
                    <motion.div
                      key="verdict-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-400" />
                        <h3 className="font-display text-xl font-bold text-white">Executive Briefing</h3>
                      </div>
                      
                      <div className="bg-white/[0.02] border border-white/5 p-5 rounded-2xl space-y-3 leading-relaxed">
                        <p className="text-slate-300 text-xs">
                          {activeDecision.analysis.verdict.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-1">
                          <span className="font-display font-semibold text-[10px] text-emerald-400 tracking-wider uppercase">Optimistic Scenario</span>
                          <p className="text-xs text-slate-300">
                            Proceeding with <strong className="text-white">{activeDecision.analysis.verdict.recommendation}</strong> aligns with your top priority: <strong className="text-white">{activeDecision.priorities.sort((a,b) => b.weight - a.weight)[0]?.name || 'Happiness'}</strong>.
                          </p>
                        </div>
                        <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-1">
                          <span className="font-display font-semibold text-[10px] text-indigo-400 tracking-wider uppercase">How to Action This Verdict</span>
                          <p className="text-xs text-slate-300">
                            Prune risks listed in the Threats or SWOT matrix before finalizing resources. Use the Interactive Pros & Cons tab to stress-test other conditions.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'proscons' && (
                    <motion.div
                      key="proscons-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <ProsConsList
                        prosCons={activeDecision.analysis.prosCons}
                        options={activeDecision.options}
                        onChange={handleProsConsChange}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'swot' && (
                    <motion.div
                      key="swot-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <SWOTGrid swot={activeDecision.analysis.swot} />
                    </motion.div>
                  )}

                  {activeTab === 'comparison' && (
                    <motion.div
                      key="comparison-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <ComparisonTable
                        comparison={activeDecision.analysis.comparison}
                        options={activeDecision.options}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] border-t border-white/10 py-6 mt-12 shrink-0 text-center text-xs text-slate-500" id="footer">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 The Tiebreaker Decision Suite. Powered securely via Gemini Server-Side Reasoning.</p>
        </div>
      </footer>
    </div>
  );
}
