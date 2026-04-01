import { LEVEL_CONFIG, LEVELS, getStructureStage, getProgression, formatDuration } from '../constants/levels';
import './DistrictPanel.css';

const CYCLE_TIMELINE = {
  3:  { 12: 3,  24: 6,  48: '9–12',  72: '12–18', 144: '18–27' },
  6:  { 12: 6,  24: 12, 48: '18–24', 72: '24–36', 144: '36–54' },
  9:  { 12: 9,  24: 18, 48: '27–36', 72: '36–54', 144: '54–81' },
};

const STAGE_LABELS = ['', 'Unproven', 'Third Gate', 'Sixth Path', 'Ninth Seal'];

export function DistrictPanel({ selectedLevel, cycles, activeLevel, onStart }) {
  const level = selectedLevel ?? LEVELS[0];
  const cfg = LEVEL_CONFIG[level];
  const count = cycles[level] || 0;
  const stage = getStructureStage(count);
  const isActive = activeLevel === level;
  const hasActiveOther = activeLevel !== null && activeLevel !== level;

  // Cycle real-time examples using lookup table
  const examples = [3, 6, 9].map((c) => ({ cycles: c, days: CYCLE_TIMELINE[c][level] }));

  return (
    <div
      className="district-panel"
      style={{ '--dc': cfg.color, '--dg': cfg.glowColor, '--dk': cfg.darkColor }}
    >
      <div className="district-panel__header">
        <div className="district-panel__duration">{formatDuration(level)}</div>
        <div className="district-panel__name">{cfg.subtitle}</div>
      </div>

      <p className="district-panel__desc">{cfg.description}</p>

      {/* Cycle count & stage */}
      <div className="district-panel__stats">
        <div className="district-panel__stat">
          <span className="district-panel__stat-value">{count}</span>
          <span className="district-panel__stat-label">cycles</span>
        </div>
        <div className="district-panel__stat">
          <span className="district-panel__stat-value">
            {stage > 0 ? STAGE_LABELS[stage] : '—'}
          </span>
          <span className="district-panel__stat-label">rank</span>
        </div>
      </div>

      {/* Progress bar toward next milestone */}
      <ProgressBar cycles={count} />

      {/* Real-time examples */}
      <div className="district-panel__examples">
        <div className="district-panel__examples-title">Cycle timeline examples</div>
        <div className="district-panel__examples-grid">
          {examples.map(({ cycles: c, days }) => (
            <div key={c} className="district-panel__example">
              <span className="district-panel__example-cycles">{c} cycles</span>
              <span className="district-panel__example-eq">≈</span>
              <span className="district-panel__example-days">{days} days</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action */}
      {isActive ? (
        <div className="district-panel__active-note">Cycle in progress…</div>
      ) : (
        <button
          className="district-panel__start-btn"
          disabled={hasActiveOther}
          onClick={() => onStart(level)}
          title={hasActiveOther ? 'Complete or abandon the current cycle first' : undefined}
        >
          Begin {formatDuration(level)} Cycle
        </button>
      )}

      {hasActiveOther && (
        <p className="district-panel__blocked">A cycle is already in progress</p>
      )}
    </div>
  );
}

function ProgressBar({ cycles }) {
  // Milestones: 3, 6, 9
  const milestones = [3, 6, 9];
  const next = milestones.find((m) => m > cycles);
  const prev = next ? milestones[milestones.indexOf(next) - 1] ?? 0 : 9;
  const pct = next ? Math.min(1, (cycles - prev) / (next - prev)) : 1;
  const label = next ? `${cycles}/${next} → ${getProgression(next).label ?? 'Ninth Seal'}` : 'Ninth Seal achieved';

  return (
    <div className="progress-bar">
      <div className="progress-bar__track">
        <div className="progress-bar__fill" style={{ width: `${pct * 100}%` }} />
      </div>
      <div className="progress-bar__label">{label}</div>
    </div>
  );
}
