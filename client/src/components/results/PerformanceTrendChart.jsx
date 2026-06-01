import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
  Dot,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

const DIFF_COLORS = {
  easy: "rgba(59,130,246,0.12)",
  medium: "rgba(245,158,11,0.12)",
  hard: "rgba(239,68,68,0.12)",
};

function dotColor(score) {
  if (score >= 7) return "#10B981";
  if (score >= 5) return "#F59E0B";
  return "#EF4444";
}

function LineTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 shadow-xl text-sm">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      <p className="text-white font-bold">
        Score: {payload[0].value?.toFixed(2)}
        <span className="text-gray-500 font-normal">/10</span>
      </p>
      {d?.difficulty && (
        <p className="text-gray-400 capitalize">Difficulty: {d.difficulty}</p>
      )}
    </div>
  );
}

function RadarTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 shadow-xl text-sm">
      <p className="text-white font-semibold">{payload[0]?.payload?.subject}</p>
      <p className="text-blue-400">Avg: {payload[0]?.value?.toFixed(2)}/10</p>
    </div>
  );
}

// Build difficulty reference areas from history
function buildDifficultyRanges(history) {
  if (!history?.length) return [];
  const ranges = [];
  let start = 0;
  let currentDiff = history[0].difficulty;

  for (let i = 1; i <= history.length; i++) {
    if (i === history.length || history[i]?.difficulty !== currentDiff) {
      ranges.push({
        x1: `Q${start + 1}`,
        x2: `Q${i}`,
        difficulty: currentDiff,
      });
      if (i < history.length) {
        start = i;
        currentDiff = history[i].difficulty;
      }
    }
  }
  return ranges;
}

export default function PerformanceTrendChart({ history, topicScores }) {
  if (!history?.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        No performance data available.
      </p>
    );
  }

  // ── Line chart data ────────────────────────────────────────────────────────
  const lineData = history.map((item, idx) => ({
    name: `Q${idx + 1}`,
    score: item.weighted_score ?? 0,
    difficulty: item.difficulty,
  }));

  const diffRanges = buildDifficultyRanges(history);

  // ── Radar data ─────────────────────────────────────────────────────────────
  const dims = ["accuracy", "clarity", "depth", "relevance", "time_efficiency"];
  const labels = ["Accuracy", "Clarity", "Depth", "Relevance", "Time Eff."];

  const avg = (key) => {
    const vals = history.map((h) => h.scores?.[key] ?? 0);
    return vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
  };

  const radarData = dims.map((key, i) => ({
    subject: labels[i],
    score: parseFloat(avg(key).toFixed(2)),
  }));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* ── Line Chart ────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-300">Score Trend</h4>

        {/* Difficulty legend */}
        <div className="flex flex-wrap gap-4 mb-1">
          {Object.entries({
            Easy: DIFF_COLORS.easy,
            Medium: DIFF_COLORS.medium,
            Hard: DIFF_COLORS.hard,
          }).map(([label, color]) => (
            <div key={label} className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-sm"
                style={{ background: color.replace("0.12", "0.5") }}
              />
              <span className="text-xs text-gray-400">{label}</span>
            </div>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={260}>
          <LineChart
            data={lineData}
            margin={{ top: 8, right: 16, left: -16, bottom: 4 }}
          >
            {/* Difficulty bands */}
            {diffRanges.map((r, i) => (
              <ReferenceArea
                key={i}
                x1={r.x1}
                x2={r.x2}
                fill={DIFF_COLORS[r.difficulty] ?? "transparent"}
                strokeOpacity={0}
              />
            ))}

            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="name"
              tick={{ fill: "#9ca3af", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#374151" }}
            />
            <YAxis
              domain={[0, 10]}
              ticks={[0, 2.5, 5, 7.5, 10]}
              tick={{ fill: "#9ca3af", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<LineTip />} />

            {/* Threshold lines */}
            <ReferenceLine
              y={7.5}
              stroke="#10B981"
              strokeDasharray="4 3"
              strokeOpacity={0.4}
            />
            <ReferenceLine
              y={5}
              stroke="#F59E0B"
              strokeDasharray="4 3"
              strokeOpacity={0.4}
            />
            <ReferenceLine
              y={3.5}
              stroke="#EF4444"
              strokeDasharray="4 3"
              strokeOpacity={0.4}
            />

            <Line
              type="monotone"
              dataKey="score"
              stroke="#3B82F6"
              strokeWidth={2.5}
              dot={(props) => {
                const { cx, cy, payload } = props;
                return (
                  <Dot
                    key={`dot-${payload.name}`}
                    cx={cx}
                    cy={cy}
                    r={5}
                    fill={dotColor(payload.score)}
                    stroke="#0a0a0f"
                    strokeWidth={2}
                  />
                );
              }}
              activeDot={{ r: 7, stroke: "#3B82F6", strokeWidth: 2 }}
              isAnimationActive
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Radar Chart ───────────────────────────────────────────────────── */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-300">
          Dimension Averages
        </h4>
        <div className="h-4" /> {/* spacer to align with legend row above */}
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart
            data={radarData}
            margin={{ top: 8, right: 24, left: 24, bottom: 8 }}
          >
            <PolarGrid stroke="#374151" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: "#9ca3af", fontSize: 11 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 10]}
              tick={{ fill: "#6b7280", fontSize: 10 }}
              tickCount={4}
              axisLine={false}
            />
            <Tooltip content={<RadarTip />} />
            <Radar
              name="Avg Score"
              dataKey="score"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.2}
              strokeWidth={2}
              isAnimationActive
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
