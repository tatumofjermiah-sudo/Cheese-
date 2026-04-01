import { LEVEL_CONFIG, LEVELS, formatDuration } from '../constants/levels';
import './LevelTabs.css';

export function LevelTabs({ selectedLevel, cycles, activeLevel, onSelect }) {
  return (
    <div className="level-tabs">
      {LEVELS.map((level) => {
        const cfg = LEVEL_CONFIG[level];
        const count = cycles[level] || 0;
        const isSelected = selectedLevel === level;
        const isActive = activeLevel === level;

        return (
          <button
            key={level}
            className={`level-tab ${isSelected ? 'level-tab--selected' : ''} ${isActive ? 'level-tab--active' : ''}`}
            style={{
              '--tc': cfg.color,
              '--tg': cfg.glowColor,
            }}
            onClick={() => onSelect(level)}
          >
            <span className="level-tab__label">{formatDuration(level)}</span>
            {count > 0 && (
              <span className="level-tab__count">{count}</span>
            )}
            {isActive && <span className="level-tab__dot" />}
          </button>
        );
      })}
    </div>
  );
}
