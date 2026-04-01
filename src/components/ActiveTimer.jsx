import { useEffect, useState, useRef, useMemo } from 'react';
import { LEVEL_CONFIG, formatTimeRemaining } from '../constants/levels';
import './ActiveTimer.css';

function calcTimer(activeLevel, cycleStartTime) {
  if (!activeLevel || !cycleStartTime) return { remaining: 0, progress: 0 };
  const totalMs = activeLevel * 60 * 60 * 1000;
  const elapsed = Date.now() - cycleStartTime;
  return {
    remaining: Math.max(0, totalMs - elapsed),
    progress: Math.min(1, elapsed / totalMs),
  };
}

export function ActiveTimer({ activeLevel, cycleStartTime, onComplete, onAbandon }) {
  const [tick, setTick] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!activeLevel || !cycleStartTime) return;
    intervalRef.current = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(intervalRef.current);
  }, [activeLevel, cycleStartTime]);

  const { remaining, progress } = useMemo(
    () => calcTimer(activeLevel, cycleStartTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLevel, cycleStartTime, tick]
  );

  if (!activeLevel) return null;

  const cfg = LEVEL_CONFIG[activeLevel];
  const pct = Math.round(progress * 100);
  const isComplete = remaining === 0;

  return (
    <div className="active-timer" style={{ '--level-color': cfg.color, '--level-glow': cfg.glowColor }}>
      <div className="active-timer__header">
        <span className="active-timer__district">{cfg.subtitle}</span>
        <span className="active-timer__level">{cfg.label}h Cycle</span>
      </div>

      <div className="active-timer__ring-wrap">
        <svg viewBox="0 0 120 120" className="active-timer__ring">
          <circle cx="60" cy="60" r="50" className="active-timer__ring-bg" />
          <circle
            cx="60"
            cy="60"
            r="50"
            className="active-timer__ring-fill"
            style={{
              strokeDasharray: `${314 * progress} 314`,
              stroke: cfg.color,
            }}
          />
        </svg>
        <div className="active-timer__time">
          {isComplete ? (
            <span className="active-timer__complete-text">COMPLETE</span>
          ) : (
            formatTimeRemaining(remaining)
          )}
        </div>
      </div>

      <div className="active-timer__progress-label">{pct}% complete</div>

      <div className="active-timer__actions">
        {isComplete ? (
          <button
            className="btn btn--complete"
            style={{ '--level-color': cfg.color }}
            onClick={onComplete}
          >
            Seal the Cycle
          </button>
        ) : (
          <button className="btn btn--abandon" onClick={onAbandon}>
            Abandon
          </button>
        )}
      </div>
    </div>
  );
}
