import { LEVEL_CONFIG, LEVELS, getIdentityLabel, getProgression } from '../constants/levels';
import './IdentityBadge.css';

export function IdentityBadge({ cycles }) {
  // Find highest earned title
  const identities = LEVELS.flatMap((level) => {
    const count = cycles[level] || 0;
    const label = getIdentityLabel(level, count);
    if (!label) return [];
    const prog = getProgression(count);
    return [{ level, count, label, tier: prog.tier }];
  }).sort((a, b) => b.tier - a.tier || b.count - a.count);

  if (identities.length === 0) {
    return (
      <div className="identity-badge identity-badge--empty">
        <div className="identity-badge__title">No Title Held</div>
        <div className="identity-badge__sub">Complete 3 cycles to earn your first rank</div>
      </div>
    );
  }

  const primary = identities[0];
  const cfg = LEVEL_CONFIG[primary.level];

  return (
    <div
      className="identity-badge"
      style={{ '--badge-color': cfg.color, '--badge-glow': cfg.glowColor }}
    >
      <div className="identity-badge__prefix">YOU HOLD</div>
      <div className="identity-badge__title">the {primary.label}</div>
      <div className="identity-badge__cycles">{primary.count} cycles completed</div>

      {identities.length > 1 && (
        <div className="identity-badge__others">
          {identities.slice(1).map(({ label, level }) => (
            <span key={level} className="identity-badge__other-tag">
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
