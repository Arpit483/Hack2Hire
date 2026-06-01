import { CountdownCircleTimer } from 'react-countdown-circle-timer';

export default function CountdownTimer({ timeLimit, onComplete, isPlaying }) {
  return (
    <div className="flex flex-col items-center gap-4 bg-gray-900 border border-gray-700 rounded-2xl p-6">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
        Time Remaining
      </h3>

      <CountdownCircleTimer
        isPlaying={isPlaying}
        duration={timeLimit}
        colors={['#10B981', '#F59E0B', '#EF4444', '#EF4444']}
        colorsTime={[timeLimit, timeLimit * 0.5, timeLimit * 0.2, 0]}
        strokeWidth={8}
        size={120}
        trailColor="#1f2937"
        onComplete={() => {
          onComplete();
          return { shouldRepeat: false };
        }}
      >
        {({ remainingTime }) => (
          <div className="flex flex-col items-center select-none">
            <span
              className={`text-3xl font-bold leading-none transition-colors
                ${remainingTime <= 5 ? 'text-red-400' : 'text-white'}
                ${remainingTime < 10 ? 'animate-pulse' : ''}`}
            >
              {remainingTime}
            </span>
            <span className="text-xs text-gray-500 mt-1">sec</span>
          </div>
        )}
      </CountdownCircleTimer>

      {/* Urgency hint when almost out of time */}
      <p
        className={`text-xs font-medium transition-all duration-300 ${
          isPlaying && timeLimit > 0
            ? 'opacity-100'
            : 'opacity-0 pointer-events-none'
        } ${
          timeLimit > 0 && timeLimit <= 10
            ? 'text-red-400 animate-pulse'
            : 'text-gray-600'
        }`}
      >
        {timeLimit <= 10 ? '⚡ Answer quickly!' : 'Think before you write'}
      </p>
    </div>
  );
}
