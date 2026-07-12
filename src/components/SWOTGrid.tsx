import React from 'react';
import { SWOT } from '../types';
import { ShieldCheck, ShieldAlert, TrendingUp, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

interface SWOTGridProps {
  swot: SWOT;
}

export default function SWOTGrid({ swot }: SWOTGridProps) {
  const { strengths = [], weaknesses = [], opportunities = [], threats = [] } = swot;

  const categories = [
    {
      title: 'Strengths',
      items: strengths,
      icon: ShieldCheck,
      color: 'text-emerald-400 bg-emerald-950/10 border-emerald-500/20',
      iconColor: 'text-emerald-400',
      bulletColor: 'bg-emerald-400',
      id: 'swot-strengths',
    },
    {
      title: 'Weaknesses',
      items: weaknesses,
      icon: ShieldAlert,
      color: 'text-rose-400 bg-rose-950/10 border-rose-500/20',
      iconColor: 'text-rose-400',
      bulletColor: 'bg-rose-400',
      id: 'swot-weaknesses',
    },
    {
      title: 'Opportunities',
      items: opportunities,
      icon: TrendingUp,
      color: 'text-blue-400 bg-blue-950/10 border-blue-500/20',
      iconColor: 'text-blue-400',
      bulletColor: 'bg-blue-400',
      id: 'swot-opportunities',
    },
    {
      title: 'Threats',
      items: threats,
      icon: AlertTriangle,
      color: 'text-amber-400 bg-amber-950/10 border-amber-500/20',
      iconColor: 'text-amber-400',
      bulletColor: 'bg-amber-400',
      id: 'swot-threats',
    },
  ];

  return (
    <div className="space-y-6" id="swot-analysis-section">
      <div className="flex flex-col space-y-1.5">
        <h3 className="font-display text-xl font-bold text-white">SWOT Framework Analysis</h3>
        <p className="text-slate-400 text-xs">
          A strategic view assessing internal capability strengths/weaknesses and external opportunities/threats.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat, idx) => {
          const IconComponent = cat.icon;
          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.4 }}
              key={cat.title}
              id={cat.id}
              className={`rounded-2xl border p-5 space-y-4 ${cat.color} backdrop-blur-sm shadow-xl flex flex-col`}
            >
              <div className="flex items-center gap-3">
                <span className={`p-2 rounded-xl bg-white/5 shadow-inner border border-white/10 ${cat.iconColor}`}>
                  <IconComponent className="w-5 h-5" />
                </span>
                <span className="font-display font-bold text-base tracking-tight text-white">{cat.title}</span>
              </div>

              <ul className="space-y-2.5 flex-1">
                {cat.items.length > 0 ? (
                  cat.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                      <span className={`w-1.5 h-1.5 rounded-full ${cat.bulletColor} shrink-0 mt-1.5`} />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-500 italic">No specific {cat.title.toLowerCase()} identified.</li>
                )}
              </ul>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
