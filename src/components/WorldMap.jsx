import { useEffect, useRef, useCallback } from 'react';
import { LEVEL_CONFIG, LEVELS, getStructureStage } from '../constants/levels';

// ─── Isometric geometry ───────────────────────────────────────────────────────
const TW = 72;
const TH = 36;
const GRID_COLS = 14;
const GRID_ROWS = 10;
const DISTRICT_SIZE = 3;

function isoProject(col, row, ox, oy) {
  return {
    x: ox + (col - row) * (TW / 2),
    y: oy + (col + row) * (TH / 2),
  };
}

function drawTile(ctx, x, y, fillColor, strokeColor, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y - TH / 2);
  ctx.lineTo(x + TW / 2, y);
  ctx.lineTo(x, y + TH / 2);
  ctx.lineTo(x - TW / 2, y);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.restore();
}

function drawFog(ctx, x, y, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y - TH / 2);
  ctx.lineTo(x + TW / 2, y);
  ctx.lineTo(x, y + TH / 2);
  ctx.lineTo(x - TW / 2, y);
  ctx.closePath();
  ctx.fillStyle = '#0a0a12';
  ctx.fill();
  ctx.restore();
}

function shadeColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}

function drawStructure(ctx, x, y, stage, color, glowColor, tick) {
  if (stage === 0) return;
  const pulse = Math.sin(tick * 0.05) * 0.15 + 0.85;
  ctx.save();

  const radius = TW * 0.3 * stage * pulse;
  const grd = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grd.addColorStop(0, glowColor.replace('0.4', String(0.25 * pulse)));
  grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  if (stage === 1) {
    ctx.globalAlpha = 0.4 + Math.sin(tick * 0.08) * 0.2;
    ctx.fillStyle = color;
    ctx.fillRect(x - 4, y - 12, 8, 12);
    ctx.fillStyle = shadeColor(color, -30);
    ctx.fillRect(x - 4, y - 12, 8, 4);
  } else if (stage === 2) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = color;
    ctx.fillRect(x - 14, y - 24, 7, 24);
    ctx.fillRect(x + 7, y - 24, 7, 24);
    ctx.fillStyle = shadeColor(color, -20);
    ctx.fillRect(x - 14, y - 24, 28, 5);
    ctx.fillStyle = shadeColor(color, 40);
    ctx.beginPath();
    ctx.arc(x, y - 28, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 3) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = color;
    ctx.fillRect(x - 14, y - 24, 7, 24);
    ctx.fillRect(x + 7, y - 24, 7, 24);
    ctx.fillStyle = shadeColor(color, -20);
    ctx.fillRect(x - 14, y - 24, 28, 5);
    ctx.fillStyle = shadeColor(color, 40);
    ctx.beginPath();
    ctx.arc(x, y - 28, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5 + Math.sin(tick * 0.04) * 0.2;
    [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((a) => {
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 8);
      ctx.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 20);
      ctx.stroke();
    });
  } else if (stage === 4) {
    const p = Math.sin(tick * 0.05) * 0.08 + 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p, p);
    ctx.fillStyle = shadeColor(color, -40);
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(20, 4);
    ctx.lineTo(0, 12);
    ctx.lineTo(-20, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.lineTo(10, -8);
    ctx.lineTo(-10, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadeColor(color, -15);
    ctx.fillRect(-12, -8, 24, 16);
    ctx.fillStyle = shadeColor(color, 50);
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(5, -36);
    ctx.lineTo(-5, -36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// Pre-compute level map (static)
const LEVEL_MAP = (() => {
  const m = {};
  LEVELS.forEach((lvl) => {
    const { gridPos } = LEVEL_CONFIG[lvl];
    for (let dr = 0; dr < DISTRICT_SIZE; dr++) {
      for (let dc = 0; dc < DISTRICT_SIZE; dc++) {
        m[`${gridPos.col + dc}_${gridPos.row + dr}`] = lvl;
      }
    }
  });
  return m;
})();

// ─── Main component ───────────────────────────────────────────────────────────
export function WorldMap({ cycles, activeLevel, onDistrictClick }) {
  const canvasRef = useRef(null);
  const tickRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let alive = true;

    function drawFrame() {
      if (!alive) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      const tick = tickRef.current;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#080810';
      ctx.fillRect(0, 0, W, H);

      const originX = W / 2;
      const originY = H * 0.18;

      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const { x, y } = isoProject(col, row, originX, originY);
          const level = LEVEL_MAP[`${col}_${row}`];

          if (!level) {
            drawTile(ctx, x, y, '#0d0d1a', '#151525', 0.6);
            continue;
          }

          const cfg = LEVEL_CONFIG[level];
          const completedCycles = cycles[level] || 0;
          const stage = getStructureStage(completedCycles);
          const isActive = activeLevel === level;

          let tileFill, tileStroke, fogAlpha;

          if (stage === 0) {
            fogAlpha = 0.85; tileFill = '#0e0e20'; tileStroke = '#15152a';
          } else if (stage === 1) {
            fogAlpha = 0.55; tileFill = cfg.darkColor + '44'; tileStroke = cfg.color + '33';
          } else if (stage === 2) {
            fogAlpha = 0.2; tileFill = cfg.darkColor + '66'; tileStroke = cfg.color + '55';
          } else if (stage === 3) {
            fogAlpha = 0; tileFill = cfg.darkColor + '88'; tileStroke = cfg.color + '77';
          } else {
            fogAlpha = 0; tileFill = cfg.darkColor + 'aa'; tileStroke = cfg.color;
          }

          if (isActive) {
            const ap = Math.sin(tick * 0.1) * 0.3 + 0.7;
            tileFill = cfg.color + Math.floor(ap * 0x55).toString(16).padStart(2, '0');
            tileStroke = cfg.color;
            fogAlpha = Math.max(0, fogAlpha - 0.3);
          }

          drawTile(ctx, x, y, tileFill, tileStroke, 1);
          if (fogAlpha > 0) drawFog(ctx, x, y, fogAlpha);
        }
      }

      LEVELS.forEach((level) => {
        const cfg = LEVEL_CONFIG[level];
        const { gridPos } = cfg;
        const { x, y } = isoProject(gridPos.col + 1, gridPos.row + 1, originX, originY);
        const completedCycles = cycles[level] || 0;
        const stage = getStructureStage(completedCycles);
        const isActive = activeLevel === level;

        if (isActive) {
          const r = TW * 0.6 + Math.sin(tick * 0.1) * 8;
          ctx.save();
          ctx.globalAlpha = 0.3 + Math.sin(tick * 0.1) * 0.15;
          ctx.strokeStyle = cfg.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawStructure(ctx, x, y - TH / 2, stage, cfg.color, cfg.glowColor, tick);

        if (stage > 0 || isActive) {
          ctx.save();
          ctx.globalAlpha = stage >= 2 ? 0.85 : 0.4;
          ctx.font = `bold 9px 'Courier New', monospace`;
          ctx.fillStyle = cfg.color;
          ctx.textAlign = 'center';
          ctx.fillText(cfg.label + 'h', x, y + TH / 2 + 12);
          ctx.restore();
        }
      });

      tickRef.current++;
      rafRef.current = requestAnimationFrame(drawFrame);
    }

    drawFrame();
    return () => {
      alive = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [cycles, activeLevel]);

  const handleClick = useCallback(
    (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
      const my = (e.clientY - rect.top) * (canvas.height / rect.height);
      const originX = canvas.width / 2;
      const originY = canvas.height * 0.18;

      let closest = null;
      let minDist = 999;
      LEVELS.forEach((level) => {
        const { gridPos } = LEVEL_CONFIG[level];
        const { x, y } = isoProject(gridPos.col + 1, gridPos.row + 1, originX, originY);
        const dist = Math.hypot(mx - x, my - y);
        if (dist < minDist) { minDist = dist; closest = level; }
      });
      if (closest !== null && minDist < TW * 1.5) {
        onDistrictClick?.(closest);
      }
    },
    [onDistrictClick]
  );

  return (
    <canvas
      ref={canvasRef}
      width={780}
      height={420}
      onClick={handleClick}
      style={{ width: '100%', height: 'auto', cursor: 'pointer', display: 'block' }}
    />
  );
}
