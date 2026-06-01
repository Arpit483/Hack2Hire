import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const LEVEL_COLORS = {
  Expert: '#10B981',
  Proficient: '#3B82F6',
  Familiar: '#F59E0B',
  Beginner: '#EF4444',
};

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 shadow-xl text-sm">
      <p className="text-white font-semibold">{d.skill}</p>
      <p className="text-gray-400 mt-0.5">
        Level:{' '}
        <span style={{ color: LEVEL_COLORS[d.level] ?? '#9ca3af' }}>{d.level}</span>
      </p>
      <p className="text-gray-400">Score: <span className="text-white">{d.score}</span>/100</p>
    </div>
  );
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  );
}

export default function SkillBreakdownChart({ skillBreakdown }) {
  if (!skillBreakdown?.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">No skill data available.</p>
    );
  }

  const barHeight = 44;
  const chartHeight = Math.max(skillBreakdown.length * barHeight + 40, 200);

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        {Object.entries(LEVEL_COLORS).map(([level, color]) => (
          <LegendItem key={level} color={color} label={level} />
        ))}
      </div>

      <ResponsiveContainer width="100%" height={chartHeight}>
        <BarChart
          layout="vertical"
          data={skillBreakdown}
          margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
          barSize={18}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={true} horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: '#374151' }}
          />
          <YAxis
            type="category"
            dataKey="skill"
            tick={{ fill: '#d1d5db', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={110}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(55,65,81,0.3)' }} />
          <Bar dataKey="score" radius={[0, 6, 6, 0]} isAnimationActive>
            {skillBreakdown.map((entry, idx) => (
              <Cell
                key={idx}
                fill={LEVEL_COLORS[entry.level] ?? '#3B82F6'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
