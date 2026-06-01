import { useState, useEffect } from 'react';
import { CircularProgressbarWithChildren, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const CATEGORY_COLORS = {
  Strong: '#10B981',
  Average: '#F59E0B',
  'Needs Improvement': '#EF4444',
};

const CATEGORY_TEXT = {
  Strong: 'text-green-400',
  Average: 'text-yellow-400',
  'Needs Improvement': 'text-red-400',
};

export default function ReadinessGauge({ score, category }) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDisplayScore(score), 300);
    return () => clearTimeout(t);
  }, [score]);

  const pathColor = CATEGORY_COLORS[category] ?? '#3B82F6';
  const textColor = CATEGORY_TEXT[category] ?? 'text-blue-400';

  return (
    <div className="flex flex-col items-center gap-4">
      <div style={{ width: 200, height: 200 }}>
        <CircularProgressbarWithChildren
          value={displayScore}
          maxValue={100}
          styles={buildStyles({
            pathColor,
            trailColor: '#1f2937',
            pathTransitionDuration: 1.5,
          })}
        >
          <div className="flex flex-col items-center select-none">
            <div className="flex items-baseline gap-0.5">
              <span className="text-5xl font-extrabold text-white tabular-nums leading-none">
                {score}
              </span>
              <span className="text-lg text-gray-400 font-medium">/100</span>
            </div>
            <span className="text-xs text-gray-500 mt-1">Readiness</span>
          </div>
        </CircularProgressbarWithChildren>
      </div>

      <div className="text-center">
        <span
          className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold
            border ${
              category === 'Strong'
                ? 'bg-green-500/15 text-green-400 border-green-500/30'
                : category === 'Average'
                ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30'
                : 'bg-red-500/15 text-red-400 border-red-500/30'
            }`}
        >
          {category}
        </span>
      </div>
    </div>
  );
}
