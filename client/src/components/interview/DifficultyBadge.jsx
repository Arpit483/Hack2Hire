const STYLES = {
  easy: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  hard: 'bg-red-500/20 text-red-400 border border-red-500/30',
};

export default function DifficultyBadge({ difficulty }) {
  const key = (difficulty || 'easy').toLowerCase();
  const classes = STYLES[key] ?? STYLES.easy;
  const label = key.charAt(0).toUpperCase() + key.slice(1);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}
    >
      {label}
    </span>
  );
}
