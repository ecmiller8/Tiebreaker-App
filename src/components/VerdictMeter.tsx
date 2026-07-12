import React from 'react';
import { Verdict } from '../types';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface VerdictMeterProps {
  verdict: Verdict;
  options: string[];
}

export default function VerdictMeter({ verdict, options }: VerdictMeterProps) {
  const { recommendation, summary, score, keyFactors } = verdict;

  // Calculate coordinates for circular gauge or color scheme based on score
  // Scores: 0-30 = neutral/low confidence, 31-70 = moderate, 71-100 = strong confidence
  const getScoreColorClass = (val: number) => {
    if (val < 40) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    if (val < 75) return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  };

  const getGaugeStrokeColor = (val: number) => {
    if (val < 40) return '#f59e0b'; // amber
    if (val < 75) return '#818cf8'; // indigo-400
    return '#34d399'; // emerald-400
  };

  // Circular gauge calculations
  const radius = 50;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-[#121214] rounded-2xl border border-white/10 shadow-xl p-6 lg:p-8" id="verdict-card">
      <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-between">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <span className="font-sans font-semibold text-xs tracking-wider uppercase text-slate-400">The Tiebreaker Verdict</span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-white">
              Recommended: <span className="text-indigo-400 underline decoration-indigo-500/40 decoration-wavy underline-offset-4">{recommendation}</span>
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
              {summary}
            </p>
          </div>

          {keyFactors && keyFactors.length > 0 && (
            <div className="pt-4 space-y-3 border-t border-white/10">
              <h4 className="font-sans font-semibold text-xs text-slate-400 tracking-wider uppercase">Key Deciding Factors</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {keyFactors.map((factor, idx) => (
                  <motion.li
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={idx}
                    className="flex items-start gap-2.5 text-xs text-slate-300 bg-white/[0.03] p-2.5 rounded-xl border border-white/5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{factor}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Circular Gauge */}
        <div className="flex flex-col items-center shrink-0 space-y-2 lg:pl-6">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              {/* Background circle */}
              <circle
                stroke="rgba(255,255,255,0.06)"
                fill="transparent"
                strokeWidth={stroke}
                r={normalizedRadius}
                cx={radius + stroke}
                cy={radius + stroke}
              />
              {/* Progress circle */}
              <motion.circle
                stroke={getGaugeStrokeColor(score)}
                fill="transparent"
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                r={normalizedRadius}
                cx={radius + stroke}
                cy={radius + stroke}
                strokeLinecap="round"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="font-sans text-3xl font-extrabold text-white">{score}%</span>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Confidence</span>
            </div>
          </div>
          <div className="text-center">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase border ${getScoreColorClass(score)}`}>
              {score < 40 ? 'Low Margin' : score < 75 ? 'Moderate' : 'Highly Convincing'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
