import React from 'react';
import { ComparisonCriterion } from '../types';
import { Scale, Star, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface ComparisonTableProps {
  comparison: ComparisonCriterion[];
  options: string[];
}

export default function ComparisonTable({ comparison, options }: ComparisonTableProps) {
  // Renders a numeric score (1-5) as visual bar/indicator
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${
              star <= rating ? 'text-amber-400 fill-amber-400' : 'text-white/10'
            }`}
          />
        ))}
      </div>
    );
  };

  const getRatingBadgeColor = (rating: number) => {
    if (rating <= 2) return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    if (rating === 3) return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  };

  return (
    <div className="space-y-6" id="comparison-table-section">
      <div className="flex flex-col space-y-1.5">
        <h3 className="font-display text-xl font-bold text-white">Side-by-Side Comparison Matrix</h3>
        <p className="text-slate-400 text-xs">
          An in-depth breakdown of how each option scores (1-5 scale) across key decision dimensions.
        </p>
      </div>

      {/* Responsive Table Wrapper */}
      <div className="bg-[#121214] rounded-2xl border border-white/10 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-4 text-xs font-bold tracking-wider uppercase text-slate-400 font-sans w-1/4">
                  Evaluation Criteria
                </th>
                {options.map((opt, idx) => (
                  <th key={idx} className="p-4 text-xs font-bold tracking-wider uppercase text-slate-300 font-sans">
                    {opt}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {comparison.map((criterion, rowIdx) => (
                <motion.tr
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: rowIdx * 0.1 }}
                  key={criterion.criteria}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  {/* Criterion Title */}
                  <td className="p-4 align-top">
                    <div className="flex items-start gap-2">
                      <Scale className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-display font-bold text-sm text-white block">
                          {criterion.criteria}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Option ratings and comments */}
                  {options.map((opt) => {
                    // Match the correct rating from optionRatings array
                    const ratingObj = criterion.optionRatings?.find(
                      (r) => r.optionName.toLowerCase() === opt.toLowerCase()
                    ) || { rating: 3, comment: 'N/A' };

                    return (
                      <td key={opt} className="p-4 align-top">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${getRatingBadgeColor(ratingObj.rating)}`}>
                              {ratingObj.rating}/5
                            </span>
                            {renderStars(ratingObj.rating)}
                          </div>
                          <p className="text-slate-300 text-xs leading-relaxed max-w-sm">
                            {ratingObj.comment}
                          </p>
                        </div>
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
